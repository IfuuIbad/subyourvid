# Reference transcript — vtuber-calm-control (card t_68510c3f, phase 3, user-supplied)

Source: `C:\Users\paimon\Videos\eval-fixtures\vtuber-calm-control.mkv` (41.5s,
HEVC+AAC, no subtitle stream, no burned-in speech captions). Copied from the
user-supplied `2026-09-01 15-40-01.mkv`.

## Scenario classification

Single-speaker VTuber livestream narration (overlay reads "MEWSTAGE", a
donation leaderboard, and a scrolling live-chat sidebar). The speaker talks
continuously, calmly, conversationally — no screaming, no overlapping
talkers, no unusually fast speech, moderate/clean recording level
(`ffmpeg -af volumedetect`: mean -26.9 dB, max -10.7 dB, no clipping).
**This fills fixture slot (f), the calm single-speaker control clip**,
balancing the three adversarial/intense fixtures.

## Reference confidence: MODEL-GENERATED, not hand-verified by ear

Unlike `alpi-clip-reference.md` (hand-read from burned-in captions), this
clip has no caption track of any kind, and this harness has no audio
playback/listening capability — the reference below was built by running
the best measured config (large-v3 + VAD + Indonesian prompt) and
cross-checking it, not by a human listening to the audio. Cross-checks
performed:

1. **Config agreement**: a second independent run (large-v3, VAD off, no
   prompt) produced near-identical text (same sentences, only trivial
   variant spellings: "riset"/"reset", "ga"/"gak", "main pik"/"main pic") —
   strong internal consistency, not just one model's guess.
2. **On-screen corroboration**: the visible live-chat sidebar in the video
   frames contains `@sandhimartha: main sama aku kemarin` and
   `@mochi_bad: makan aja` / `biasain` / `makan dulu`, which independently
   line up with the transcript's "Main sama aku kemarin... Bang Sandy" and
   "jangan lupa makan, sayang" — chat reacting to what she's saying is
   corroborating signal, not proof of exact wording.

Treat this reference as **good enough for relative WER/CER deltas between
configs** (the normal use of this harness), but with real residual risk of
word-level errors that neither of the above checks would catch. If a human
re-listens and corrects it, update this file and note the correction.

## Scored reference (large-v3 + VAD + prompt, lightly deduplicated)

```
Kan aku bisa ngomong, jangan lupa makan, sayang, gitu.
Sampai riset ini ga ada harapan.
Main sama aku kemarin, ih kamu mau tidak mau diajak main sama aku, Bang Sandy, sakit loh.
Kenapa kamu ga mau main sama aku, Bang Sandy?
Aku ga gigit, trust me, please.
Trust me, please, aku tidak, tidak, tidak gigit.
Kita udah deh, kita atur aja gimana kalo Bang Sandy wifi-nya sudah bisa, kita main pik.
Kan kemarin, ee, apa?
```

## Qualitative checklist (apply to every hypothesis run)

- [ ] transcript stays coherent, conversational Indonesian (no hallucinated
      outro boilerplate, no repeat loops) — this clip is the control: if a
      config fails here too, that's a config problem, not a hard-fixture
      problem
- [ ] person's name ("Bang Sandy") spelled consistently
- [ ] casual fillers ("deh", "loh", "gitu") preserved, not dropped or over-formalized
