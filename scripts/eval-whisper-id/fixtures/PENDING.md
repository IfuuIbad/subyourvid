# Pending fixture slots (card t_68510c3f, phase 3)

These four intense scenarios from the card need a real source clip (or an
explicit OK to use TTS stand-ins) before they can be built — they can't be
synthesized from the existing `alpi-clip` fixture the way the loud-BGM and
distorted fixtures were, because they need genuinely different speech
content with its own hand-verified ground truth, not just a different
acoustic treatment of the same speech.

Once a clip lands, add `scripts/eval-whisper-id/fixtures/<name>-reference.md`
following the format of `alpi-clip-reference.md` (annotated caption table +
hand-read `## Scored reference` block + `Source:` line), then run
`node scripts/eval-whisper-id/run.mjs --all-fixtures --label <x> --model <m> --language id`
to pick it up automatically.

All four scenario slots from this card are now done:

- (b) multi-talker overlap: `flow-overlap-rage-reference.md`, from a
  user-supplied Google Flow clip. Reference hand-read off the clip's
  burned-in captions (2fps-extracted frames), same method as
  `alpi-clip-reference.md` — not a model guess.
- (c) fast speech: `flow-fast-speech-reference.md`, same method, same
  caption-track confidence tier.
- (e) code-switch storm: `flow-codeswitch-reference.md`, same method, same
  caption-track confidence tier.
- (f) calm control: `vtuber-calm-control-reference.md`, from a user-supplied
  clip. Reference is model-generated (no caption track, no audio-listen
  capability), cross-checked, not hand-verified — see that file's confidence
  note.

Bonus, not a PENDING slot: `flow-narrator-loud-bgm-reference.md` (d-variant,
real loud-BGM-over-voice clip), additional to the synthesized `alpi-loud-bgm`
fixture from Phase 3.

Batch2 prompts ((g)-(o) in `scripts/eval-whisper-id/flow-prompts.md`) are
queued for the user's next Flow generation round; (o) was declined (Flow
content-blocked the profanity prompt) — profanity coverage stays on
`alpi-clip` and the accuracy-v2 hotwords card.
