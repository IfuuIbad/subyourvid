# Diarization spike — local ONNX speaker diarization (card t_03d90c57)

Question: can AUTO-mode speaker diarization run locally in Rust (no Python)?
Answer: **yes, feasible on the 2-speaker probe.** Boundaries land within 0.1 s,
speaker count correct, threshold band 0.2–0.4 forgiving. Untested: >2 speakers,
noisy/overlapping speech, >1 min audio.

## Pipeline (`src/services/diarize.rs`, feature `diarization`)

1. `ffmpeg` → 16 kHz mono wav (reuses `whisper::extract_wav`).
2. Energy VAD (frame RMS, adaptive threshold) → speech regions; fixed 1.5 s
   windows, 0.5 s hop, inside regions only.
3. Kaldi-style 80-dim log-mel fbank per window (25 ms Povey window, 10 ms hop,
   utterance-mean normalized per the model recipe).
4. CAM++ embeddings (`ort` = 2.0.0-rc.15, CPU): `welcomyou/campplus-3dspeaker-200k-onnx`
   `campplus_cn_en_common_200k.onnx` — 192-dim L2-normalized, 28.3 MB,
   Apache-2.0. Download: `https://huggingface.co/welcomyou/campplus-3dspeaker-200k-onnx/resolve/main/campplus_cn_en_common_200k.onnx`
   → `storage/app/models/campplus_cn_en_common_200k.onnx` (auto-fetched by the
   `Diarize` job on first 'Otomatis' run; `DIARIZATION_MODEL_URL` overrides).
   Note: the README documents input name `input`, the file's actual name
   differs — the code feeds the tensor positionally.
   Every session derives from ONE process-wide environment
   (`services::onnx::environment()`): ONNX Runtime allows a single environment
   per process and `ort` rejects a second `ort::init().build()`, so a per-run
   environment would fail every diarization after the first in the long-lived
   queue worker (card t_df12c2b1). The transcribe pipeline's silero VAD is not
   an onnx user — it runs inside the `whisper-cli` subprocess.
5. Average-linkage agglomerative clustering on cosine similarity, merge while
   best pair ≥ threshold (default 0.3).
6. Labels → segments; a label change splits at the midpoint of the two window
   centers (≤ hop/2 = 0.25 s theoretical boundary error).

Run: `cargo run -- diarize:run <audio> [--threshold X]`
prints `[{start, end, speaker}, ...]` JSON (speaker ids in order of first
appearance). The `diarization` cargo feature is **on by default** (card
t_bb3d038d: the 'Otomatis' speaker-detection mode ships to every build);
`--no-default-features` builds without onnxruntime and auto runs fail fast.

## Fixture (2 speakers, exact ground truth)

`node probe_diarize.mjs` builds it reproducibly: 4 LibriSpeech `clean/validation`
utterances (CC BY 4.0) from 2 speakers, hard-concatenated A B A B via ffmpeg
into `target/diarize-fixture/fixture.wav` (23.6 s), ground truth boundaries at
the concat points (6.59 / 13.18 / 20.32 s). Two speakers from *different*
recording conditions than the model card examples; no conversational overlap.

## Accuracy (`node probe_diarize.mjs [threshold]`)

| threshold | speaker count (want 2) | boundary errors (s) | max | over-seg |
|-----------|------------------------|--------------------|-----|----------|
| 0.2       | 2 PASS                 | 0.099, 0.054, 0.004 | 0.099 | 0     |
| 0.3 (def) | 2 PASS                 | 0.099, 0.054, 0.004 | 0.099 | 0     |
| 0.4       | 2 PASS                 | 0.099, 0.054, 0.004 | 0.099 | 0     |
| 0.5       | 4 FAIL (over-split)    | 0.099, 0.054, 0.004 | 0.099 | 2     |

All boundaries well within the 500 ms target (max 99 ms). Labels alternate
A B A B correctly. Clustering is sensitive to too-high thresholds (one
utterance's mid-speech windows fell below 0.5 cosine), so 0.3 ships as default.

## Cost card (measured, i3-10100F, debug build, CPU EP)

- Model: 28.3 MB on disk; no GPU used (CPUExecutionProvider).
- RAM: peak working set ~102 MB for the whole app + ORT + model during a run.
- Speed: 3.5 s wall for 23.6 s audio end-to-end (ffmpeg extract + ORT init +
  fbank + inference + clustering), ≈ 0.15× real-time. Scales ~linearly with
  duration (windows at 2/s).

## Recommendation

Pursue AUTO mode on top of this spike: accuracy on the clean 2-speaker case is
strong and the cost is small. Before shipping: validate on >2 speakers, real
conversations (overlapping speech, noise), and long (>10 min) audio, and wire
segments → cues by time overlap (the child card's job). Until then keep MANUAL
labeling as the default path.

## Tests (unit, `cargo test --features diarization`)

- `services::diarize::tests::cluster_separates_two_speaker_groups`
- `services::diarize::tests::cluster_merges_same_speaker_windows`
- `services::diarize::tests::cluster_numbers_speakers_in_order_of_first_appearance`
- `services::diarize::tests::fbank_frames_are_mean_normalized`
- `services::diarize::tests::vad_skips_silence_and_keeps_speech_windows_inside`
- `services::diarize::tests::segments_merge_adjacent_same_speaker_windows`
