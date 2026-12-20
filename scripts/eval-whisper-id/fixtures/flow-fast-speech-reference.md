# Reference transcript — Podcaster_speaking_fast_in_studio (slot (c): fast speech)

Source: `C:\Users\paimon\Videos\video test\Podcaster_speaking_fast_in_studio_ec56c6fe.mp4`

Generated from the exact prompt in `scripts/eval-whisper-id/flow-prompts.md` ((c)
fast speech). Flow trimmed the delivered clip to 15.04s (prompt asked for
~25s) — honest deviation, not a transcription artifact. Reference was built by
reading the clip's burned-in Indonesian captions off 2fps-extracted frames
(same method as `alpi-clip-reference.md`, no audio-listen capability). The
captioned dialogue matches the prompt's naskah verbatim (same words, same
order — Flow only re-punctuated the run-on prompt into short sentences), so
the naskah text is used directly as the scored reference.

Single speaker, no overlap, no music — the adversarial condition here is pace,
not noise or multiple talkers.

| start | end | kind | text |
|---|---|---|---|
| 0.0 | 1.5 | SPEECH | `Cepetan ya dengerin ini.` |
| 1.5 | 3.0 | SPEECH | `Gue cuma punya dua puluh detik,` |
| 3.0 | 5.0 | SPEECH | `jadi gue ngomong cepat banget ya.` |
| 5.0 | 6.5 | SPEECH | `Begini kalau kamu mau ekspor video kamu,` |
| 6.5 | 8.0 | SPEECH | `harus pilih dulu resolusinya,` |
| 8.0 | 9.0 | SPEECH | `terus fps-nya,` |
| 9.0 | 10.0 | SPEECH | `baru encodernya,` |
| 10.0 | 11.5 | SPEECH | `abis itu tinggal klik ekspor deh,` |
| 11.5 | 12.5 | SPEECH | `gampang banget kan?` |
| 12.5 | 13.5 | SPEECH | `Cepet kan?` |
| 14.0 | 15.04 | SPEECH | `Bener kan?` |

## Scored reference (SPEECH rows concatenated, for WER/CER)

```
Cepetan ya dengerin ini.
Gue cuma punya dua puluh detik,
jadi gue ngomong cepat banget ya.
Begini kalau kamu mau ekspor video kamu,
harus pilih dulu resolusinya,
terus fps-nya,
baru encodernya,
abis itu tinggal klik ekspor deh,
gampang banget kan?
Cepet kan?
Bener kan?
```

## Qualitative checklist (apply to every hypothesis run)

- [ ] no words dropped/skipped from the rapid-fire delivery
- [ ] `fps-nya` / `encodernya` (`-nya` suffix on English loanwords)
      transcribed correctly, not split oddly
- [ ] no hallucinated filler/repeat loop triggered by the fast pacing
- [ ] punctuation stays sane despite near-continuous speech
