# Reference transcript — Narrator_speaking_Indonesian (d-variant: real loud BGM + voice)

Source: `C:\Users\paimon\Videos\video test\Narrator_speaking_Indonesian_wit…_f04c98cd.mp4`

Generated from the exact prompt in `scripts/eval-whisper-id/flow-prompts.md`
((d-variant) real loud music + voice — a real-clip replacement for synthesized
scenario (d), gaming montage narrator over loud energetic electronic music).
Flow trimmed the delivered clip to 15.04s (prompt asked for ~30s) — honest
deviation, not a transcription artifact. Reference was built by reading the
clip's burned-in captions off 2fps-extracted frames (same method as
`alpi-clip-reference.md`, no audio-listen capability), so the loudness of the
music bed relative to the voice is visually inferred from the gaming-montage
footage, not confirmed by ear — flagged honestly, same caveat style as
`vtuber-calm-control-reference.md`. The captioned dialogue is an exact
word-for-word match to the prompt's naskah, including the closing `let's go!`,
so the naskah text is used directly as the scored reference.

This is additional to, not a replacement for, the synthesized `alpi-loud-bgm`
fixture (Phase 3): that one is the same speech content as `alpi-clip` with a
synthetic noise bed mixed in; this one is real captured audio with its own
different speech content, closer to the app's actual gaming-montage-narrator
use case.

| start | end | kind | text |
|---|---|---|---|
| 0.0 | 2.0 | SPEECH | `Oke teman-teman welcome back ke channel gue,` |
| 2.0 | 3.5 | SPEECH | `kali ini kita bakal push rank sampe Mythic malam ini,` |
| 3.5 | 5.0 | SPEECH | `jadi stay terus ya jangan skip videonya` |
| 5.0 | 6.5 | SPEECH | `karena ada banyak clutch gila` |
| 6.5 | 10.0 | SPEECH | `yang bakal gue tunjukin ke kalian semua,` |
| 10.0 | 11.5 | SPEECH | `let's go!` |
| 11.5 | 12.0 | UI | `Thanks for watching` (end-card overlay graphic, not spoken) |
| 11.5 | 15.04 | SFX | `[Music continues]` (Flow's own caption calling out the instrumental outro; bracketed, not verbatim speech) |

## Scored reference (SPEECH rows concatenated, for WER/CER)

```
Oke teman-teman welcome back ke channel gue,
kali ini kita bakal push rank sampe Mythic malam ini,
jadi stay terus ya jangan skip videonya
karena ada banyak clutch gila
yang bakal gue tunjukin ke kalian semua,
let's go!
```

## Qualitative checklist (apply to every hypothesis run)

- [ ] speech transcribed correctly despite loud background music under the
      voice
- [ ] `let's go!` (English) not mistranslated or dropped
- [ ] `[Music continues]` / `Thanks for watching` (on-screen graphics) not
      hallucinated as spoken dialogue
- [ ] no hallucinated song lyrics inserted during the music-only outro tail
      (11.5-15.0s)
