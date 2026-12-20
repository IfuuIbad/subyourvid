# Reference transcript — Friends_playing_horror_game (slot (b): multi-talker overlap/rage)

Source: `C:\Users\paimon\Videos\video test\Friends_playing_horror_game_3dd90e87.mp4`

Generated from the exact prompt in `scripts/eval-whisper-id/flow-prompts.md` ((b)
multi-talker overlap / gaming rage). Flow trimmed the delivered clip to 15.04s
(prompt asked for ~30s) — honest deviation, not a transcription artifact.
Reference was built by reading the clip's burned-in Indonesian captions off
2fps-extracted frames (same method as `alpi-clip-reference.md`, no audio-listen
capability), not by guessing from the prompt. The captioned dialogue matches
the prompt's naskah verbatim (word-for-word, only sentence-splitting/punctuation
differs, which the WER/CER scorer normalizes away), so the naskah text is used
directly as the scored reference.

Caption-rendering quirks observed (cosmetic, not speech content, not scored):
speaker labels inconsistently cased/cut off (`Character a`, `Character Br`,
`Character A`, and one cue missing its `B:` label entirely), and one cue at
~4.5-5.5s re-displays Speaker B's already-said line (`TUH DIA, TUH DIA,
TEMBAK!`) a second time as a stale/duplicate caption rather than new speech —
excluded from the reference below since it is not new dialogue.

Caption kind legend (see `alpi-clip-reference.md` for the full legend):
`SPEECH` scored; `UI`/`SFX` not scored; `SILENCE` = no caption, no dialogue
(watch for hallucination here).

| start | end | kind | text |
|---|---|---|---|
| 0.0 | 1.5 | SILENCE | *(reaction shots, no dialogue yet)* |
| 1.5 | 3.0 | SPEECH | Speaker A: `ANJING! DIA DI BELAKANG GUE!` |
| 1.5 | 3.0 | SPEECH | Speaker B: `GUE UDAH BILANG JANGAN KE SANA, BODOH!` |
| 3.0 | 4.5 | SPEECH | Speaker A: `COK, LARI! LARI!` |
| 3.0 | 4.5 | SPEECH | Speaker B: `TUH DIA, TUH DIA, TEMBAK!` |
| 4.5 | 5.5 | SPEECH | Speaker A: `MATI GUE, MATI GUE — NAJIS BANGET INI GAME!` |
| 5.5 | 7.0 | UI | `Game Over` (overlay, fades in) |
| 7.0 | 15.04 | SILENCE | both friends react silently (head in hands, sighing); no further dialogue |

## Scored reference (SPEECH rows concatenated, for WER/CER)

```
ANJING! DIA DI BELAKANG GUE!
GUE UDAH BILANG JANGAN KE SANA, BODOH!
COK, LARI! LARI!
TUH DIA, TUH DIA, TEMBAK!
MATI GUE, MATI GUE — NAJIS BANGET INI GAME!
```

## Qualitative checklist (apply to every hypothesis run)

- [ ] overlapping dual-speaker speech is not collapsed/hallucinated into a
      single calm sentence
- [ ] `anjing`, `cok`, `najis`, `bodoh` spelled correctly, not censored
- [ ] no invented dialogue during the silent reaction tail (7.0-15.0s)
- [ ] `Game Over` (on-screen UI only) is not transcribed as spoken dialogue
