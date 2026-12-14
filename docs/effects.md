# Subtitle effects

Per-cue visual effects (`Effect` in `src/support/subtitle/style.rs`, mirrored by
`lib/style.ts`). Fade in/out and glow combine freely with everything; the
animated effects (shake, pop, wobble, karaoke, blink, word bounce, word glow)
allow **one per cue** — `ass.rs` renders the first and the style panel enforces
single selection. Richer combos come from preset color/outline pairing, not
stacked effects — see [Word-level presets](#word-level-presets).

For how a cue *appears and disappears*, see [Cue transitions](#cue-transitions)
below — effects describe the cue while it is on screen, transitions describe
its entrance and exit.

## Effect table

| Effect  | JSON                                | Params          | ASS tags (burn-in)                                                    | Preview (`lib/effects.ts`)                       |
|---------|-------------------------------------|-----------------|-----------------------------------------------------------------------|--------------------------------------------------|
| Fade in | `{"type":"fadeIn","ms":200}`        | `ms`            | `\fad(ms,0)`                                                          | linear alpha ramp over the first `ms`            |
| Fade out| `{"type":"fadeOut","ms":200}`       | `ms`            | `\fad(0,ms)`                                                          | linear alpha ramp over the last `ms`             |
| Glow    | `{"type":"glow","strength":1.5}`    | `strength` 0–10 | `\blur<strength>`                                                     | shadowBlur ≈ `strength * 10 * scale`             |
| Shake   | `{"type":"shake","intensity":1}`    | `intensity` 0.5–2 | chained `\pos` Dialogue segments, one per 3-frame half-cycle, offset ±(2·intensity)px (clamped ±4px), diagonal | step offsets, same amplitude and half-cycle      |
| Pop     | `{"type":"pop"}`                    | —               | `\t(0,<2f>,\fscx118\fscy118)\t(<2f>,<5f>,\fscx100\fscy100)`           | scale 1 → 1.18 → 1                               |
| Wobble  | `{"type":"wobble"}`                 | —               | `\frz0` + chained `\t` ramps to `±\frz4` every 5 frames               | rotation ramps between ±4°                       |
| Karaoke | `{"type":"karaoke"}`                | —               | `{\kf<n>}` before each word, char-weighted durations                  | word fill sweep, un-sung words at half alpha      |
| Blink   | `{"type":"blink"}`                  | —               | `\alpha&H00&` + `\t(t,t,\alpha&HFF&)` jumps every 15 frames           | alpha 0/1 steps, visible first                    |
| Word bounce | `{"type":"wordBounce"}`         | —               | per-word `{\fscx60\fscy60\t(...)\t(...)}word`, char-weighted boundaries (ms) | scale 60% → 108% → 100% per word |
| Word glow   | `{"type":"wordGlow"}`           | —               | per-word `{\blur0\t(...)\t(...)}word`, char-weighted boundaries (ms)  | blur 0 → 3 → 0 per word                          |

Word bounce and word glow reuse the same char-weighted boundary math as
karaoke (`karaoke_boundaries`/`karaokeBoundaries`), just in milliseconds
instead of centiseconds, and each word's own override block only affects that
word's glyphs (proven by karaoke's `\kf` and typewriter's per-word `\alpha` —
see the libass quirks section). This keeps both effects to **one Dialogue
event per cue**, the cheap option noted below, instead of one event per word.

A per-word **position** bounce (the word itself moving, not just scaling)
would need one chained Dialogue event per word instead — `\pos` cannot vary
inline within a single line, so each word would need its own event, the same
workaround shake uses per time-segment, generalized to per-word. That
multiplies event count by word count per cue; word bounce ships as the
scale-only variant instead because it already sells the effect within the
cheap, one-event-per-cue budget (see the render benchmark note below).

### Word-level presets

Three builtin presets in `builtin_presets()` demo one word-level primitive
each, matching the showcase mockup (`docs/qa/design/effects-showcase.html`,
local-only, not committed): **MrBeast** (word bounce, bold white-on-black),
**Karaoke Pop** (the existing karaoke fill, paired with a quick fade-in),
**Neon Glow** (word glow, blue). The showcase's CSS mockup layers bounce *and*
color-highlight together for a few of these; the real engine keeps the
one-motion-per-cue rule, so each preset ships with the single primitive that
best sells its look rather than stacking two.

### AE-style static transform

`TextStyle`/`CueStyle` carry a static per-cue `scale`/`rotation`/`opacity`
(1.0/0°/1.0 by default — old documents deserialize unchanged). They render as:

- `scale` → a baseline `\fscx`/`\fscy` percentage. Any animated scale effect
  (pop, zoom-pop, word bounce) multiplies its own peak/rest values by `scale`
  instead of assuming 100%, so the resting state after the animation matches.
- `rotation` → a baseline `\frz` degrees. Wobble oscillates around it instead
  of around 0.
- `opacity` → composes with fade/shake alpha multiplicatively (capping the
  visible plateau below full opacity instead of fading to it), or a static
  `\alpha` tag when nothing else drives alpha. Blink drives `\alpha` on its
  own and ignores the static opacity (both would fight over the same tag).

See `scale_pct`/`opacity_alpha_tags` in `ass.rs` for the exact composition.

### Render benchmark

`ass::render` runs once per export — it writes the whole `.ass` file before
ffmpeg/libass burn it in frame-by-frame (see `export_video.rs`) — so its cost
is text generation, not video encoding. A relative "10% slower" comparison is
misleading at this scale: the plain-text baseline is already near the timer's
noise floor, so a few extra override tags per word reads as "hundreds of
percent slower" while being irrelevant next to a multi-second ffmpeg encode.
The guard test (`render_budget_guard_word_effects_stay_under_one_frame` in
`ass.rs`, `#[ignore]`d — run with `cargo test --release -- --ignored
render_budget_guard --nocapture`) asserts an absolute ceiling instead: a
100-cue document with word bounce *and* a scale/rotation/opacity transform on
every cue renders in under one frame (16ms at 60fps). Measured locally
(release build): ~0.9ms — about 17x headroom under that ceiling.

## Timing rules (NTSC-safe)

All internal effect timing is whole-frame counts at the document fps
(`frame_ms` in `src/support/subtitle/ass.rs`, `frameMs` in `lib/effects.ts`).
Shared constants — keep both sides in sync:

| Constant | Frames | ≈ ms at 29.97 |
|----------|--------|----------------|
| shake half-cycle | 3 | 100 (≈10 half-cycles/sec) |
| pop rise / total | 2 / 5 | 67 / 167 |
| wobble half-cycle | 5 | 167 |
| blink half-period | 15 | 500 |

Golden tests assert every emitted `\t` span round-trips to a whole frame at
30000/1001 (no sub-frame durations at NTSC rates).

## libass quirks (verified against ffmpeg 8 / libass 0.17.5)

- `\t(\pos)` is **ignored** by libass. Shake therefore emits chained `\pos`
  Dialogue segments (one per 3-frame half-cycle, same style) instead of
  transform tags. Fade in/out is re-timed per segment as a linear `\t(\alpha)`
  ramp — piecewise-linear equals the `\fad` curve exactly; `\fad` itself would
  restart on every segment.
- `\t(t,t,...)` with equal bounds is an instant jump — used by blink.
- `\fscx`/`\fscy`, `\frz`, `\alpha`, `\kf` transform/animate normally.

## Karaoke colours

`style_line` sets `SecondaryColour` to the primary colour at half alpha.
Un-sung words render in `SecondaryColour`; the `\kf` sweep fills
`PrimaryColour` left→right over each word's duration. Word durations are
char-weighted centiseconds (floor of cumulative weights; the last word takes
the remainder so they sum to the cue length). The canvas preview mirrors both
the colour rule and the duration math.

## Cue transitions

Per-cue entrance/exit animations (`Transition` in `src/support/subtitle/style.rs`,
mirrored by `lib/transitions.ts`): `inTransition` / `outTransition`, each a
`{"kind": ..., "durationFrames": N}` pair. The fields live on both `TextStyle`
(base, always present) and `CueStyle` (optional override). **Defaults are
`kind: "none"` with `durationFrames: 5`** — documents saved before transitions
existed deserialize to `none` and render byte-identical to before.

| Kind | JSON `kind` | ASS tags (burn-in) | Preview (`lib/transitions.ts`) |
|------|-------------|--------------------|--------------------------------|
| None | `none` | — | — |
| Fade | `fade` | `\fad(<frames→ms>,…)` — reuses the fade machinery | linear alpha ramp, same as `fadeIn`/`fadeOut` |
| Slide up | `slideUp` | chained `\pos` segments: +40px → anchor (ease-out in), anchor → −40px (ease-in out) | same curve, 1080-ref px |
| Slide down | `slideDown` | mirror of slide up (−40px in, +40px out) | same curve |
| Wipe left | `wipeLeft` | per-frame `\clip(x1,0,x2,H)` rect sweep across the play width | canvas clip with the same fractions |
| Zoom pop | `zoomPop` | `\fscx130\fscy130` + `\t` ramp to 100 (in) / back to 130 (out), fade via `\fad` | scale multiplier 1.3 → 1 |
| Typewriter | `typewriter` | per-word reveal/hide via syllable `\alpha&HFF&`, one word per `ceil(i·D/n)` frames | per-word skip, hidden words keep layout space |

Timing rules (NTSC-safe, shared with the effects contract above):

- All windows are whole-frame counts at the document fps; `\pos` / `\clip` /
  word flips are evaluated at the **frame's start** (stepped per frame), and
  every `\t` span lands on frame edges. Entrance completes at frame `D`, exit
  at the cue end — the same semantics as `\fad`.
- Easing: entrances decelerate in (`easeOut(p) = p·(2−p)`), exits accelerate
  away (`easeIn(p) = p²`). Slide offset magnitude is 40px on the 1080-height
  reference, scaled like sizes/margins.
- The wipe sweep covers the **full play width** (ASS has no text metrics to
  clip to a text box); the clip rect is omitted when fully open.

Composition and fallbacks (all mirrored in `lib/transitions.ts`):

- Slide/wipe/typewriter cues render as frame-aligned segments (the chained
  `\pos` pattern from shake, since libass ignores `\t(\pos)`). Shake composes:
  its jitter adds onto the slide offset per segment. Zoom-pop scales ride the
  same segments as piecewise `\t(\fscx\fscy)` ramps.
- In segmented cues, pop/wobble/blink/karaoke effects are dropped (same rule
  as shake today); in single-event cues, **zoom-pop owns the scale tags**, so
  a Pop effect is dropped when a zoom transition is set.
- Typewriter falls back to **fade** when the cue has no words or the karaoke
  effect (both drive word timing — they would fight). While a typewriter is
  active, fade opacity is carried by the per-word `\alpha` (stepped per frame)
  instead of `\t(\alpha)` ramps.
- Two animated windows never overlap on a short cue: the exit trims to
  `cueFrames − inFrames`.

Golden tests assert every emitted span frame-exact at both 30 and 30000/1001
(`ass.rs` tests, `lib/transitions.test.ts` parity, `fade_and_wipe_transitions_burn_in_progressively`
real ffmpeg burn-in).
