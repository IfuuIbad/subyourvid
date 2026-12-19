# Reference transcript — alpi-loud-bgm (synthesized, card t_68510c3f phase 3)

Source: `C:\Users\paimon\Videos\eval-fixtures\alpi-loud-bgm.wav` (30s, 16kHz mono).

Same speech, same speaker, same ground truth as the `alpi-clip` fixture (see
`alpi-clip-reference.md` for the full annotated caption table) — this
fixture only changes the acoustic conditions: a synthetic music/crowd-noise
bed is mixed under the speech, louder than the speech itself, to stress-test
scenario (a) "loud BGM under speech".

Regenerate from the original clip (no copyrighted audio used — the bed is a
synthesized pink-noise + bass-tone mix):

```
ffmpeg -y -i "C:\Users\paimon\Videos\alpi clip landscape.mp4" `
  -f lavfi -i "anoisesrc=color=pink:amplitude=0.6:duration=30" `
  -f lavfi -i "sine=frequency=100:duration=30" `
  -filter_complex "[1:a]volume=0.5[noise];[2:a]volume=0.6[bass];[noise][bass]amix=inputs=2:duration=first[bed];[0:a]aformat=sample_rates=16000:channel_layouts=mono,volume=1.0[spe];[spe][bed]amix=inputs=2:duration=first:weights=1 1.8[mix]" `
  -map "[mix]" -ar 16000 -ac 1 -c:a pcm_s16le "C:\Users\paimon\Videos\eval-fixtures\alpi-loud-bgm.wav"
```

The `amix` weights (speech=1, bed=1.8) make the noise bed dominant over the
speech, matching the "loud BGM" intent rather than a mild background hum.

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
- [ ] no hallucinated repeats/loops caused by the noise bed during speech gaps
- [ ] punctuation sane (no run-on walls of text, no excess exclamation spam)
