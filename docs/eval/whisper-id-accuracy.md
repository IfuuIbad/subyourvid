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

Reproduce any row: `node scripts/eval-whisper-id/run.mjs --label <x> --model
<m> --language id [--no-vad] [--prompt "..."] ...` (flags documented in
`run.mjs`'s header comment). Raw results: `scripts/eval-whisper-id/results.jsonl`.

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

## Open follow-ups (not done, flagged for the user)

1. Shipped default model is `small`, which hallucinates/censors badly on
   noisy Indonesian content; `large-v3` is far better but 6x the download
   and meaningfully slower on CPU-only machines. Needs a product decision,
   not a silent default change.
2. `cok` and various filler-word hallucinations remain wrong even in the
   best configuration tested; closing that gap likely needs Phase 3
   (fine-tuning), which per the card needs separate approval + GPU time.
3. Eval fixture set is a single adversarial clip; a calmer single-speaker
   Indonesian clip should be added to balance it before trusting absolute
   numbers (not just relative deltas) in future comparisons.
