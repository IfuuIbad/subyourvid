use serde::{Deserialize, Serialize};

/// One contiguous stretch of source video that survives into the output.
/// Frames are integer source indices: `source_in` inclusive, `source_out` exclusive.
#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct Segment {
    pub id: u64,
    pub source_in: i64,
    pub source_out: i64,
}

impl Segment {
    pub fn duration(&self) -> i64 {
        self.source_out - self.source_in
    }
}

/// Which boundary of a segment a trim moves.
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum Edge {
    In,
    Out,
}

#[derive(Debug, Clone, PartialEq, Eq, thiserror::Error)]
pub enum TimelineError {
    #[error("segment {0} not found")]
    SegmentNotFound(u64),
    #[error("invalid segment {id}: source_in {source_in} must be >= 0 and < source_out {source_out}")]
    InvalidRange { id: u64, source_in: i64, source_out: i64 },
    #[error("segment source ranges of {first} and {second} overlap")]
    OverlappingRanges { first: u64, second: u64 },
    #[error("duplicate segment id {0}")]
    DuplicateId(u64),
    #[error("a timeline needs at least one segment")]
    EmptyTimeline,
    #[error("output frame {0} lies outside the timeline")]
    OutputFrameOutOfRange(i64),
    #[error("output frame {0} must lie strictly inside a segment")]
    SplitOutsideSegment(i64),
    #[error(
        "invalid trim edge frame {frame} for segment {id}: must stay at or above frame 0 and keep the segment non-empty"
    )]
    TrimOutsideSegment { id: u64, frame: i64 },
    #[error("position {position} is outside the segment list of length {len}")]
    InvalidPosition { position: usize, len: usize },
}

/// Edit decision list: which source ranges make up the output and in what
/// order. Segment order is output order; source ranges must never overlap.
#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct Timeline {
    pub segments: Vec<Segment>,
    #[serde(skip)]
    next_id: u64,
}

impl PartialEq for Timeline {
    fn eq(&self, other: &Self) -> bool {
        self.segments == other.segments
    }
}

impl Timeline {
    /// The default edit timeline: the whole source as one segment.
    pub fn default_from(duration_frames: i64) -> Result<Timeline, TimelineError> {
        Timeline::from_segments(vec![Segment {
            id: 1,
            source_in: 0,
            source_out: duration_frames,
        }])
    }

    pub fn from_segments(segments: Vec<Segment>) -> Result<Timeline, TimelineError> {
        validate(&segments)?;
        Ok(Timeline { segments, next_id: 0 })
    }

    pub fn total_frames(&self) -> i64 {
        self.segments.iter().map(Segment::duration).sum()
    }

    /// Map an output frame to the source frame that plays there.
    pub fn output_to_source(&self, frame: i64) -> Result<i64, TimelineError> {
        let (index, offset) = self.locate_output(frame)?;
        Ok(self.segments[index].source_in + offset)
    }

    /// Split the segment playing at `output_frame` into two, keeping the left
    /// half's id and returning `(left_id, right_id)`.
    pub fn split_at(&mut self, output_frame: i64) -> Result<(u64, u64), TimelineError> {
        let (index, offset) = self.locate_output(output_frame)?;
        let segment = self.segments[index];
        if offset == 0 {
            return Err(TimelineError::SplitOutsideSegment(output_frame));
        }
        let source_split = segment.source_in + offset;
        let right_id = self.take_next_id();
        self.segments[index].source_out = source_split;
        self.segments.insert(
            index + 1,
            Segment {
                id: right_id,
                source_in: source_split,
                source_out: segment.source_out,
            },
        );
        Ok((segment.id, right_id))
    }

    pub fn delete_segment(&mut self, id: u64) -> Result<Segment, TimelineError> {
        let index = self.index_of(id).ok_or(TimelineError::SegmentNotFound(id))?;
        if self.segments.len() == 1 {
            return Err(TimelineError::EmptyTimeline);
        }
        Ok(self.segments.remove(index))
    }

    /// Move one edge of a segment to `new_frame`, which must keep the segment
    /// non-empty (`source_in >= 0`) without overlapping another segment.
    pub fn trim_edge(&mut self, id: u64, edge: Edge, new_frame: i64) -> Result<(), TimelineError> {
        let index = self.index_of(id).ok_or(TimelineError::SegmentNotFound(id))?;
        let segment = self.segments[index];
        let crosses_edge = match edge {
            Edge::In => new_frame < 0 || new_frame >= segment.source_out,
            Edge::Out => new_frame <= segment.source_in,
        };
        if crosses_edge {
            return Err(TimelineError::TrimOutsideSegment { id, frame: new_frame });
        }
        let trimmed = match edge {
            Edge::In => Segment {
                source_in: new_frame,
                ..segment
            },
            Edge::Out => Segment {
                source_out: new_frame,
                ..segment
            },
        };
        for other in &self.segments {
            if other.id != id && ranges_overlap(&trimmed, other) {
                return Err(overlap_error(trimmed.id, other.id));
            }
        }
        self.segments[index] = trimmed;
        Ok(())
    }

    /// Move a segment to position `new_pos` in the output order (0-based).
    pub fn reorder(&mut self, id: u64, new_pos: usize) -> Result<(), TimelineError> {
        let index = self.index_of(id).ok_or(TimelineError::SegmentNotFound(id))?;
        if new_pos >= self.segments.len() {
            return Err(TimelineError::InvalidPosition {
                position: new_pos,
                len: self.segments.len(),
            });
        }
        let segment = self.segments.remove(index);
        self.segments.insert(new_pos, segment);
        Ok(())
    }

    /// Locate the segment playing `output_frame`, returning its index and the
    /// frame's offset inside it.
    fn locate_output(&self, frame: i64) -> Result<(usize, i64), TimelineError> {
        if frame < 0 {
            return Err(TimelineError::OutputFrameOutOfRange(frame));
        }
        let mut output_start = 0;
        for (index, segment) in self.segments.iter().enumerate() {
            let output_end = output_start + segment.duration();
            if frame < output_end {
                return Ok((index, frame - output_start));
            }
            output_start = output_end;
        }
        Err(TimelineError::OutputFrameOutOfRange(frame))
    }

    fn index_of(&self, id: u64) -> Option<usize> {
        self.segments.iter().position(|segment| segment.id == id)
    }

    fn take_next_id(&mut self) -> u64 {
        let max_used = self.segments.iter().map(|segment| segment.id).max().unwrap_or(0);
        self.next_id = self.next_id.max(max_used + 1);
        let id = self.next_id;
        self.next_id += 1;
        id
    }
}

fn validate(segments: &[Segment]) -> Result<(), TimelineError> {
    if segments.is_empty() {
        return Err(TimelineError::EmptyTimeline);
    }
    for segment in segments {
        if segment.source_in < 0 || segment.source_in >= segment.source_out {
            return Err(TimelineError::InvalidRange {
                id: segment.id,
                source_in: segment.source_in,
                source_out: segment.source_out,
            });
        }
    }
    let mut ids: Vec<u64> = segments.iter().map(|segment| segment.id).collect();
    ids.sort_unstable();
    for pair in ids.windows(2) {
        if pair[0] == pair[1] {
            return Err(TimelineError::DuplicateId(pair[0]));
        }
    }
    let mut by_source: Vec<&Segment> = segments.iter().collect();
    by_source.sort_by_key(|segment| (segment.source_in, segment.source_out));
    for pair in by_source.windows(2) {
        if ranges_overlap(pair[0], pair[1]) {
            return Err(overlap_error(pair[0].id, pair[1].id));
        }
    }
    Ok(())
}

fn ranges_overlap(a: &Segment, b: &Segment) -> bool {
    a.source_in < b.source_out && b.source_in < a.source_out
}

fn overlap_error(a: u64, b: u64) -> TimelineError {
    TimelineError::OverlappingRanges {
        first: a.min(b),
        second: a.max(b),
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    fn timeline() -> Timeline {
        Timeline::default_from(300).unwrap()
    }

    #[test]
    fn default_from_covers_the_whole_source() {
        let timeline = timeline();
        assert_eq!(timeline.segments.len(), 1);
        let segment = timeline.segments[0];
        assert_eq!((segment.id, segment.source_in, segment.source_out), (1, 0, 300));
        assert_eq!(timeline.total_frames(), 300);

        assert!(matches!(
            Timeline::default_from(0),
            Err(TimelineError::InvalidRange { .. })
        ));
    }

    #[test]
    fn split_at_divides_the_playing_segment_in_output_time() {
        let mut timeline = Timeline::from_segments(vec![
            Segment {
                id: 1,
                source_in: 1000,
                source_out: 1100,
            },
            Segment {
                id: 2,
                source_in: 0,
                source_out: 200,
            },
        ])
        .unwrap();

        let (left, right) = timeline.split_at(150).unwrap();
        assert_eq!((left, right), (2, 3));
        assert_eq!(
            timeline.segments,
            vec![
                Segment {
                    id: 1,
                    source_in: 1000,
                    source_out: 1100
                },
                Segment {
                    id: 2,
                    source_in: 0,
                    source_out: 50
                },
                Segment {
                    id: 3,
                    source_in: 50,
                    source_out: 200
                },
            ]
        );
        assert_eq!(timeline.total_frames(), 300);
    }

    #[test]
    fn split_at_rejects_segment_boundaries_and_out_of_range_frames() {
        let mut timeline = timeline();
        assert_eq!(timeline.split_at(0), Err(TimelineError::SplitOutsideSegment(0)));
        for frame in [300, 301, -1] {
            assert_eq!(
                timeline.split_at(frame),
                Err(TimelineError::OutputFrameOutOfRange(frame))
            );
        }

        let mut two = Timeline::from_segments(vec![
            Segment {
                id: 1,
                source_in: 0,
                source_out: 100,
            },
            Segment {
                id: 2,
                source_in: 100,
                source_out: 200,
            },
        ])
        .unwrap();
        assert_eq!(two.split_at(100), Err(TimelineError::SplitOutsideSegment(100)));
        assert_eq!(two.segments.len(), 2);
    }

    #[test]
    fn delete_segment_removes_it_and_keeps_the_last_one() {
        let mut timeline = Timeline::from_segments(vec![
            Segment {
                id: 1,
                source_in: 0,
                source_out: 100,
            },
            Segment {
                id: 2,
                source_in: 100,
                source_out: 300,
            },
        ])
        .unwrap();

        let removed = timeline.delete_segment(1).unwrap();
        assert_eq!(removed.source_out, 100);
        assert_eq!(timeline.total_frames(), 200);
        assert_eq!(timeline.delete_segment(2), Err(TimelineError::EmptyTimeline));
        assert_eq!(timeline.delete_segment(9), Err(TimelineError::SegmentNotFound(9)));
    }

    #[test]
    fn trim_edge_moves_one_edge_and_rejects_crossing_or_overlapping() {
        let mut timeline = Timeline::from_segments(vec![
            Segment {
                id: 1,
                source_in: 0,
                source_out: 100,
            },
            Segment {
                id: 2,
                source_in: 150,
                source_out: 300,
            },
        ])
        .unwrap();

        timeline.trim_edge(1, Edge::Out, 80).unwrap();
        timeline.trim_edge(2, Edge::In, 120).unwrap();
        timeline.trim_edge(1, Edge::Out, 110).unwrap();
        assert_eq!(
            timeline.segments,
            vec![
                Segment {
                    id: 1,
                    source_in: 0,
                    source_out: 110
                },
                Segment {
                    id: 2,
                    source_in: 120,
                    source_out: 300
                },
            ]
        );

        assert_eq!(
            timeline.trim_edge(1, Edge::Out, 0),
            Err(TimelineError::TrimOutsideSegment { id: 1, frame: 0 })
        );
        assert_eq!(
            timeline.trim_edge(1, Edge::In, -5),
            Err(TimelineError::TrimOutsideSegment { id: 1, frame: -5 })
        );
        assert_eq!(
            timeline.trim_edge(2, Edge::In, 70),
            Err(TimelineError::OverlappingRanges { first: 1, second: 2 })
        );
        assert_eq!(
            timeline.trim_edge(9, Edge::In, 130),
            Err(TimelineError::SegmentNotFound(9))
        );
    }

    #[test]
    fn reorder_moves_a_segment_to_its_new_output_position() {
        let mut timeline = Timeline::from_segments(vec![
            Segment {
                id: 1,
                source_in: 0,
                source_out: 100,
            },
            Segment {
                id: 2,
                source_in: 100,
                source_out: 200,
            },
            Segment {
                id: 3,
                source_in: 200,
                source_out: 300,
            },
        ])
        .unwrap();

        timeline.reorder(3, 0).unwrap();
        let order: Vec<u64> = timeline.segments.iter().map(|segment| segment.id).collect();
        assert_eq!(order, [3, 1, 2]);

        assert_eq!(
            timeline.reorder(3, 5),
            Err(TimelineError::InvalidPosition { position: 5, len: 3 })
        );
        assert_eq!(timeline.reorder(9, 0), Err(TimelineError::SegmentNotFound(9)));
    }

    #[test]
    fn output_to_source_maps_through_each_segment() {
        let timeline = Timeline::from_segments(vec![
            Segment {
                id: 1,
                source_in: 1000,
                source_out: 1100,
            },
            Segment {
                id: 2,
                source_in: 0,
                source_out: 200,
            },
        ])
        .unwrap();

        assert_eq!(timeline.output_to_source(0), Ok(1000));
        assert_eq!(timeline.output_to_source(100), Ok(0));
        assert_eq!(timeline.output_to_source(150), Ok(50));
        assert_eq!(timeline.output_to_source(299), Ok(199));
        assert_eq!(
            timeline.output_to_source(300),
            Err(TimelineError::OutputFrameOutOfRange(300))
        );
        assert_eq!(
            timeline.output_to_source(-1),
            Err(TimelineError::OutputFrameOutOfRange(-1))
        );
    }

    #[test]
    fn from_segments_rejects_bad_ranges_overlaps_and_duplicate_ids() {
        assert_eq!(Timeline::from_segments(vec![]), Err(TimelineError::EmptyTimeline));
        assert_eq!(
            Timeline::from_segments(vec![Segment {
                id: 1,
                source_in: 50,
                source_out: 50
            }]),
            Err(TimelineError::InvalidRange {
                id: 1,
                source_in: 50,
                source_out: 50
            })
        );
        assert_eq!(
            Timeline::from_segments(vec![Segment {
                id: 1,
                source_in: -5,
                source_out: 50
            }]),
            Err(TimelineError::InvalidRange {
                id: 1,
                source_in: -5,
                source_out: 50
            })
        );
        assert_eq!(
            Timeline::from_segments(vec![
                Segment {
                    id: 1,
                    source_in: 0,
                    source_out: 110
                },
                Segment {
                    id: 2,
                    source_in: 100,
                    source_out: 200
                },
            ]),
            Err(TimelineError::OverlappingRanges { first: 1, second: 2 })
        );
        assert_eq!(
            Timeline::from_segments(vec![
                Segment {
                    id: 1,
                    source_in: 100,
                    source_out: 200
                },
                Segment {
                    id: 1,
                    source_in: 0,
                    source_out: 100
                },
            ]),
            Err(TimelineError::DuplicateId(1))
        );
    }

    #[test]
    fn serialization_uses_camel_case_and_round_trips() {
        let mut timeline = timeline();
        timeline.split_at(100).unwrap();

        let json = serde_json::to_string(&timeline).unwrap();
        assert!(json.contains(r#""sourceIn":0"#));
        assert!(json.contains(r#""sourceOut":100"#));
        assert!(!json.contains("nextId"));

        let restored: Timeline = serde_json::from_str(&json).unwrap();
        assert_eq!(restored, timeline);

        let mut after_restore = restored;
        let (_, right) = after_restore.split_at(150).unwrap();
        assert!(right > 2);
    }
}
