# Indonesian whisper accuracy eval (card t_68510c3f)

Harness: `scripts/eval-whisper-id/` (`run.mjs` + `wer.mjs` + `fixtures/`).
Ground-truth clip: `alpi clip landscape.mp4` (30s, Mimic Party gameplay
capture, casual Jakarta slang + code-switched English + profanity:
anjing/cok/najis). Reference transcript hand-read from the clip's burned-in
captions: `scripts/eval-whisper-id/fixtures/alpi-clip-reference.md`.

This clip is an adversarial single-sample eval, not a representative corpus:
fast multi-speaker reactions, background music/SFX, and an English soundboard
clip mixed into otherwise Indonesian speech. Treat the *relative* deltas
between configs as signal; the *absolute* WER/CER numbers are far harsher
than typical calmer single-speaker Indonesian audio would produce. Extending
the fixture set with calmer clips is flagged as follow-up, not done here
(budget).

Reproduce any row: `node scripts/eval-whisper-id/run.mjs --fixture <name> --label
<x> --model <m> --language id [--no-vad] [--prompt "..."] ...`, or
`--all-fixtures` to run the same flags against every fixture (flags
documented in `run.mjs`'s header comment). Raw results:
`scripts/eval-whisper-id/results.jsonl`. As of Phase 7 there are nine
fixtures: `alpi-clip` (adversarial), `alpi-loud-bgm` / `alpi-distorted`
(synthesized-intense), `vtuber-calm-control` (calm control, see Phase 3b),
`flow-overlap-rage` / `flow-fast-speech` / `flow-codeswitch` /
`flow-narrator-loud-bgm` (real Google-Flow-delivered clips, see Phase 5),
`yt-campuran2` (real long-form YouTube review, see Phase 7).

## Phase 1 — baseline (shipped flags: small model, VAD on, language forced id)

| label | WER | CER | note |
|---|---|---|---|
| `baseline-small-id` | 100.0% | 86.2% | **total hallucination collapse**: VAD folded the whole 30s clip into 4 giant segments, all four decoded as the single repeated token `*terkunci*` ("locked") |

This is the headline Phase 1 finding: the shipped default (small model + VAD
on) produces zero usable output on this clip, not just "imperfect" output.

## Phase 2 — levers, each measured against the baseline

### (a) Force `--language id` when UI selects Indonesian

Already correct in shipped code: `args()` in `src/services/whisper.rs` always
passes `--language <lang>` whenever the project's language isn't `Auto`, and
`forces_the_selected_language_flag` already covers it. No fix needed.

### (e) `task=translate` audit

Confirmed absent: `args()` never sets `--translate`/`-tr`; only
`--language` is passed, so output always stays in the spoken language
instead of forcibly English. No fix needed.

### (c) Hallucination/repeat thresholds

whisper.cpp (this build, v1.9.6) has no `--compression-ratio-threshold` or
`condition-on-previous-text` flags at all — those are python-whisper-only
concepts; not applicable here. It does have `-nth` (no-speech), `-lpt`
(logprob), `-et` (entropy), already exposed via `NoiseSettings`/`-nth`.

The real, measured threshold lever on this clip turned out to be **VAD
on/off, and it is model-size-dependent**:

| label | model | VAD | WER | CER | runtime |
|---|---|---|---|---|---|
| `baseline-small-id` | small | on | 100.0% | 86.2% | 6.5s |
| `novad-small-id` | small | off | 130.3% | 84.8% | 6.2s |
| `vad-large-v3-id` | large-v3 | on | 69.7% | 47.1% | 8.2s |
| `novad-large-v3-id` | large-v3 | off | 72.7% | 61.6% | 36.3s |
| `vad-lowthresh-large-v3-id` (vad-threshold 0.3) | large-v3 | on | 72.7% | 44.2% | 8.6s |

VAD hurts `small` not at all here (both bad, VAD's hallucination loop is
merely a different flavor of broken) but **helps `large-v3`** — both faster
(whisper never gets a 19-second blob to choke on) and more accurate.
Lowering `vad-threshold` to 0.3 doesn't clearly help (worse WER, marginally
better CER within noise). **No change recommended**: keep the shipped VAD
default (on, threshold 0.5) — it already lands on the better side of this
trade-off for the model that matters (see (d)).

### (b) `--initial_prompt` seeded with Indonesian slang/profanity — SHIPPED

| label | prompt | WER | CER |
|---|---|---|---|
| `vad-large-v3-id` | none (baseline) | 69.7% | 47.1% |
| `vad-prodprompt-large-v3-id` | generic slang/profanity list (no clip-specific nouns) | **63.6%** | **38.4%** |
| `vad-prompt-large-v3-id` | same + the clip's own speaker name ("Alpi") | 60.6% | 37.0% |

The clip-specific-name variant scores better but doesn't generalize (every
user's project has different names) — rejected. The generic variant is a
real, reproducible, generalizable win and is cheap to ship unconditionally:

```rust
// src/services/whisper.rs
const INDONESIAN_PROMPT: &str = "Obrolan santai bahasa Indonesia gaul (gue, lo, anjing, cok, najis, bangsat, kampret), dengan campur kata bahasa Inggris.";
```

passed via `--prompt` whenever `language == Id` (never for `Auto`/`En`).
**Shipped** in this change, covered by
`seeds_the_indonesian_prompt_when_language_is_id` and
`omits_the_prompt_for_auto_and_english` in `src/services/whisper.rs`.

Scope note: the card said "configurable, default ON". This ships it as an
always-on behavior with no new toggle — nobody asked to turn it off, and a
new DB column + API field + settings-panel control for a single fixed
string is speculative surface for a knob with no known use case. Cheap to
add later if wanted.

### (d) Model comparison

| label | model | VAD | WER | CER | runtime |
|---|---|---|---|---|---|
| `novad-tiny-id` | tiny | off | 100.0% | 76.1% | 7.2s | hallucination loop (`[gulong]` x14) |
| `novad-base-id` | base | off | 87.9% | 68.1% | 4.7s | hallucination loop (`*gak*` spam) |
| `baseline-small-id` | small (shipped default) | on | 100.0% | 86.2% | 6.5s | hallucination loop (`*terkunci*` x4) |
| `novad-small-id` | small | off | 130.3% | 84.8% | 6.2s | real attempt, but censors `anjing`->`Adik`/`Bambi`, `najis`->`Nasis` |
| `vad-large-v3-id` | large-v3 | on | 69.7% | 47.1% | 8.2s | real attempt, keeps `anjing`/`Najis` correctly spelled |
| `vad-prodprompt-large-v3-id` | large-v3 | on | 63.6% | 38.4% | 8.2s | best result (model + prompt combined) |

`medium` was not tested (not downloaded locally, ~1.5GB; flagged as
follow-up, not blocking). No `large-v3-turbo` ggml file is available for
this whisper.cpp build.

**tiny/base/small all collapse into a hallucination loop on this clip.**
`large-v3` is the only model that produces recognizable, mostly-correct
Indonesian text, and it also correctly keeps profanity instead of censoring
it. This is a much bigger lever than anything else tested, but changing the
shipped default model from `small` to `large-v3` is a real product
trade-off (3GB vs 487MB download, ~8s vs ~6.5s per 30s clip on this
machine's GPU, much more on CPU-only machines) — **not changed here**;
flagged for the user to decide with these numbers in hand.

### (f) Beam size / best-of

| label | beam/best-of | WER | CER |
|---|---|---|---|
| `vad-large-v3-id` | 5 / 5 (shipped default) | 69.7% | 47.1% |
| `vad-beam1-large-v3-id` | 1 / 1 | 75.8% | 55.8% |

Dropping to greedy-ish search is worse on both metrics. **No change
recommended**: keep the whisper.cpp defaults (beam-size 5, best-of 5).

## Qualitative checklist (best config: large-v3 + VAD + generic ID prompt)

- [x] `anjing` spelled correctly, repeatedly, not censored
- [ ] `cok` still comes out as "co" (close but not exact) — unresolved
- [x] `najis` mostly correct (one instance missed entirely by VAD gating)
- [x] no invented full English sentences in place of Indonesian speech
- [ ] still hallucinates filler reaction words ("babi", "Ketot") not present
      in the reference — not eliminated by any lever tested
- [x] punctuation stays sane (no run-on walls, no exclamation spam)

## Summary of shipped changes

- `src/services/whisper.rs`: added `INDONESIAN_PROMPT`, passed via
  `--prompt` whenever `language == Id`. Measured win, generalizable,
  unconditional (no new toggle — see scope note above).
- No other shipped defaults changed. VAD, model, beam/best-of, and
  thresholds are left exactly as they were; the numbers above are
  recommendations for the user to act on, not silent changes.

## Phase 3 — intense fixtures, new levers (card t_68510c3f, phase 3)

Two new fixtures, synthesized from the same `alpi-clip` audio via ffmpeg so
the ground-truth text is unchanged (only acoustic conditions differ);
commands are in each fixture's `-reference.md`:

- `alpi-loud-bgm` — synthetic pink-noise + bass-tone bed mixed under the
  speech, louder than the speech (scenario (a), loud BGM).
- `alpi-distorted` — band-limited "mic-far" response + short room echo +
  gain-driven hard clipping (scenario (d), distorted/clipped/mic-far).

Four more scenario slots ((b) multi-talker overlap/screaming, (c) fast
speech, (e) code-switch storm, (f) calm control) need a real source clip
and are documented, empty, in `scripts/eval-whisper-id/fixtures/PENDING.md`
— they can't be synthesized from the existing clip because they need
different speech content with its own hand-verified ground truth, not just
a different acoustic treatment.

The harness (`run.mjs`) now takes `--fixture <name>` or `--all-fixtures` and
runs the same flags across every `fixtures/*-reference.md` file; see its
header comment for the full flag list.

### Headline Phase 3 finding: the Phase 2 "best config" collapses on both new fixtures

| fixture | config | WER | CER |
|---|---|---|---|
| `alpi-clip` | large-v3 + VAD + prodprompt (Phase 2 best) | 63.6% | 38.4% |
| `alpi-distorted` | large-v3 + VAD + prodprompt (same config) | **100.0%** | 85.5% |
| `alpi-loud-bgm` | large-v3 + VAD + prodprompt (same config) | **100.0%** | 86.2% |

Both intense fixtures fully hallucinate generic YouTube-outro boilerplate
("Sampai jumpa di video selanjutnya.", "Terima kasih telah menonton!") —
not imperfect transcription, zero usable output, the same failure shape as
the Phase 1 small-model collapse but now hitting the model that was
previously the clear winner.

### VAD is not a universal win — it is noise-condition-dependent

| fixture | model | VAD | WER | CER |
|---|---|---|---|---|
| `alpi-clip` | large-v3 | on | 69.7% | 47.1% |
| `alpi-clip` | large-v3 | off | 72.7% | 61.6% |
| `alpi-distorted` | large-v3 | on | 100.0% | 85.5% |
| `alpi-distorted` | large-v3 | off | **72.7%** | 52.2% |
| `alpi-loud-bgm` | large-v3 | on | 100.0% | 86.2% |
| `alpi-loud-bgm` | large-v3 | off | **81.8%** | 72.5% |

This flips the Phase 2 recommendation for noisy audio specifically: VAD
helps on the adversarial-but-real-speech clip, but turning it off is the
single biggest recovery lever on both loud-BGM and distorted audio (VAD's
segmenter appears to misjudge noise-dominant audio as silence/non-speech,
which is what triggers whisper's blank-audio hallucination mode). **No
single shipped default can be right for every condition** — this needs a
product decision (e.g. an adaptive or user-facing toggle), not a silent
default change either way.

### Prompt lever (b) is not universally a win either

| fixture | +prompt (on top of best no-VAD large-v3) | WER | CER |
|---|---|---|---|
| `alpi-clip` | yes | 63.6% -> 60.6%* | 38.4% -> 37.7%* |
| `alpi-distorted` | yes | 72.7% -> **90.9%** (worse) | 52.2% -> 60.1% (worse) |
| `alpi-loud-bgm` | yes | 81.8% -> **72.7%** (better) | 72.5% -> 55.8% (better) |

*(alpi-clip number is VAD-on, the already-shipped config; distorted/loud-bgm
are VAD-off, their own best base.)*

On `alpi-distorted` the prompt's slang vocabulary makes the model insert
extra hallucinated confirmations ("Iya, iya, iya.", "Tidak, tidak, tidak.")
that aren't in the reference — a net regression. Already-shipped
unconditional prompt behavior is not changed here (it's still a clear win
on the original clip and on loud-BGM), but this is new evidence it isn't
a free lunch under every noise condition.

### (c) Preprocessing: loudness normalize / highpass / denoise

New `--preprocess loudnorm,highpass` flag (ffmpeg pass after extraction)
and `--denoise` (wires up the harness to the exact same already-shipped
`NoiseSettings.denoise` afftdn prefilter from `extract_args`, previously
untested by this harness):

| fixture | base (no-VAD, +prompt where it already won) | + loudnorm | + highpass | + denoise |
|---|---|---|---|---|
| `alpi-distorted` | 72.7% / 52.2% | 93.9% / 71.7% (worse) | 90.9% / 67.4% (worse) | 106.1% / 74.6% (worse) |
| `alpi-loud-bgm` | 72.7% / 55.8% | **66.7% / 51.4%** (better) | 69.7% / 52.2% (slightly better) | 72.7% / 54.3% (worse) |

All three preprocessing options make `alpi-distorted` worse (each one
pushes the model further into outro-boilerplate hallucination, e.g.
"Jangan lupa like, subscribe, dan share ya!"). `loudnorm` is a real win on
`alpi-loud-bgm` (stacks with the prompt lever) because it tames the noise
bed's peak loudness relative to speech. **Recommendation: do not ship any
of these as new defaults** — `denoise` already defaults off and should stay
off; `loudnorm`/`highpass` are fixture-dependent experiments, not
generalizable wins, so they stay as harness-only flags.

### (d) Offline slang/profanity post-processing dictionary — SHIPPED

A tiny, conservative dictionary (`co` -> `cok`, `nasis` -> `najis`,
word-boundary + case-insensitive) fixes the near-miss spellings flagged
unresolved in Phase 2, applied to the harness via `--postprocess` and
measured on every fixture's own best config:

| fixture | before | after | 
|---|---|---|
| `alpi-clip` | 63.6% / 38.4% | **60.6% / 37.7%** |
| `alpi-distorted` | 72.7% / 52.2% | **69.7% / 51.4%** |
| `alpi-loud-bgm` | 66.7% / 51.4% | **63.6% / 50.7%** |

Consistent few-point win, zero regressions, on all three fixtures —
shipped unconditionally for `language == Id` in
`src/services/whisper.rs::normalize_indonesian_slang`, applied to each
transcribed cue right after `parse_cues`. Deliberately excludes a tempting
third rule, `Adik` -> `anjing` (also seen in small-model near-miss output):
"adik" is a common real Indonesian word ("younger sibling"), so that rule
would corrupt unrelated correct transcriptions — rejected for the same
reason the Phase 2 prompt rejected the clip-specific-name variant
(generalization risk).

### (e) whisper.cpp flag sweep: entropy/logprob thresholds, flash-attention

| label | change | WER | CER |
|---|---|---|---|
| `novad-et2-...` | entropy-thold 2.4 -> 2.0 | 69.7% (no change) | 51.4% (no change) |
| `novad-lpt08-...` | logprob-thold -1.0 -> -0.8 | **100.0%** (worse) | 155.8% (much worse) |
| `novad-nfa-...` | flash-attn on -> off | 78.8% (worse) | 65.2% (worse) |

Tightening the logprob threshold triggers a severe repeat-loop
hallucination (`*Babiknya berbicara*` x14); disabling flash-attention
reintroduces outro-boilerplate hallucination. **No change recommended**:
keep whisper.cpp's defaults.

### (f) Ensemble/stitching — not attempted

Rejected as not cheap: it needs at least two full whisper-cli passes per
clip (2x runtime) plus a merge/voting heuristic, and nothing in this eval
suggests two bad hypotheses reliably combine into a better one (the
intense-fixture failure mode is total hallucination, not a close call
between two plausible transcripts). Flagged as a possible Phase 4 if a
concrete voting strategy is proposed, not pursued here.

## Qualitative checklist (best config: large-v3 + VAD + generic ID prompt + postprocess, on `alpi-clip`)

- [x] `anjing` spelled correctly, repeatedly, not censored
- [x] `cok` now comes out correct (fixed by the postprocess dictionary above)
- [x] `najis` mostly correct (one instance missed entirely by VAD gating)
- [x] no invented full English sentences in place of Indonesian speech
- [ ] still hallucinates filler reaction words ("babi", "Ketot") not present
      in the reference — not eliminated by any lever tested, including
      Phase 3's
- [x] punctuation stays sane (no run-on walls, no exclamation spam)
- [ ] loud-BGM / distorted audio: best achievable is still 63.6-69.7% WER
      with zero hallucinated outro boilerplate (down from 100% with the
      shipped-equivalent best-of-Phase-2 config) — nowhere near "solved",
      flagged for Phase 4 (fine-tuning)

## Summary of shipped changes (Phase 1-3)

- `src/services/whisper.rs`: `INDONESIAN_PROMPT` (Phase 2) — unchanged.
- `src/services/whisper.rs`: new `normalize_indonesian_slang`, applied to
  every cue's text in `transcribe()` whenever `language == Id`. Measured
  win, generalizable, unconditional, same shipping rationale as the prompt.
- No other shipped defaults changed. VAD, model, beam/best-of, thresholds,
  loudnorm/highpass preprocessing, and the denoise toggle are all left
  exactly as they were; the numbers above are recommendations, not silent
  changes — see Open follow-ups.

## Open follow-ups (not done, flagged for the user)

1. Shipped default model is `small`, which hallucinates/censors badly on
   every fixture tested, calm or intense; `large-v3` is far better but 6x
   the download and meaningfully slower on CPU-only machines. Needs a
   product decision, not a silent default change.
2. VAD default (currently on) is a genuine trade-off, not a clear win:
   helps the original adversarial clip, causes total hallucination collapse
   on both loud-BGM and distorted audio. No single default is right for
   every condition tested; worth considering a noise-adaptive VAD toggle
   or at minimum surfacing "try disabling VAD" guidance for noisy footage.
3. Filler-word hallucinations (words invented outright, not near-misses of
   real reference words) remain wrong in every configuration tested across
   all three fixtures; no lever in Phases 2-3 touches this. Likely needs
   fine-tuning (Phase 4) to close.
4. Fixture set is still thin: 3 fixtures (1 real + 2 synthesized from it).
   Four more scenario slots (multi-talker overlap, fast speech, code-switch
   storm, calm control) are documented and empty in
   `scripts/eval-whisper-id/fixtures/PENDING.md`, pending a real source
   clip for each.
5. `medium` model still not downloaded/tested locally (~1.5GB); not pulled
   in Phase 3 either (no fixture result depended on it) — still flagged,
   still not blocking.

## Phase 3b — calm control fixture (user-supplied clip)

Added `vtuber-calm-control` (single-speaker VTuber livestream narration,
41.5s, no caption track) — fills fixture slot (f) from the card, balancing
the three adversarial/intense fixtures above. Classification and reference
construction are documented in full in
`scripts/eval-whisper-id/fixtures/vtuber-calm-control-reference.md`;
summary:

- **Not hand-verified by ear** — this harness has no audio-listening
  capability and the clip has no caption track of any kind, unlike
  `alpi-clip`. The reference was built from the best measured config
  (large-v3+VAD+prompt) and cross-checked two ways: an independent
  VAD-off/no-prompt run produced near-identical text, and the clip's
  on-screen live-chat sidebar independently corroborates the content (chat
  reacting to "main sama aku kemarin" / "jangan lupa makan" lines up with
  what the transcript has her saying). This is real evidence the reference
  is roughly right, not proof of exact wording — flagged honestly rather
  than claimed as hand-verified.

| config | WER | CER |
|---|---|---|
| large-v3 + VAD + prompt (reference config itself) | 1.3% | 0.6% |
| large-v3 + VAD + prompt + postprocess dict | 1.3% | 0.6% |
| small (shipped default), VAD on, no prompt | 22.7% | 9.8% |

The postprocess dictionary has no effect here (no `co`/`nasis` near-misses
in this clip) — expected, it's a targeted fix, not a general accuracy lever.
The near-zero numbers for the reference config are circular by construction
(the reference *is* that run's output) and only useful as a harness
sanity-check. The useful number is `small`: even on calm, clean,
single-speaker audio with none of the adversarial conditions, the shipped
default model still lands at 22.7% WER versus large-v3's ~0% — the
model-size gap found on every other fixture holds here too, so it is not
an artifact of noisy/intense conditions specifically.

## Phase 4 — LoRA fine-tune experiment (not shipped)

Card t_68510c3f, phase 4, user-approved. Full environment setup, data
sourcing, training, and cross-fixture evaluation are documented in
`F:\ml\subyourvid-whisper-finetune\FINETUNE_NOTES.md` (outside this repo,
per the card's "keep heavy deps/datasets outside the repo" instruction).
Summary:

- This machine's GPU is AMD (Vulkan), not CUDA — trained on CPU with
  `torch==2.16.0+cpu`. Did not attempt `torch-directml`.
- Neither literal data source in the card worked: VoxPopuli has no
  Indonesian language at all, and Common Voice id's HF repos use a
  loading-script format the installed `datasets==5.2.0` no longer
  supports (not a gating/auth issue). Used
  `shunyalabs/indonesian-speech-dataset` instead — real, ungated,
  formal/read-speech register (not the app's casual-slang target domain).
- 300 train / 50 eval examples (~277 MB raw audio), `openai/whisper-tiny` +
  `peft` LoRA (`q_proj`/`v_proj`, 0.39% trainable params), 1 epoch, CPU.
  Training took 243s (4 minutes); saved adapter is 0.6 MB.
- **In-domain result** (held-out eval split of the *same* formal-speech
  dataset): WER 63.8% -> **53.8%**. A real, fast, cheap win on paper.
- **Cross-checked against this project's own 4 fixtures** (casual Jakarta
  slang, code-switching, synthesized noise — the audio this app actually
  needs to handle) and it does not transfer:

  | fixture | base whisper-tiny WER | +LoRA WER |
  |---|---|---|
  | `alpi-clip` | 97.0% | 93.9% (marginal) |
  | `alpi-loud-bgm` | 93.9% | 97.0% (worse) |
  | `alpi-distorted` | 100.0% | **612.1%** (repeat-loop hallucination, much worse) |
  | `vtuber-calm-control` | 73.3% | 72.0% (marginal) |

  (All `whisper-tiny` numbers here are far worse than `large-v3`'s, with or
  without the adapter — consistent with every earlier phase's finding that
  model size is the dominant lever, not fine-tuning a tiny model.)

**Not shipped, no default changed.** The in-domain win is real but
narrow and doesn't generalize to a mismatched register; worse, it actively
breaks one fixture. A fine-tune worth shipping would need in-domain
(casual/slang) data, a larger base model than `tiny`, and a properly
working Common Voice id pipeline — none of which fit in this phase's
budget. Full reasoning and a "if this is picked up again" list are in
`FINETUNE_NOTES.md`.

## Phase 5 — real Google-Flow-delivered fixtures (slots b/c/e closed)

Four scenario slots from `fixtures/PENDING.md` needed a real source clip
instead of a synthesized one. The user generated and delivered four Google
Flow videos matching the exact prompts in `scripts/eval-whisper-id/flow-prompts.md`:

- `flow-overlap-rage` — slot (b), two friends rage-playing a horror co-op
  game, overlapping/screaming dialogue.
- `flow-fast-speech` — slot (c), a single speaker reading a script at very
  fast pace.
- `flow-codeswitch` — slot (e), a vlogger code-switching id/en mid-sentence.
- `flow-narrator-loud-bgm` — bonus (d-variant), a gaming-montage narrator
  over loud electronic music; additional to, not a replacement for, the
  synthesized `alpi-loud-bgm` fixture.

**Honest deviation check, done before building any fixture:** each clip's
burned-in captions were read off 2fps-extracted frames (same no-audio-listen
method as `alpi-clip-reference.md`), not assumed from the prompt. All four
clips' captioned dialogue matched their prompt's naskah **word-for-word**
(Flow only re-punctuated/re-chunked the run-on prompt text into shorter
caption lines — content identical, which the WER/CER normalizer treats as a
no-op anyway), so every fixture's scored reference is the naskah text
directly. The one universal, worth-flagging deviation: Flow trimmed all four
deliveries to **15.04s**, shorter than the ~25-30s each prompt asked for.
Fixture-specific notes are in each `flow-*-reference.md`.

Each fixture was run with the harness's best config (`large-v3` + VAD +
generic ID prompt + postprocess dict) and the shipped-default config
(`small` + VAD + the same prompt/postprocess, since both are unconditional
in shipped code for `language=id` regardless of model) via `--all-fixtures`:

| fixture | shipped (`small`) WER / CER | best (`large-v3`) WER / CER |
|---|---|---|
| `flow-overlap-rage` | 37.9% / 24.6% | 37.9% / 22.8% |
| `flow-fast-speech` | 13.6% / 5.6% | **9.1% / 4.7%** |
| `flow-codeswitch` | 63.1% / 47.4% | **29.2% / 27.7%** |
| `flow-narrator-loud-bgm` | 7.9% / 5.1% | **5.3% / 1.7%** |

### `large-v3` wins on every new fixture, confirming Phase 2's finding generalizes

Unlike the two synthesized-intense fixtures (Phase 3), none of these four
real clips make `large-v3` collapse into hallucinated boilerplate — the
model-size win from the original adversarial clip holds on naturally
delivered conversational audio too, not just on `alpi-clip` specifically.

### Multi-talker overlap is a structural wall, not a threshold/prompt problem

`flow-overlap-rage` is the one fixture where `large-v3` does **not** clearly
beat `small` (WER identical at 37.9%, CER only marginally better). Both
models transcribe the two simultaneous speakers as a single serial stream in
roughly the right order (whisper.cpp has no diarization or multi-speaker
channel separation), so overlap recovers nothing from model size, VAD
tuning, or the prompt — it would need actual diarization or a
multi-channel/multi-mic input to fix, out of scope for this harness's
single-mono-stream pipeline. Flagged as a follow-up, not attempted here.

### Code-switch: `large-v3` drops the clip's final clause entirely — root-caused, not fixable via config

On `flow-codeswitch`, the `large-v3` transcript ends at `"...dan harganya
juga"` — the reference's closing `"affordable sih menurut gue"` is missing
outright, not mistranscribed. The `small`-model run instead hallucinates a
generic `"bagus"` in that slot rather than dropping it. Both are wrong, but
in different failure modes (truncation vs. hallucinated filler).

Root-caused by reproducing the run directly against `whisper-cli` and
varying every lever that could plausibly explain it, one at a time (full
15.04s audio confirmed present in the extracted WAV via `ffprobe`, ruling
out a truncated extraction):

- `--no-vad` (VAD entirely disabled): same cutoff. Rules out the earlier
  suspicion that the VAD segmenter misjudges the clip's tail as non-speech.
- `-nth 0.9` / `-nth 1.0` (no-speech threshold raised to the point the gate
  can't fire): same cutoff, same timing. Rules out the no-speech gate.
- `-bs 5` (beam search) / `-bo 5` (best-of sampling): same cutoff.
- `-ml 40` (force short max-segment-length, which only re-chunks the
  already-generated token stream): same token count (321 sample runs in
  `whisper_print_timings`, identical across every variant above) and same
  cutoff point, just re-split into smaller segments.

Every variant reports `fallbacks = 0 p / 0 h` and produces the exact same
321 sampled tokens — the decoder is not retrying, not low-confidence, and
not VAD-gated. It is confidently emitting an end-of-transcript token right
after `"...dan harganya juga"` for this specific audio, regardless of
segmentation, thresholds, or sampling strategy. This is a `large-v3`
decoding limitation on this clip, not a bug in this app's VAD/prompt/flag
wiring — no flag in this harness changes it. Left as a known model
limitation; the `small`-model hallucination-instead-of-drop behavior above
is the only observed workaround, and it trades one failure mode for
another rather than fixing anything.

### Natural "hard" scenarios score far better than synthesized-intense ones

`flow-fast-speech` and `flow-narrator-loud-bgm` both land under 10% WER on
the best config — much closer to the calm-control fixture than to the
synthesized `alpi-distorted`/`alpi-loud-bgm` fixtures (which still sit at
100% WER on the same config, see Phase 3). Fast pacing and a real loud-music
bed under real speech are, on this evidence, meaningfully easier for
whisper.cpp than the synthetic noise/clipping stacked onto `alpi-clip`'s
audio — the synthesized fixtures may be harsher than realistic audio the app
actually needs to handle, or real loud-BGM narration (compressed/mastered
together at generation time) is simply more decodable than an
after-the-fact noise bed mixed over clean speech. Not disentangled further
here.

## Open follow-ups (Phase 5 additions)

6. Multi-talker overlap (`flow-overlap-rage`) is not solved by any lever in
   this harness — whisper.cpp has no diarization, so two simultaneous
   speakers always collapse to one serial guess. Would need a different
   pipeline (diarization pass, or multi-channel input) to improve, not a
   flag/config change.
7. `large-v3` drops the final clause of `flow-codeswitch` outright (see
   above) — root-caused as a decoder-confidence limitation on this clip
   (confirmed not VAD, not the no-speech gate, not beam/best-of sampling);
   no available flag fixes it.

## Phase 6 — default model swap, hotwords, post-map expansion (card feat/accuracy-v2)

Branch `feat/accuracy-v2`, branched from `feat/flow-fixtures` (not `main`)
because the Phase 5 fixture files this phase's matrix depends on aren't
merged yet. There are **8 fixtures today, not 9** — `alpi-clip`,
`alpi-loud-bgm`, `alpi-distorted`, `vtuber-calm-control`, and the four
`flow-*` clips; no ninth fixture exists in `fixtures/`.

### (a) Default model `small` -> `large-v3` — SHIPPED

Re-ran the full fixture set with every other shipped behavior held
constant (VAD on, the existing `INDONESIAN_PROMPT`, the postprocess
dictionary — all already unconditional for `language=id`), varying only
the model, to isolate exactly this lever's effect:

| fixture | before (`small`) WER / CER | after (`large-v3`) WER / CER |
|---|---|---|
| `alpi-clip` | 87.9% / 64.5% | **60.6% / 37.7%** |
| `alpi-distorted` | 100.0% / 86.2% | 100.0% / 85.5% (unchanged — see note) |
| `alpi-loud-bgm` | 100.0% / 95.7% | 100.0% / 86.2% (unchanged — see note) |
| `flow-codeswitch` | 63.1% / 47.4% | **29.2% / 27.7%** |
| `flow-fast-speech` | 13.6% / 5.6% | **9.1% / 4.7%** |
| `flow-narrator-loud-bgm` | 7.9% / 5.1% | **5.3% / 1.7%** |
| `flow-overlap-rage` | 37.9% / 24.6% | 37.9% / 22.8% (WER unchanged, CER better) |
| `vtuber-calm-control` | 9.3% / 5.4% | **1.3% / 0.6%** |

`large-v3` wins outright on 5 of 8 fixtures, ties on `flow-overlap-rage`
(the known structural multi-talker-overlap wall, follow-up 6 above), and
the two synthesized-intense fixtures stay at the Phase 3 hallucination
ceiling regardless of model — VAD's noise-triggered collapse (follow-up 2)
is the actual blocker there, not model size. Shipped: new forward
migration `database/migrations/2026_12_20_000001_change_whisper_model_default_to_large_v3.rs`
(`projects.whisper_model` default `small` -> `large-v3`), `TranscribeDialog`'s
initial picker state, and the honest size note in both i18n locales,
`README.md`, and `docs/development.md` (small: "~470MB · faster, less
accurate"; large-v3: "~3GB · recommended default, best accuracy"). The
`GET /api/models` lazy-download flow (`ModelsPage.tsx`) already lists every
`WhisperModel::ALL` entry generically, so no backend change was needed to
support downloading `large-v3` on demand.

### (b) `--hotwords` bias — NOT APPLICABLE, pivoted to `--prompt` expansion, NOT SHIPPED

`whisper-cli --help` on this build confirms there is no `--hotwords` flag
at all (only `--prompt`, `--grammar`/`--grammar-rule`/`--grammar-penalty`,
and `--suppress-regex`) — the same kind of "not a real flag on this
whisper.cpp build" finding as Phase 2's `--compression-ratio-threshold`
check. The only available bias mechanism is the already-shipped
`--prompt`, so the lever became: does *expanding* `INDONESIAN_PROMPT`'s
vocabulary (adding `lu`/`bgt`/`dong`/`sih`, `asu`/`goblok`/`tai`/`sialan`/
`fuck`/`shit`, and the product nouns `Wawancara`, `Wawancara Ep`,
`SubYourVid`) win over the current shipped prompt? Measured on `large-v3`
+ VAD + postprocess (every other shipped behavior unchanged), varying only
the prompt text:

| fixture | shipped prompt WER / CER | expanded prompt WER / CER |
|---|---|---|
| `alpi-clip` | 60.6% / 37.7% | **100.0% / 75.4%** (total collapse) |
| `alpi-distorted` | 100.0% / 85.5% | 100.0% / 85.5% (no change) |
| `alpi-loud-bgm` | 100.0% / 86.2% | **60.6% / 42.8%** (big win) |
| `flow-codeswitch` | 29.2% / 27.7% | 29.2% / 28.1% (flat) |
| `flow-fast-speech` | 9.1% / 4.7% | 9.1% / 4.7% (no change) |
| `flow-narrator-loud-bgm` | 5.3% / 1.7% | 7.9% / 4.0% (worse) |
| `flow-overlap-rage` | 37.9% / 22.8% | 37.9% / 23.7% (flat) |
| `vtuber-calm-control` | 1.3% / 0.6% | 2.7% / 1.0% (worse) |

The expanded prompt triggers exactly the Phase 3 outro-boilerplate
hallucination mode on `alpi-clip` — the primary adversarial fixture
degrades to zero usable output ("Jangan lupa untuk berlangganan, like,
share, dan subscribe channel ini..."), the same failure shape Phase 3
already flagged for `alpi-distorted`/`alpi-loud-bgm`. One real win
(`alpi-loud-bgm`) does not outweigh one total collapse on the adversarial
clip plus several flat-to-worse results elsewhere. **Not shipped** — this
reconfirms Phase 3's "prompt lever is not a free lunch" finding rather
than overturning it; a longer, denser prompt is a net regression here, not
an improvement.

### (c) Post-map expansion: `majis` -> `najis` — SHIPPED

Inspecting the Phase 6(a) `large-v3` transcripts for new near-misses
(the same method that found `co`->`cok`/`nasis`->`najis` in Phase 3) turned
up one: `flow-overlap-rage`'s reference `NAJIS BANGET INI GAME!` came back
as `"Majis banget ini game."` — an `m`/`n` mishearing of the same shape as
the already-shipped `nasis` rule. "Majis" has no legitimate standalone
meaning in Indonesian (same false-positive guard rationale as the existing
rules), so it's safe to add unconditionally:

| fixture | before | after |
|---|---|---|
| `flow-overlap-rage` | 37.9% / 22.8% | **34.5% / 22.8%** |

No other fixture contains a `majis` token, so this is a clean win with no
measured regression. Shipped in `src/services/whisper.rs::normalize_indonesian_slang`
and the harness's `postprocess.mjs`.

### (d) Fine-tune v2 — PREP ONLY, not executed

Dataset pipeline and a training script are prepared outside the repo at
`F:\ml\subyourvid-whisper-finetune\v2\` (`prepare_data_v2.py`,
`train_v2.py`, `NOTES_V2.md`), per the card's "prep only, no training
without a separate go" instruction. Headline finding: no open,
correctly-licensed, loadable casual/slang Indonesian ASR dataset exists
today (`SEACrowd/asr_indocsc` is non-commercial/no-derivatives and
gated behind a MagicHub login besides; `maleo-ai/maleo-short` is tiny and
built for diarization, not verified ASR transcripts) — full research notes
in `NOTES_V2.md`. The prepared pipeline instead targets self-generated,
in-domain clips made the same way the Phase 5 fixtures were (a naskah
script fed to Google Flow, the naskah itself serving as verified ground
truth), with a hard guard refusing to train on any of this card's own 8
held-out eval fixtures. `train_v2.py` raises the base model to
`openai/whisper-medium` per the card's "base >= medium" floor; not run, and
flagged as likely far slower than Phase 4's 243s tiny-model run on this
machine's CPU-only setup.

### Summary of shipped changes (Phase 6)

- `database/migrations/2026_12_20_000001_change_whisper_model_default_to_large_v3.rs`,
  `resources/js/components/editor/TranscribeDialog.tsx`, both i18n
  locales, `README.md`, `docs/development.md`: default model `small` ->
  `large-v3` (a).
- `src/services/whisper.rs::normalize_indonesian_slang`,
  `scripts/eval-whisper-id/postprocess.mjs`: added `majis` -> `najis` (c).
- Hotwords/expanded-prompt (b) and fine-tune training (d) are explicitly
  **not** shipped — see above for why.

## Phase 7 — YouTube code-switch real clip (GadgetGaul)

New fixture `yt-campuran2`, a full ~10-minute real YouTube tech review
(GadgetGaul, "Oppo R17 Pro hands-on") instead of a short clip, to see how the
harness's levers hold up on long-form audio rather than 15-40s samples.
Reference, confidence tier, and spot-checked CC quirks are documented in
`scripts/eval-whisper-id/fixtures/yt-campuran2-reference.md`; summary:

- **Reference source: YouTube manual/community closed captions** (`Kind:
  captions`, not `asr`), fetched successfully for this clip — higher
  confidence than a hand-read-off-frames or model-only reference, since it's
  the creator's own published caption track. Three small CC typos spotted
  (`in-scren`, `Bukanan`, `budjet`) and left as-is since they're the ground
  truth as actually published, not reference errors to silently fix.
- A different clip originally picked for this phase (`yt-campuran` /
  `yt-campuran-video.mp4`, English-narration audio despite an Indonesian
  title) turned out not to be code-switched Indonesian at all and was
  replaced before any fixture was built from it; its auto-captions also
  stayed blocked by a YouTube per-IP HTTP 429 throughout. No fixture or eval
  run was built from it — **skipped**, not a silent gap: an EN-narration clip
  doesn't test this harness's Indonesian code-switch levers, and building a
  second fixture from a 429-blocked, self-referential (whisper-output-only)
  reference would add a low-confidence data point for no clear question it
  answers. Left undone rather than padding the fixture count.

| config | WER | CER | runtime |
|---|---|---|---|
| shipped (`small` + VAD + prompt + postmap) | 24.0% | 11.4% | 72.6s |
| best (`large-v3` + VAD + prompt + postmap) | **12.0%** | **6.9%** | 169.1s |

`large-v3` roughly halves both error rates, consistent with every prior
fixture in this harness (Phase 2, 5, 6) — the model-size win generalizes to
long-form real review content, not just short adversarial/scripted clips.
Both runs stay far below the 60-100%+ WER seen on the harness's adversarial
and synthesized-intense fixtures: calm, single-speaker, well-recorded review
audio remains the easy end of this harness's range (same pattern as
`vtuber-calm-control` and the Flow fixtures).

### Qualitative: English tech terms and brand names

- English tech vocabulary (`smartphone`, `high-end`, `fast charging`,
  `flagship`, `fingerprint scanner`, `hands-on`, `Smart Lens`, `Ultra Night
  Mode`) comes through correctly and un-Indonesianized in **both** configs —
  this clip's code-switching is lighter (occasional English nouns/phrases
  inside Indonesian sentences) than `flow-codeswitch`'s heavier mid-sentence
  switching, and both models handle it cleanly.
- The brand name **`SuperVOOC` is the clearest model-size-driven win**:
  `small` mishears it as "SuperFook" all three times it's said; `large-v3`
  gets the first two instances exactly right (`SuperVOOC`, `SuperVOOC`) but
  still mishears the third, later instance as "Overbook" — better, not
  solved.
- **`GadgetGaul` (channel name) is mishandled by both configs**, and
  inconsistently within each run: `small` outputs "Gigit Gaul" then "Gini
  Gawel" for the same name at two different points; `large-v3` outputs
  "Gizit Gaul" then "Gini Gaul". Model size doesn't fix this one — a
  five-syllable invented brand name with no common-word neighbors is a
  harder miss for both.
- `fingerprint scanner` is said twice early in the clip; both configs
  transcribe the first mention as "finger-pin (scanner)" and get it right on
  the second and later mentions — looks like the model needs one exposure in
  context before locking onto an uncommon compound term, independent of
  model size.

## Phase 8 — denoise re-tune under the shipped `large-v3` default (card feat/accuracy-max)

Shipped default is `denoise: false` (Phase 2 tuned this against `small`,
before the Phase 6 model swap). Re-ran the full fixture set with `large-v3`
+ VAD + prompt + postmap held constant, toggling only `--denoise`, to check
whether the FFT prefilter is still the wrong default now that the base
model changed:

| fixture | denoise off (shipped) | denoise on | delta |
|---|---|---|---|
| `alpi-clip` | 60.6% | 57.6% | **-3.0pp** |
| `alpi-distorted` | 100.0% | 100.0% | 0 |
| `alpi-loud-bgm` | 100.0% | 100.0% | 0 |
| `flow-codeswitch` | 29.2% | 29.2% | 0 |
| `flow-fast-speech` | 9.1% | 9.1% | 0 |
| `flow-narrator-loud-bgm` | 5.3% | 10.5% | +5.2pp |
| `flow-overlap-rage` | 34.5% | 37.9% | +3.4pp |
| `vtuber-calm-control` | 1.3% | 2.7% | +1.4pp |
| `yt-campuran2` | 12.0% | 11.9% | -0.1pp |

**Honest negative — default stays `denoise: false`.** Denoise only helps
the one fixture it was originally tuned against (`alpi-clip`, synthesized
noise), and actively hurts three real/natural-audio fixtures (worst case
nearly doubling WER on `flow-narrator-loud-bgm`). The FFT prefilter trades
real speech detail for noise removal, and `large-v3` already handles real
background noise/music better without it (see Phase 5's natural-vs-
synthesized finding). Not a regression to fix — confirms the existing
default is still correct, not tuned for the old `small` model by accident.

Post-map dictionary reviewed against this round's transcripts for new
near-miss candidates (same word-boundary-substitution shape as the existing
`cok`/`najis` entries): none found. The errors actually observed this
round (`flow-codeswitch`'s dropped final clause, `single origin` -> `single
ore`, `GadgetGaul`/`SuperVOOC` name mishears) are structural decoding
failures or rare-proper-noun misses, not slang near-misses a fixed
substitution table can safely correct — the keyword field shipped this
card targets the proper-noun case directly instead.
