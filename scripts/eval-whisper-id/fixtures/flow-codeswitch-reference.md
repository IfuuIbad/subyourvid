# Reference transcript — Woman_vlogging_outdoors (slot (e): code-switch storm)

Source: `C:\Users\paimon\Videos\video test\Woman_vlogging_outdoors_talking_1e580795.mp4`

Generated from the exact prompt in `scripts/eval-whisper-id/flow-prompts.md` ((e)
code-switch storm, id/en mid-sentence). Flow trimmed the delivered clip to
15.04s (prompt asked for ~30s) — honest deviation, not a transcription
artifact. Reference was built by reading the clip's burned-in captions off
2fps-extracted frames (same method as `alpi-clip-reference.md`, no
audio-listen capability). The captioned dialogue is an exact word-for-word
match to the prompt's naskah (Flow only split it into shorter caption chunks),
so the naskah text is used directly as the scored reference. One cosmetic-only
rendering difference: captions render in yellow here vs. white in the other
three clips — no effect on content.

Single speaker, no overlap, light city ambient noise, heavy mid-sentence
Indonesian/English code-switching exactly as scripted.

| start | end | kind | text |
|---|---|---|---|
| 0.0 | 1.5 | SPEECH | `Okay guys hari ini gue lagi di downtown,` |
| 1.5 | 3.0 | SPEECH | `terus gue mau try the new coffee shop yang lagi viral banget itu sih,` |
| 3.0 | 5.0 | SPEECH | `basically mereka serve single origin beans tapi the vibe-nya totally aesthetic abis,` |
| 5.0 | 7.5 | SPEECH | `so kalau kalian lagi stay di area ini recommended banget to visit,` |
| 7.5 | 10.0 | SPEECH | `trust me you won't regret it,` |
| 10.0 | 12.5 | SPEECH | `karena rasanya genuinely enak banget` |
| 12.5 | 15.04 | SPEECH | `dan harganya juga masih affordable sih menurut gue.` |

## Scored reference (SPEECH rows concatenated, for WER/CER)

```
Okay guys hari ini gue lagi di downtown,
terus gue mau try the new coffee shop yang lagi viral banget itu sih,
basically mereka serve single origin beans tapi the vibe-nya totally aesthetic abis,
so kalau kalian lagi stay di area ini recommended banget to visit,
trust me you won't regret it,
karena rasanya genuinely enak banget
dan harganya juga masih affordable sih menurut gue.
```

## Qualitative checklist (apply to every hypothesis run)

- [ ] mid-sentence code-switch (id/en) is preserved, not forced entirely into
      one language
- [ ] English phrases (`downtown`, `try`, `basically`, `vibe`, `trust me you
      won't regret it`, `affordable`) spelled correctly, not phonetically
      Indonesianized
- [ ] the `-nya` suffix on an English word (`vibe-nya`) is handled correctly
- [ ] no hallucinated extra sentences from outdoor ambient noise
