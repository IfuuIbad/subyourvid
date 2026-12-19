# Reference transcript — alpi-distorted (synthesized, card t_68510c3f phase 3)

Source: `C:\Users\paimon\Videos\eval-fixtures\alpi-distorted.wav` (30s, 16kHz mono).

Same speech, same speaker, same ground truth as the `alpi-clip` fixture (see
`alpi-clip-reference.md` for the full annotated caption table) — this
fixture only changes the acoustic conditions: band-limited (muffled,
"mic-far") frequency response, a short room echo, then a gain boost driven
hard enough to clip, to stress-test scenario (d) "distorted/clipped/mic-far
audio".

Regenerate from the original clip:

```
ffmpeg -y -i "C:\Users\paimon\Videos\alpi clip landscape.mp4" `
  -af "highpass=f=300,lowpass=f=3000,aecho=0.8:0.88:60:0.4,volume=18dB" `
  -ar 16000 -ac 1 -c:a pcm_s16le "C:\Users\paimon\Videos\eval-fixtures\alpi-distorted.wav"
```

Verified clipping with `ffmpeg -af volumedetect`: `max_volume: 0.0 dB`
(hard ceiling) against `mean_volume: -7.3 dB`.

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
- [ ] no hallucinated repeats/loops caused by the clipping artifacts
- [ ] punctuation sane (no run-on walls of text, no excess exclamation spam)
