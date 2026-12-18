# Reference transcript — alpi clip landscape.mp4

Source: `C:\Users\paimon\Videos\alpi clip landscape.mp4` (30s, Mimic Party gameplay
capture, burned-in caption track). Timestamps and text were read by eye off
2fps-extracted frames (no ASR involved in building this reference). Casual
Jakarta-slang Indonesian with code-switched English game UI/SFX lines.

Caption kind legend:
- `SPEECH` — a person actually talking; this is what whisper should transcribe.
  Scored for WER/CER.
- `SFX` — bracketed/asterisked sound-effect caption (`*...*`), not verbatim
  speech. Not scored, but watch for whisper hallucinating extra words here.
- `UI` — in-game narrator/system text overlay (white, not orange). May or may
  not correspond to actual narrator audio; not scored.
- `LAUGH` — text-rendering of laughter (`wkwk...`), no real lexical content.
  Not scored, but whisper should not invent words for it.

| start | end | kind | text |
|---|---|---|---|
| 0.0 | 2.0 | SFX | `*gacha sound effect*` |
| 2.0 | 4.0 | SPEECH | `itu cok si alpi cok` |
| 4.0 | 9.0 | SPEECH | `tau, yang ngasih efek, gimana sih, anjing?` |
| 9.5 | 11.5 | SPEECH | `bukan gua, bukan gua` |
| 11.5 | 13.5 | SFX | `*cute really*` (soundboard demo line, English: "Really?") |
| 13.5 | 15.5 | UI | `Everyone at once - one shot only!` |
| 15.5 | 17.0 | SPEECH | `Really~` (imitation attempt, drawn out) |
| 17.0 | 20.5 | SPEECH | `Najis banget` |
| 21.5 | 23.0 | SPEECH | `Really~` (second imitation attempt, drawn out, "RRREEEALLLYY") |
| 23.0 | 25.0 | SPEECH | `apa sih dia ngomong apa sih` |
| 25.0 | 27.0 | SPEECH | `gw denger nya geli yak` |
| 27.0 | 28.5 | LAUGH | `wkwkwkwkwkwkwkwk` |
| 28.5 | 30.0 | SPEECH | `anjing anjing` |

## Scored reference (SPEECH rows concatenated, for WER/CER)

```
itu cok si alpi cok
tau, yang ngasih efek, gimana sih, anjing?
bukan gua, bukan gua
Really~
Najis banget
Really~
apa sih dia ngomong apa sih
gw denger nya geli yak
anjing anjing
```

## Qualitative checklist (apply to every hypothesis run)

- [ ] `anjing`, `cok`, `Najis` spelled correctly, not softened or dropped
- [ ] no invented English sentences in place of Indonesian speech
- [ ] no hallucinated repeats/loops during the `SFX`/`LAUGH`/music-only spans
- [ ] punctuation sane (no run-on walls of text, no excess exclamation spam)
- [ ] `Really~` imitation lines are not mistaken for full Indonesian sentences
