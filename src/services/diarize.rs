//! SPIKE: local speaker diarization — energy VAD -> CAM++ ONNX speaker
//! embeddings -> agglomerative clustering, no Python. Gated behind the
//! `diarization` feature; accuracy report in `docs/diarization-spike.md`.
//!
//! Manual run (not CI): `cargo run --features diarization -- diarize:run <audio>`

use std::path::Path;
use std::sync::atomic::{AtomicBool, Ordering};

use serde::Serialize;
use tokio::sync::mpsc::UnboundedSender;

use crate::services::whisper::{self, WhisperError};

/// Embedding analysis window. 1.5 s balances embedding stability against
/// boundary sharpness; the boundary lands between window centers (<= hop/2 off).
const WINDOW_SECS: f64 = 1.5;
const HOP_SECS: f64 = 0.5;

const SAMPLE_RATE: u32 = 16_000;
const FRAME_LENGTH: usize = 400; // 25 ms
const FRAME_SHIFT: usize = 160; // 10 ms
const FFT_SIZE: usize = 512;
const NUM_MEL: usize = 80;
const PREEMPH: f32 = 0.97;

#[derive(Debug, thiserror::Error)]
pub enum DiarizeError {
    #[error(transparent)]
    Whisper(#[from] WhisperError),
    #[error(transparent)]
    Io(#[from] std::io::Error),
    #[error("onnxruntime failed: {0}")]
    Ort(String),
    #[error("could not read wav: {0}")]
    Wav(String),
    #[error("the diarization run was cancelled")]
    Cancelled,
}

/// Cooperative progress/cancel hooks for `diarize_with_hooks`: `updates` gets
/// `(windows_done, windows_total)` per embedding window, and `cancelled`
/// aborts between windows.
pub struct Hooks<'a> {
    pub cancelled: Option<&'a AtomicBool>,
    pub updates: Option<&'a UnboundedSender<(u64, u64)>>,
}

impl Hooks<'_> {
    pub fn none() -> Hooks<'static> {
        Hooks {
            cancelled: None,
            updates: None,
        }
    }
}

/// One contiguous stretch of speech attributed to a speaker. `speaker` ids are
/// assigned in order of first appearance.
#[derive(Debug, Clone, PartialEq, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct SpeakerSegment {
    pub start: f64,
    pub end: f64,
    pub speaker: usize,
}

/// Run the full pipeline on any media file ffmpeg can decode.
pub async fn run(audio: &Path, model: &Path, threshold: Option<f64>) -> Result<Vec<SpeakerSegment>, DiarizeError> {
    run_with_hooks(audio, model, threshold, &Hooks::none()).await
}

/// Like `run`, with progress streaming and cooperative cancel between windows.
pub async fn run_with_hooks(
    audio: &Path,
    model: &Path,
    threshold: Option<f64>,
    hooks: &Hooks<'_>,
) -> Result<Vec<SpeakerSegment>, DiarizeError> {
    let wav = std::env::temp_dir().join(format!(
        "diarize-{}.wav",
        audio.file_name().and_then(|n| n.to_str()).unwrap_or("audio")
    ));
    whisper::extract_wav(audio, &wav, false).await?;
    let samples = read_wav(&wav)?;
    let _ = std::fs::remove_file(&wav);
    diarize_with_hooks(&samples, model, threshold, hooks)
}

/// Synchronous core: wav samples -> speaker segments.
pub fn diarize(samples: &[f32], model: &Path, threshold: Option<f64>) -> Result<Vec<SpeakerSegment>, DiarizeError> {
    diarize_with_hooks(samples, model, threshold, &Hooks::none())
}

pub fn diarize_with_hooks(
    samples: &[f32],
    model: &Path,
    threshold: Option<f64>,
    hooks: &Hooks<'_>,
) -> Result<Vec<SpeakerSegment>, DiarizeError> {
    let windows = analysis_windows(samples);
    if windows.is_empty() {
        return Ok(Vec::new());
    }
    let features = fbank(samples);
    let mut embedder = Embedder::new(model)?;
    let mut embeddings = Vec::with_capacity(windows.len());
    for (index, &(start, end)) in windows.iter().enumerate() {
        if hooks
            .cancelled
            .is_some_and(|cancelled| cancelled.load(Ordering::Relaxed))
        {
            return Err(DiarizeError::Cancelled);
        }
        if let Some(updates) = hooks.updates {
            let _ = updates.send(((index + 1) as u64, windows.len() as u64));
        }
        let first = (start * SAMPLE_RATE as f64 / FRAME_SHIFT as f64) as usize;
        let last = (end * SAMPLE_RATE as f64 / FRAME_SHIFT as f64) as usize;
        let frames: Vec<Vec<f32>> =
            features[first.min(features.len().saturating_sub(1))..last.min(features.len())].to_vec();
        embeddings.push(embedder.embed(&frames)?);
    }
    let labels = cluster(&embeddings, threshold.unwrap_or(0.3));
    Ok(segments(&windows, &labels))
}

/// 16 kHz mono s16le wav, the only shape `whisper::extract_wav` writes.
pub fn read_wav(path: &Path) -> Result<Vec<f32>, DiarizeError> {
    let bytes = std::fs::read(path)?;
    let bad = |why: &str| DiarizeError::Wav(why.to_string());
    if bytes.len() < 44 || &bytes[0..4] != b"RIFF" || &bytes[8..12] != b"WAVE" {
        return Err(bad("not a RIFF/WAVE file"));
    }
    let mut pos = 12;
    let mut samples = None;
    while pos + 8 <= bytes.len() {
        let size = u32::from_le_bytes(bytes[pos + 4..pos + 8].try_into().unwrap()) as usize;
        let body = &bytes[pos + 8..(pos + 8 + size).min(bytes.len())];
        match &bytes[pos..pos + 4] {
            b"fmt " => {
                let channels = u16::from_le_bytes(body[2..4].try_into().unwrap());
                let rate = u32::from_le_bytes(body[4..8].try_into().unwrap());
                let bits = u16::from_le_bytes(body[14..16].try_into().unwrap());
                if channels != 1 || rate != SAMPLE_RATE || bits != 16 {
                    return Err(bad("expected 16 kHz mono 16-bit PCM"));
                }
            }
            b"data" => {
                samples = Some(
                    body.as_chunks::<2>()
                        .0
                        .iter()
                        .map(|b| i16::from_le_bytes(*b) as f32 / 32768.0)
                        .collect(),
                );
            }
            _ => {}
        }
        pos += 8 + size + (size & 1);
    }
    samples.ok_or_else(|| bad("no data chunk"))
}

/// Energy VAD, then fixed windows inside each speech region. Windows never
/// cross silence so one embedding can not straddle two speakers' pauses.
fn analysis_windows(samples: &[f32]) -> Vec<(f64, f64)> {
    let rate = SAMPLE_RATE as f64;
    let frame_len = FRAME_LENGTH;
    let mut rms = Vec::new();
    let mut start = 0;
    while start + frame_len <= samples.len() {
        let frame = &samples[start..start + frame_len];
        rms.push((frame.iter().map(|x| x * x).sum::<f32>() / frame_len as f32).sqrt());
        start += FRAME_SHIFT;
    }
    if rms.is_empty() {
        return Vec::new();
    }
    let mut sorted = rms.clone();
    sorted.sort_by(|a, b| a.partial_cmp(b).unwrap());
    let peak = sorted[(sorted.len() as f64 * 0.95) as usize];
    let thr = (peak * 0.05).max(0.003);
    let is_speech = |i: usize| rms[i] > thr;

    // Speech runs merged across gaps <= 0.3 s, dropping blips < 0.4 s.
    let mut regions: Vec<(usize, usize)> = Vec::new();
    let mut run: Option<(usize, usize)> = None;
    for i in 0..rms.len() {
        if is_speech(i) {
            run = Some(match run {
                Some((s, _)) => (s, i),
                None => (i, i),
            });
        } else if let Some((s, e)) = run
            && i - e > 30
        {
            regions.push((s, e));
            run = None;
        }
    }
    if let Some(r) = run {
        regions.push(r);
    }
    let regions: Vec<(usize, usize)> = regions
        .into_iter()
        .filter(|(s, e)| (e - s) as f64 * FRAME_SHIFT as f64 / rate >= 0.4)
        .collect();

    let window = WINDOW_SECS;
    let hop = HOP_SECS;
    let mut windows = Vec::new();
    for (s, e) in regions {
        let start_s = s as f64 * FRAME_SHIFT as f64 / rate;
        let end_s = (e as f64 * FRAME_SHIFT as f64 + FRAME_LENGTH as f64) / rate;
        let mut t = start_s;
        while t + window <= end_s {
            windows.push((t, t + window));
            t += hop;
        }
        // Cover the tail when it is at least half a window.
        if end_s - t >= window * 0.5 {
            windows.push((t, end_s));
        }
    }
    windows
}

/// Kaldi-style 80-dim log-mel fbank (25 ms Povey window, 10 ms hop, 20 Hz to
/// Nyquist, natural log), matching the CAM++ export recipe. Per-utterance
/// scale does not matter: `mean_norm` below removes any constant offset.
fn fbank(samples: &[f32]) -> Vec<Vec<f32>> {
    if samples.len() < FRAME_LENGTH {
        return Vec::new();
    }
    let n_frames = 1 + (samples.len() - FRAME_LENGTH) / FRAME_SHIFT;
    let fft = rustfft::FftPlanner::<f32>::new().plan_fft_forward(FFT_SIZE);

    let mut window = [0f32; FRAME_LENGTH];
    for (i, w) in window.iter_mut().enumerate() {
        let hann = 0.5 - 0.5 * (2.0 * std::f32::consts::PI * i as f32 / (FRAME_LENGTH - 1) as f32).cos();
        *w = hann.powf(0.85);
    }
    let mel_weights = mel_filterbank();

    let mut out = Vec::with_capacity(n_frames);
    let mut buf = vec![rustfft::num_complex::Complex::new(0f32, 0f32); FFT_SIZE];
    for f in 0..n_frames {
        let frame = &samples[f * FRAME_SHIFT..f * FRAME_SHIFT + FRAME_LENGTH];
        let mean = frame.iter().sum::<f32>() / FRAME_LENGTH as f32;
        let mut x = [0f32; FRAME_LENGTH];
        for (i, s) in frame.iter().enumerate() {
            x[i] = s - mean;
        }
        for i in (1..FRAME_LENGTH).rev() {
            x[i] -= PREEMPH * x[i - 1];
        }
        x[0] -= PREEMPH * x[0];
        for (i, b) in buf.iter_mut().enumerate() {
            *b = rustfft::num_complex::Complex::new(if i < FRAME_LENGTH { x[i] * window[i] } else { 0.0 }, 0.0);
        }
        fft.process(&mut buf);
        let mut power = [0f32; FFT_SIZE / 2 + 1];
        for (k, p) in power.iter_mut().enumerate() {
            *p = buf[k].norm_sqr();
        }
        let mut feats = Vec::with_capacity(NUM_MEL);
        for weights in &mel_weights {
            let mut energy = 0f32;
            for (p, w) in power.iter().zip(weights) {
                energy += p * w;
            }
            feats.push(energy.max(f32::EPSILON).ln());
        }
        out.push(feats);
    }
    mean_norm(&mut out);
    out
}

/// Triangular mel filterbank over the 257 FFT bins, Kaldi bin scaling and all.
fn mel_filterbank() -> Vec<Vec<f32>> {
    let mel = |f: f32| 1127.0 * (1.0 + f / 700.0).ln();
    let low = mel(20.0);
    let high = mel(SAMPLE_RATE as f32 / 2.0);
    let points: Vec<f32> = (0..NUM_MEL + 2)
        .map(|i| low + (high - low) * i as f32 / (NUM_MEL + 1) as f32)
        .collect();
    let bin_width = SAMPLE_RATE as f32 / FFT_SIZE as f32;
    (0..NUM_MEL)
        .map(|b| {
            let (left, center, right) = (points[b], points[b + 1], points[b + 2]);
            (0..=FFT_SIZE / 2)
                .map(|k| {
                    let m = mel(k as f32 * bin_width);
                    let slope = if m <= left || m >= right {
                        0.0
                    } else if m <= center {
                        (m - left) / (center - left)
                    } else {
                        (right - m) / (right - center)
                    };
                    slope * 2.0 / (right - left)
                })
                .collect()
        })
        .collect()
}

/// Utterance-level mean normalization, per the CAM++ export recipe.
fn mean_norm(frames: &mut [Vec<f32>]) {
    if frames.is_empty() {
        return;
    }
    let dim = frames[0].len();
    let mut mean = vec![0f32; dim];
    for frame in frames.iter() {
        for (m, v) in mean.iter_mut().zip(frame) {
            *m += v;
        }
    }
    for m in &mut mean {
        *m /= frames.len() as f32;
    }
    for frame in frames.iter_mut() {
        for (v, m) in frame.iter_mut().zip(&mean) {
            *v -= m;
        }
    }
}

fn normalize(v: &[f32]) -> Vec<f32> {
    let norm = v.iter().map(|x| x * x).sum::<f32>().sqrt().max(1e-12);
    v.iter().map(|x| x / norm).collect()
}

/// Average-linkage agglomerative clustering over cosine similarity, merging
/// while the best pair stays at or above `threshold`. Labels come out in order
/// of first appearance.
fn cluster(embeddings: &[Vec<f32>], threshold: f64) -> Vec<usize> {
    let n = embeddings.len();
    if n == 0 {
        return Vec::new();
    }
    let unit: Vec<Vec<f32>> = embeddings.iter().map(|e| normalize(e)).collect();
    let mut sums = vec![vec![0f64; n]; n];
    for i in 0..n {
        for j in i + 1..n {
            let s = unit[i].iter().zip(&unit[j]).map(|(a, b)| a * b).sum::<f32>() as f64;
            sums[i][j] = s;
            sums[j][i] = s;
        }
    }
    let mut active = vec![true; n];
    let mut members: Vec<Vec<usize>> = (0..n).map(|i| vec![i]).collect();
    let mut counts = vec![1usize; n];
    loop {
        let mut best: Option<(f64, usize, usize)> = None;
        for i in 0..n {
            if !active[i] {
                continue;
            }
            for j in i + 1..n {
                if !active[j] {
                    continue;
                }
                let avg = sums[i][j] / (counts[i] * counts[j]) as f64;
                if avg >= threshold && best.is_none_or(|(b, _, _)| avg > b) {
                    best = Some((avg, i, j));
                }
            }
        }
        let Some((_, i, j)) = best else { break };
        for k in 0..n {
            if k != i && k != j && active[k] {
                sums[i][k] += sums[j][k];
                sums[k][i] = sums[i][k];
            }
        }
        counts[i] += counts[j];
        let moved = std::mem::take(&mut members[j]);
        members[i].extend(moved);
        active[j] = false;
    }
    let mut label_of = vec![usize::MAX; n];
    let mut label = 0;
    for i in 0..n {
        if active[i] {
            for &m in &members[i] {
                label_of[m] = label;
            }
            label += 1;
        }
    }
    let mut order = Vec::new();
    for &l in &label_of {
        if !order.contains(&l) {
            order.push(l);
        }
    }
    label_of
        .into_iter()
        .map(|l| order.iter().position(|&x| x == l).unwrap())
        .collect()
}

/// Windows -> segments: consecutive same-speaker windows merge, a label change
/// splits at the midpoint of the two window centers (<= hop/2 boundary error).
fn segments(windows: &[(f64, f64)], labels: &[usize]) -> Vec<SpeakerSegment> {
    let mut out = Vec::new();
    let mut i = 0;
    while i < windows.len() {
        let mut j = i;
        while j + 1 < windows.len() && labels[j + 1] == labels[i] {
            j += 1;
        }
        let start = if i == 0 {
            windows[0].0
        } else {
            midpoint_center(&windows[i - 1], &windows[i])
        };
        let end = if j + 1 == windows.len() {
            windows[j].1
        } else {
            midpoint_center(&windows[j], &windows[j + 1])
        };
        out.push(SpeakerSegment {
            start,
            end,
            speaker: labels[i],
        });
        i = j + 1;
    }
    out
}

fn midpoint_center(a: &(f64, f64), b: &(f64, f64)) -> f64 {
    ((a.0 + a.1) + (b.0 + b.1)) / 4.0
}

/// CAM++ embedding session. 192-dim L2-normalized output.
struct Embedder {
    session: ort::session::Session,
}

impl Embedder {
    fn new(model: &Path) -> Result<Self, DiarizeError> {
        // One environment per process, shared with every other onnx user
        // (services::onnx): a second `ort::init()` would be rejected outright.
        let environment = crate::services::onnx::environment().map_err(|error| DiarizeError::Ort(error.to_string()))?;
        let session = ort::session::Session::builder(&environment)
            .and_then(|mut builder| builder.commit_from_file(model))
            .map_err(|error| DiarizeError::Ort(error.to_string()))?;
        Ok(Self { session })
    }

    fn embed(&mut self, frames: &[Vec<f32>]) -> Result<Vec<f32>, DiarizeError> {
        let mut data = Vec::with_capacity(frames.len() * NUM_MEL);
        for frame in frames {
            data.extend_from_slice(frame);
        }
        let input = ort::value::Tensor::from_array((vec![1i64, frames.len() as i64, NUM_MEL as i64], data))
            .map_err(|e| DiarizeError::Ort(e.to_string()))?;
        let outputs = self
            .session
            // positional: the export's input name does not match its README
            .run(ort::inputs![input])
            .map_err(|e| DiarizeError::Ort(e.to_string()))?;
        let (_, embedding) = outputs[0]
            .try_extract_tensor::<f32>()
            .map_err(|e| DiarizeError::Ort(e.to_string()))?;
        Ok(embedding.to_vec())
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    fn embedding(towards: f32) -> Vec<f32> {
        vec![towards, (1.0 - towards * towards).sqrt()]
    }

    #[test]
    fn cluster_separates_two_speaker_groups() {
        let embeddings = vec![embedding(1.0), embedding(0.99), embedding(0.0), embedding(0.02)];
        let labels = cluster(&embeddings, 0.5);
        assert_eq!(labels[0], labels[1]);
        assert_eq!(labels[2], labels[3]);
        assert_ne!(labels[0], labels[2]);
    }

    #[test]
    fn cluster_merges_same_speaker_windows() {
        let embeddings = vec![embedding(1.0), embedding(0.95), embedding(0.97)];
        assert_eq!(cluster(&embeddings, 0.5), vec![0, 0, 0]);
    }

    #[test]
    fn cluster_numbers_speakers_in_order_of_first_appearance() {
        let embeddings = vec![embedding(0.0), embedding(1.0), embedding(0.01)];
        assert_eq!(cluster(&embeddings, 0.5), vec![0, 1, 0]);
    }

    #[test]
    fn fbank_frames_are_mean_normalized() {
        let samples: Vec<f32> = (0..SAMPLE_RATE as usize)
            .map(|i| (i as f32 * 0.1).sin() * 0.5)
            .collect();
        let frames = fbank(&samples);
        assert_eq!(frames.len(), 1 + (samples.len() - FRAME_LENGTH) / FRAME_SHIFT);
        for dim in 0..NUM_MEL {
            let mean: f32 = frames.iter().map(|f| f[dim]).sum::<f32>() / frames.len() as f32;
            assert!(mean.abs() < 1e-3, "dim {dim} mean {mean}");
        }
    }

    #[test]
    fn vad_skips_silence_and_keeps_speech_windows_inside() {
        let mut samples = vec![0.0f32; SAMPLE_RATE as usize];
        for chunk in samples.as_chunks_mut::<FRAME_LENGTH>().0 {
            for (i, s) in chunk.iter_mut().enumerate() {
                *s = (i as f32 * 0.3).sin() * 0.5;
            }
        }
        samples.extend(std::iter::repeat_n(0.0, SAMPLE_RATE as usize));
        samples.extend(std::iter::repeat_n(0.0, SAMPLE_RATE as usize));
        let windows = analysis_windows(&samples);
        assert!(!windows.is_empty());
        assert!(windows[0].0 >= 0.0);
        // 25 ms frame overhang past the 1.0 s speech is expected, silence is not.
        assert!(
            windows.iter().all(|(_, e)| *e <= 1.05),
            "windows leaked into silence: {windows:?}"
        );
    }

    #[test]
    fn segments_merge_adjacent_same_speaker_windows() {
        let windows = [(0.0, 1.5), (0.5, 2.0), (1.0, 2.5), (1.5, 3.0)];
        let labels = [0, 0, 1, 1];
        let segments = segments(&windows, &labels);
        assert_eq!(segments.len(), 2);
        assert_eq!(segments[0].speaker, 0);
        assert_eq!(segments[0].start, 0.0);
        assert_eq!(segments[1].speaker, 1);
        assert_eq!(segments[1].end, 3.0);
        // boundary = midpoint of the changing windows' centers (1.25 and 1.75) -> 1.5
        assert!((segments[0].end - 1.5).abs() < 1e-9);
        assert!((segments[1].start - 1.5).abs() < 1e-9);
    }
}
