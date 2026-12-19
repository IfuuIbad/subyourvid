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

| slot | scenario | needs |
|---|---|---|
| (b) multi-talker overlap | overlapping/screaming multiple talkers (gaming rage) | real clip with 2+ people talking/yelling over each other |
| (c) fast speech | very fast speech | real clip of rapid Indonesian speech |
| (e) code-switch storm | heavy code-switch storm (id/en mixed mid-sentence, not just isolated English words) | real clip, more aggressive code-switching than `alpi-clip` already has |

(f) calm control is done: `vtuber-calm-control-reference.md`, from a
user-supplied clip. Reference is model-generated (no caption track, no
audio-listen capability), cross-checked, not hand-verified — see that
file's confidence note.
