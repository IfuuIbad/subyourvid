# SubYourVid — Design System v1.0

> **Sumber kebenaran design.** Semua kerja UI WAJIB ikut dokumen ini.
> Diubah bersamaan dengan perubahan design (aturan di CONTRIBUTING.md).
> Hasil generasi Claude Design (claude.ai artifact) + kurasi manager, 2026-12.

## Cara pakai untuk worker

1. **Token = satu-satunya sumber warna/spacing/type.** Prefix `--sy-`. Jangan pernah
   pakai hex/angka nyasar di komponen — selalu `var(--sy-...)`.
2. **Tema:** gelap = default (`:root` / `.sy-dark`), terang = class `.sy-light`
   pada container. Kedua tema wajib WCAG AA (4.5:1) — komentar di token sudah
   memuat rasio yang terverifikasi, pertahankan.
3. **Referensi visual — `docs/design/artifact/` sekarang sumber kanonis (checked into repo):**
   - `docs/design/artifact/tokens.html` — halaman token lengkap (buka di browser)
   - `docs/design/artifact/SubYourVid Design System.html` — master lengkap (Components/Dashboard/Export/Editor × dark+light)
   - `scripts/fidelity-capture.mjs` dan `scripts/fidelity-round.mjs` diff screenshot app vs file-file ini langsung dari direktori ini.
   - `docs/qa/design/artifact/` (lama, di luar `docs/`) masih ada tapi jangan dipakai lagi — pakai `docs/design/artifact/`.
4. **Font:** Inter (UI) + JetBrains Mono (timecode/`.tc`) — via Google Fonts,
   jangan ganti tanpa alasan design.
5. **Motion:** durasi token `--sy-dur-*`, easing `--sy-ease`, transform/opacity saja.
6. **Speaker palette** `--sy-spk-1..8` = dot/chip/ring avatar **saja, jangan untuk teks**.
7. **Ubah design?** Edit token di sini dulu → baru komponen → update bagian ini.

---

## Tokens (CSS canonical)

```css
/* ==========================================================\n   SubYourVid — Design Tokens v1.0\n   Dark is the default theme (:root). Add .sy-light on any\n   container (or
) to switch. Prefix: --sy-\n   ========================================================== */\n\n:root,\n.sy-dark {\n  color-scheme: dark;\n  /* surfaces — layered, lightest = closest to the user */\n  --sy-bg: #0E0F11;            /* app canvas / window */\n  --sy-surface-1: #15171A;     /* panels: cue list, properties, timeline */\n  --sy-surface-2: #1C1F23;     /* inputs, cards, track headers */\n  --sy-surface-3: #24282D;     /* hover, popovers, menus */\n  --sy-surface-4: #2C3137;     /* pressed / selected-neutral */\n  /* borders — 1px, borders-first elevation */\n  --sy-border-subtle: #202328; /* panel dividers */\n  --sy-border: #2E3338;        /* inputs, cards */\n  --sy-border-strong: #40464E; /* hover borders, separators in menus */\n  /* text */\n  --sy-text: #ECEEF0;\n  --sy-text-secondary: #A9AFB7;\n  --sy-text-muted: #8A919A;    /* AA on bg … surface-3 only */\n  --sy-text-disabled: #5A6068;\n  /* accent — the ONE accent */\n  --sy-accent: #2F6FEB;        /* solid fills, white fg 4.6:1 */\n  --sy-accent-hover: #2860D6;\n  --sy-accent-pressed: #2254C0;\n  --sy-accent-fg: #FFFFFF;\n  --sy-accent-text: #6EA8FF;   /* accent text/icons, playhead */\n  --sy-accent-subtle: rgba(47, 111, 235, 0.18); /* selection bg */\n  --sy-accent-border: rgba(110, 168, 255, 0.55);\n  --sy-focus: #6EA8FF;\n  /* status */\n  --sy-success: #4CC38A;\n  --sy-success-subtle: rgba(76, 195, 138, 0.14);\n  --sy-warning: #F2B33D;\n  --sy-warning-subtle: rgba(242, 179, 61, 0.14);\n  --sy-danger: #FF6B6B;        /* danger text/icons */\n  --sy-danger-solid: #D93636;  /* danger button fill, white fg 4.7:1 */\n  --sy-danger-hover: #C22B2B;\n  --sy-danger-subtle: rgba(255, 107, 107, 0.14);\n  /* overlays & elevation (shadows minimal) */\n  --sy-scrim: rgba(5, 6, 8, 0.64);\n  --sy-shadow-1: 0 4px 12px rgba(0, 0, 0, 0.32);\n  --sy-shadow-2: 0 16px 48px rgba(0, 0, 0, 0.50);\n  /* editor-specific */\n  --sy-video: #000000;\n  --sy-waveform: #3B4A5C;\n  --sy-waveform-active: #6EA8FF;\n  --sy-ruler-tick: #4A5058;\n  --sy-cue: #24282D;\n  --sy-cue-border: #3A4047;\n}\n\n.sy-light {\n  color-scheme: light;\n  --sy-bg: #F3F4F6;\n  --sy-surface-1: #FFFFFF;\n  --sy-surface-2: #FAFAFB;\n  --sy-surface-3: #F0F1F3;\n  --sy-surface-4: #E5E7EA;\n  --sy-border-subtle: #ECEEF0;\n  --sy-border: #DCDFE3;\n  --sy-border-strong: #C4C9CF;\n  --sy-text: #111316;\n  --sy-text-secondary: #4A5059;\n  --sy-text-muted: #646B75;    /* AA on bg … surface-3 only */\n  --sy-text-disabled: #A3A9B1;\n  --sy-accent: #2F6FEB;\n  --sy-accent-hover: #2860D6;\n  --sy-accent-pressed: #2254C0;\n  --sy-accent-fg: #FFFFFF;\n  --sy-accent-text: #1F5FD6;\n  --sy-accent-subtle: rgba(47, 111, 235, 0.10);\n  --sy-accent-border: rgba(47, 111, 235, 0.45);\n  --sy-focus: #2F6FEB;\n  --sy-success: #1A7F4B;\n  --sy-success-subtle: rgba(26, 127, 75, 0.10);\n  --sy-warning: #9A6100;\n  --sy-warning-subtle: rgba(242, 179, 61, 0.18);\n  --sy-danger: #C62828;\n  --sy-danger-solid: #D93636;\n  --sy-danger-hover: #C22B2B;\n  --sy-danger-subtle: rgba(217, 54, 54, 0.08);\n  --sy-scrim: rgba(17, 19, 22, 0.36);\n  --sy-shadow-1: 0 4px 12px rgba(16, 24, 40, 0.08);\n  --sy-shadow-2: 0 16px 48px rgba(16, 24, 40, 0.16);\n  --sy-video: #000000;\n  --sy-waveform: #B4C2D3;\n  --sy-waveform-active: #2F6FEB;\n  --sy-ruler-tick: #B8BEC6;\n  --sy-cue: #FFFFFF;\n  --sy-cue-border: #C4C9CF;\n}\n\n:root {\n  /* type */\n  --sy-font-ui: "Inter", system-ui, "Segoe UI", sans-serif;\n  --sy-font-mono: "JetBrains Mono", ui-monospace, Consolas, monospace;\n  --sy-text-2xs: 11px;  --sy-leading-2xs: 14px;  /* mono ruler & kbd only */\n  --sy-text-xs: 12px;   --sy-leading-xs: 16px;   /* meta, field labels */\n  --sy-text-sm: 13px;   --sy-leading-sm: 18px;   /* default panel text */\n  --sy-text-base: 14px; --sy-leading-base: 20px; /* dialog body, cue text */\n  --sy-text-md: 16px;   --sy-leading-md: 22px;   /* dialog titles */\n  --sy-text-lg: 20px;   --sy-leading-lg: 26px;   /* section headings */\n  --sy-text-xl: 24px;   --sy-leading-xl: 30px;   /* page headings */\n  --sy-weight-regular: 400; --sy-weight-medium: 500; --sy-weight-semibold: 600;\n  /* spacing — 4px base */\n  --sy-space-0-5: 2px; --sy-space-1: 4px; --sy-space-1-5: 6px; --sy-space-2: 8px;\n  --sy-space-3: 12px; --sy-space-4: 16px; --sy-space-5: 20px; --sy-space-6: 24px;\n  --sy-space-8: 32px; --sy-space-10: 40px; --sy-space-12: 48px;\n  /* control heights */\n  --sy-control-xs: 24px; --sy-control-sm: 28px; --sy-control-md: 32px; --sy-control-lg: 36px;\n  /* radius */\n  --sy-radius-xs: 4px; --sy-radius-sm: 6px; --sy-radius-md: 10px; --sy-radius-full: 9999px;\n  /* motion — transform & opacity only */\n  --sy-dur-fast: 120ms;  /* hover, press, toggle, exit */\n  --sy-dur-base: 160ms;  /* menus, tooltips, tabs */\n  --sy-dur-slow: 200ms;  /* dialogs, toasts, panels */\n  --sy-ease: cubic-bezier(0.2, 0, 0, 1);\n  /* speaker palette — dot/chip/avatar ring, never text */\n  --sy-spk-1: #F2725A; --sy-spk-2: #E8A33D; --sy-spk-3: #8BC34A; --sy-spk-4: #2BB3A6;\n  --sy-spk-5: #4FA8E8; --sy-spk-6: #9B7BF0; --sy-spk-7: #E66BA8; --sy-spk-8: #8E99A6;\n}\n\n.sy {\n  font-family: var(--sy-font-ui);\n  font-size: var(--sy-text-sm);\n  line-height: var(--sy-leading-sm);\n  color: var(--sy-text);\n  background: var(--sy-bg);\n  -webkit-font-smoothing: antialiased;\n  font-feature-settings: "cv11", "ss01", "tnum";\n}\n.sy .tc { font-family: var(--sy-font-mono); font-variant-numeric: tabular-nums; }\n.sy :focus-visible { outline: 2px solid var(--sy-focus); outline-offset: 2px; }\n.sy button, .sy input, .sy select, .sy textarea { font: inherit; color: inherit; }\n\n@media (prefers-reduced-motion: reduce) {\n  .sy * { transition-duration: 0ms !important; animation-duration: 0ms !important; }\n}\n
\n
\n
\n
\n
\n
\n```
```
## Page styles & component reference (dari artifact)

```css
body{margin:0}\na{color:#6EA8FF}a:hover{color:#9DC2FF}\n.t{width:100%;border-collapse:separate;border-spacing:0;overflow:clip;border:1px solid var(--sy-border);border-radius:10px;background:var(--sy-surface-1)}\n.t th,.t td{border-bottom:1px solid var(--sy-border-subtle);padding:9px 12px;text-align:left;vertical-align:middle}\n.t thead th{background:var(--sy-surface-2);font-size:12px;line-height:16px;font-weight:500;color:var(--sy-text-secondary)}\n.t tbody tr:last-child th,.t tbody tr:last-child td{border-bottom:0}\n
\n
\n
\n
\n\n
\n
\n
\n
\n

\n
\n
SubYourVid
\n
Design System v1.0
\n
\n
Token reference
\n
Local AI subtitle editor · React + Tailwind · dark-first, light theme parity · every text pair checked to WCAG 2.2 AA (4.5:1) in both themes. Tokens are CSS custom properties prefixed
--sy-
; theme switches by class (
.sy-dark
 /
.sy-light
) on the root.
\n
\n
\n
Inter · JetBrains Mono
\n
4px grid
\n
1 accent · Azure #2F6FEB
\n
\n
\n\n
\n
\n
Information first
\n
The video, cues and timecodes are the interface. Chrome stays neutral and recedes.
\n
\n
\n
Borders before shadows
\n
Depth = one surface step + a 1px border. Shadows only on floating layers.
\n
\n
\n
One accent
\n
Azure marks selection, focus, playhead and the one primary action per view.
\n
\n
\n
Bilingual by default
\n
Indonesian strings run ~20–30% longer than English. No fixed-width labels; truncate with tooltip.
\n
\n
\n\n
\n
\n
01
\n
Color · primitives
\n
\n
\n
Graphite — neutral scale (both themes draw from it)
\n
\n

50 · F3F4F6

\n

100 · E5E7EA

\n

200 · C4C9CF

\n

300 · A3A9B1

\n

400 · 8A919A

\n

500 · 646B75

\n

600 · 4A5059

\n

700 · 2E3338

\n

800 · 24282D

\n

850 · 1C1F23

\n

900 · 15171A

\n

950 · 0E0F11

\n
\n
\n
\n
Azure — the single accent
\n
\n

50 · EAF1FE

\n

100 · C9DBFD

\n

200 · 9DC2FF

\n

300 · 6EA8FF

\n

400 · 4D8CF5

\n

500 · 2F6FEB ★

\n

600 · 2860D6

\n

700 · 2254C0

\n

800 · 1A4396

\n

900 · 11295C

\n
\n
\n
\n
\n
Status (text / icon values · subtle fills at 10–18%)
\n
\n

success · 4CC38A

\n

success·L · 1A7F4B

\n

warning · F2B33D

\n

warning·L · 9A6100

\n

danger · FF6B6B

\n

danger-solid · D93636

\n
\n
\n
\n
Speaker palette
— dots, chip borders, avatar rings, cue stripes. Never text color.

\n
\n

spk-1

\n

spk-2

\n

spk-3

\n

spk-4

\n

spk-5

\n

spk-6

\n

spk-7

\n

spk-8

\n
\n
\n
\n
\n\n
\n
\n
02
\n
Color · semantic tokens
\n
Contrast measured on surface-1 (the panel color), dark / light
\n
\n
\n
\n
\n
\n
Token
\n
Role
\n
Dark
\n
Light
\n
Contrast D / L
\n
\n
\n
\n

--sy-bg

App canvas, window, dashboard bg

#0E0F11

#F3F4F6

—

\n

--sy-surface-1

Panels: cue list, properties, timeline

#15171A

#FFFFFF

—

\n

--sy-surface-2

Inputs, cards, track headers, menus, tooltips, toasts

#1C1F23

#FAFAFB

—

\n

--sy-surface-3

Hover rows & menu items, secondary buttons, cue blocks

#24282D

#F0F1F3

—

\n

--sy-surface-4

Pressed, neutral-selected (segmented)

#2C3137

#E5E7EA

—

\n

--sy-border-subtle

Panel dividers, table rows

#202328

#ECEEF0

decorative

\n

--sy-border

Inputs, cards, dialogs

#2E3338

#DCDFE3

decorative

\n

--sy-border-strong

Hover borders, toggle track off, checkbox

#40464E

#C4C9CF

—

\n

--sy-text

Primary text, cue text, values

#ECEEF0

#111316

15.2 / 18.6

\n

--sy-text-secondary

Labels, secondary copy, icons

#A9AFB7

#4A5059

8.1 / 8.1

\n

--sy-text-muted

Meta, placeholders, units. Not on surface-4.

#8A919A

#646B75

5.6 / 5.4

\n

--sy-text-disabled

Disabled labels (exempt from AA)

#5A6068

#A3A9B1

exempt

\n

--sy-accent

Primary button, toggle on, slider fill

#2F6FEB

#2F6FEB

#FFF on it 4.6

\n

--sy-accent-hover / -pressed

Darken on hover/press (keeps white AA)

#2860D6 · #2254C0

same

5.6 · 6.8

\n

--sy-accent-text

Links, active icons, playhead, active tab

#6EA8FF

#1F5FD6

7.4 / 5.7

\n

--sy-accent-subtle

Selected cue row / clip fill (text stays --sy-text)

accent 18%

accent 10%

text ≥ 12

\n

--sy-focus

2px focus ring, 2px offset (non-text 3:1)

#6EA8FF

#2F6FEB

7.4 / 4.6

\n

--sy-success

Done, exported, GPU ready

#4CC38A

#1A7F4B

8.1 / 5.0

\n

--sy-warning

Overlapping cues, CPU fallback

#F2B33D

#9A6100

9.7 / 5.1

\n

--sy-danger

Errors, destructive menu items

#FF6B6B

#C62828

6.5 / 5.6

\n

--sy-danger-solid

Danger button fill (hover #C22B2B)

#D93636

#D93636

#FFF on it 4.7

\n

--sy-waveform

Audio waveform (played part = accent-text)

#3B4A5C

#B4C2D3

decorative

\n

--sy-scrim

Behind dialogs

#050608 64%

#111316 36%

—

\n
\n
\n
\n
\n\n
\n
\n
03
\n
Typography
\n
Inter (UI) with cv11 + ss01 + tnum · JetBrains Mono for every timecode, frame and numeric readout
\n
\n
\n
\n
\n
\n
Token
\n
Size / line
\n
Weight
\n
Use
\n
Sample
\n
\n
\n
\n

text-xl

24 / 30

600 · −1%

Page heading (max size in app)

Proyek saya

\n

text-lg

20 / 26

600 · −1%

Section heading, empty-state title

Pembicara

\n

text-md

16 / 22

600

Dialog title, card title on dashboard

Ekspor video

\n

text-base

14 / 20

400 · 500

Dialog body, cue text while editing

Selamat datang kembali di episode kali ini.

\n

text-sm ★

13 / 18

400 · 500

Default: panels, buttons, menus, cue rows

Gaya · Efek · Transform

\n

text-xs

12 / 16

500

Field labels, meta, badges, tooltips

Diedit 2 jam lalu · 48 cue

\n

mono-sm

12 / 16

400 · tnum

Timecodes in cue list & numeric fields

00:00:12,480 → 00:00:15,120

\n

mono-md

14 / 20

500 · tnum

Transport current time

00:00:12,480

\n

mono-2xs

11 / 14

500

Ruler ticks, kbd hints only — never body

00:10 · 00:15 · Ctrl+Shift+E

\n
\n
\n
\n
\n\n
\n
\n
\n
04
\n
Spacing · 4px base
\n
\n
\n

space-0.5

2

Icon ↔ text in badges

\n

space-1

4

Toolbar button gap, menu inset

\n

space-1.5

6

Label → input, icon → label in buttons

\n

space-2

8

Rows inside a panel group, cue row padding-y

\n

space-3 ★

12

Panel padding (default density)

\n

space-4

16

Between panel groups, card padding

\n

space-5

20

Dialog body padding (compact)

\n

space-6

24

Dialog padding, dashboard gutters

\n

space-8

32

Dashboard section gap

\n

space-12

48

Empty-state vertical padding

\n
\n
Tailwind's default spacing scale already is 4px-based (p-3 = 12px), so no override is needed; use only the steps above.
\n
\n
\n
\n
05
\n
Radius · controls · elevation
\n
\n
\n

radius-xs · 4

Cue blocks, badges, kbd, checkbox

\n

radius-sm · 6

Buttons, inputs, swatches, tooltip

\n

radius-md · 10

Cards, menus, dialogs, toasts

\n

radius-full

Avatars, toggles, speaker dots

\n
\n
\n

xs 24 · timeline bar

\n

sm 28 · panels ★

\n

md 32 · dialogs

\n

lg 36 · page CTA

\n
\n
\n

e0 · flat

surface + border. Panels, cards.

\n

e1 · float

+ shadow-1. Menus, tooltips, toasts.

\n

e2 · modal

+ shadow-2 + scrim. Dialogs.

\n
\n
\n
\n\n
\n
\n
06
\n
Motion
\n
transform + opacity only · ease cubic-bezier(0.2, 0, 0, 1) · exits are always 120ms
\n
\n
\n
\n
\n
\n
Pattern
\n
Duration
\n
Enter
\n
Exit / notes
\n
\n
\n
\n

Hover, press

fast · 120ms

Background color swap (state layer), press = scale(0.98) on buttons only

Instant reset on pointer-up

\n

Toggle, checkbox

fast · 120ms

Thumb translateX(0 → 12px); track color swap

Same curve both ways

\n

Menu, select, popover

base · 160ms

opacity 0 → 1, translateY(−4px → 0), origin at trigger

opacity only, 120ms

\n

Tooltip

fast · 120ms

500ms delay, then opacity; 0ms delay while moving between toolbar icons

opacity, 80ms

\n

Tab indicator

base · 160ms

translateX + scaleX of a 2px bar (never animate width)

—

\n

Dialog

slow · 200ms

Scrim opacity; panel opacity + scale(0.98 → 1) + translateY(4px → 0)

opacity, 120ms. Focus returns to trigger.

\n

Toast

slow · 200ms

translateY(8px → 0) + opacity, bottom-right stack

Auto-hide 4s (errors persist); opacity 120ms

\n

Never animate

0ms

Playhead, timeline scroll during playback, waveform, numeric values, drag of overlays/cues (1:1 with pointer)

prefers-reduced-motion → all 0ms

\n
\n
\n
\n
\n\n
\n
\n
07
\n
Code
\n
tokens.css — paste into src/styles · tailwind.config.js maps utilities onto the variables
\n
\n
\n
\n

tokens.css

CSS custom properties

\n
/* Dark = default. Add .sy-light to switch. */\n:root, .sy-dark {\n  color-scheme: dark;\n  --sy-bg: #0E0F11;\n  --sy-surface-1: #15171A;  --sy-surface-2: #1C1F23;\n  --sy-surface-3: #24282D;  --sy-surface-4: #2C3137;\n  --sy-border-subtle: #202328;\n  --sy-border: #2E3338;     --sy-border-strong: #40464E;\n  --sy-text: #ECEEF0;       --sy-text-secondary: #A9AFB7;\n  --sy-text-muted: #8A919A; --sy-text-disabled: #5A6068;\n  --sy-accent: #2F6FEB;     --sy-accent-hover: #2860D6;\n  --sy-accent-pressed: #2254C0; --sy-accent-fg: #FFFFFF;\n  --sy-accent-text: #6EA8FF;\n  --sy-accent-subtle: rgba(47, 111, 235, .18);\n  --sy-accent-border: rgba(110, 168, 255, .55);\n  --sy-focus: #6EA8FF;\n  --sy-success: #4CC38A; --sy-success-subtle: rgba(76, 195, 138, .14);\n  --sy-warning: #F2B33D; --sy-warning-subtle: rgba(242, 179, 61, .14);\n  --sy-danger: #FF6B6B;  --sy-danger-solid: #D93636;\n  --sy-danger-hover: #C22B2B;\n  --sy-danger-subtle: rgba(255, 107, 107, .14);\n  --sy-scrim: rgba(5, 6, 8, .64);\n  --sy-shadow-1: 0 4px 12px rgba(0, 0, 0, .32);\n  --sy-shadow-2: 0 16px 48px rgba(0, 0, 0, .50);\n  --sy-video: #000; --sy-waveform: #3B4A5C;\n  --sy-cue: #24282D; --sy-cue-border: #3A4047;\n}\n.sy-light {\n  color-scheme: light;\n  --sy-bg: #F3F4F6;\n  --sy-surface-1: #FFFFFF;  --sy-surface-2: #FAFAFB;\n  --sy-surface-3: #F0F1F3;  --sy-surface-4: #E5E7EA;\n  --sy-border-subtle: #ECEEF0;\n  --sy-border: #DCDFE3;     --sy-border-strong: #C4C9CF;\n  --sy-text: #111316;       --sy-text-secondary: #4A5059;\n  --sy-text-muted: #646B75; --sy-text-disabled: #A3A9B1;\n  --sy-accent-text: #1F5FD6; --sy-focus: #2F6FEB;\n  --sy-accent-subtle: rgba(47, 111, 235, .10);\n  --sy-accent-border: rgba(47, 111, 235, .45);\n  --sy-success: #1A7F4B; --sy-warning: #9A6100;\n  --sy-danger: #C62828;\n  --sy-success-subtle: rgba(26, 127, 75, .10);\n  --sy-warning-subtle: rgba(242, 179, 61, .18);\n  --sy-danger-subtle: rgba(217, 54, 54, .08);\n  --sy-scrim: rgba(17, 19, 22, .36);\n  --sy-shadow-1: 0 4px 12px rgba(16, 24, 40, .08);\n  --sy-shadow-2: 0 16px 48px rgba(16, 24, 40, .16);\n  --sy-waveform: #B4C2D3;\n  --sy-cue: #FFFFFF; --sy-cue-border: #C4C9CF;\n  /* accent, accent-hover/-pressed/-fg, danger-solid: same as dark */\n}\n:root {\n  --sy-font-ui: "Inter", system-ui, "Segoe UI", sans-serif;\n  --sy-font-mono: "JetBrains Mono", ui-monospace, Consolas, monospace;\n  --sy-radius-xs: 4px; --sy-radius-sm: 6px; --sy-radius-md: 10px;\n  --sy-control-xs: 24px; --sy-control-sm: 28px;\n  --sy-control-md: 32px; --sy-control-lg: 36px;\n  --sy-dur-fast: 120ms; --sy-dur-base: 160ms; --sy-dur-slow: 200ms;\n  --sy-ease: cubic-bezier(0.2, 0, 0, 1);\n  --sy-spk-1: #F2725A; --sy-spk-2: #E8A33D; --sy-spk-3: #8BC34A;\n  --sy-spk-4: #2BB3A6; --sy-spk-5: #4FA8E8; --sy-spk-6: #9B7BF0;\n  --sy-spk-7: #E66BA8; --sy-spk-8: #8E99A6;\n}\n@media (prefers-reduced-motion: reduce) {\n  * { transition-duration: 0ms !important; animation-duration: 0ms !important; }\n}
\n
\n
\n

tailwind.config.js

Tailwind v3

\n
const v = (n) => `var(--sy-${n})`;\n\nmodule.exports = {\n  content: ["./index.html", "./src/**/*.{ts,tsx}"],\n  theme: {\n    extend: {\n      colors: {\n        bg: v("bg"),\n        surface: {\n          1: v("surface-1"), 2: v("surface-2"),\n          3: v("surface-3"), 4: v("surface-4"),\n        },\n        line: {\n          subtle: v("border-subtle"),\n          DEFAULT: v("border"),\n          strong: v("border-strong"),\n        },\n        fg: {\n          DEFAULT: v("text"),\n          secondary: v("text-secondary"),\n          muted: v("text-muted"),\n          disabled: v("text-disabled"),\n        },\n        accent: {\n          DEFAULT: v("accent"), hover: v("accent-hover"),\n          pressed: v("accent-pressed"), fg: v("accent-fg"),\n          text: v("accent-text"), subtle: v("accent-subtle"),\n          border: v("accent-border"),\n        },\n        focus: v("focus"),\n        success: { DEFAULT: v("success"), subtle: v("success-subtle") },\n        warning: { DEFAULT: v("warning"), subtle: v("warning-subtle") },\n        danger: {\n          DEFAULT: v("danger"), solid: v("danger-solid"),\n          hover: v("danger-hover"), subtle: v("danger-subtle"),\n        },\n        spk: {\n          1: v("spk-1"), 2: v("spk-2"), 3: v("spk-3"), 4: v("spk-4"),\n          5: v("spk-5"), 6: v("spk-6"), 7: v("spk-7"), 8: v("spk-8"),\n        },\n      },\n      fontFamily: {\n        sans: ["Inter", "system-ui", "Segoe UI", "sans-serif"],\n        mono: ["JetBrains Mono", "ui-monospace", "Consolas", "monospace"],\n      },\n      fontSize: {\n        "2xs": ["11px", "14px"], xs: ["12px", "16px"],\n        sm: ["13px", "18px"], base: ["14px", "20px"],\n        md: ["16px", "22px"], lg: ["20px", "26px"],\n        xl: ["24px", "30px"],\n      },\n      borderRadius: { xs: "4px", sm: "6px", md: "10px" },\n      height: {\n        "ctl-xs": "24px", "ctl-sm": "28px",\n        "ctl-md": "32px", "ctl-lg": "36px",\n      },\n      boxShadow: { e1: v("shadow-1"), e2: v("shadow-2") },\n      transitionDuration: {\n        fast: "120ms", base: "160ms", slow: "200ms",\n      },\n      transitionTimingFunction: {\n        sy: "cubic-bezier(0.2, 0, 0, 1)",\n      },\n    },\n  },\n};\n\n// Theme switch: document.documentElement\n//   .classList.toggle("sy-light", isLight)\n// Note: hex-in-var colors don't support\n// opacity modifiers (bg-accent/50); use the\n// *-subtle tokens instead.
\n
\n
\n
\n\n
\n
\n
\n
\nclass Component extends DCLogic {\nrenderVals() {\nreturn {};\n}\n}\n
\n\n\n

"```

---

## Referensi mockup

| File | Isi |
|---|---|
| `docs/design/artifact/tokens.html` | Halaman token (deklarasi + contoh) — kanonis |
| `docs/design/artifact/SubYourVid Design System.html` | Components · Dashboard · Export dialog · Editor (timeline+preview) — masing-masing dark & light — kanonis |
| `docs/qa/design/artifact/` | Salinan lama, jangan dipakai lagi |

### Export dialog — video controls (2026-12-18)

Resolution/fps/encoder dropdowns, CRF slider, burn-flag toggles, and the
estimate line (`ExportDialog.tsx`) reuse existing tokens/utilities only — no
new `--sy-*` token was added:

- Dropdowns: `border-strong`, `bg-panel`, `text-xs` (same as other selects in
  the dialog).
- CRF slider and burn-flag toggles: native `<input type="range">` /
  `<input type="checkbox" role="switch">`, colored via Tailwind's `accent-accent`
  utility (`accent-color: var(--sy-accent)`) — same token-backed utility, no
  bespoke slider/switch component.
- Estimate line: `text-muted` (`--sy-text-muted`), same as other secondary
  copy in the dialog.
- The dialog shell itself (`max-w-lg`) is unchanged from before this round —
  it is narrower than the artifact mockup's export dialog, which is now more
  visible with the extra control rows. Documented as an open gap in
  `docs/qa/fidelity-proof/parity-table.md`.

### Timeline — dual mode + lanes (2026-12-20)

`TimelinePanel.tsx` (Mode A, per-speaker rows) is unchanged behavior; `TimelineLanes.tsx`
(Mode B) adds the artifact's fixed 4-lane layout (Subtitle / Pembicara / Video / Audio).
Both share a toolbar `TimelineModeToggle` — the design artifact has **no Editor-lanes
mockup section at all** (confirmed: no `Pembicara`/`VIDEO`/`AUDIO` lane strings anywhere in
the artifact's bundler parts, only the tokens page was ever generated), so this toggle and
the whole Mode B layout are new, built from existing tokens/utilities only:

- Segmented toggle buttons reuse `lib/buttons.ts`'s `btnToggle` (same style already used by
  Snap/Frame grid) — no new button variant.
- Audio lane waveform uses the already-declared-but-previously-unwired `--sy-waveform` /
  `--sy-waveform-active` tokens (now aliased to `--waveform`/`--waveform-active` and
  `--color-waveform`/`--color-waveform-active` in `resources/css/app.css`, same pattern as
  every other token).
- Video lane filmstrip tiles use `bg-surface-2` (placeholder while loading) and `bg-video`
  (lane background) — no new color.
- Ruler ticks (`mono-2xs`/`text-ruler`), spacing, radius and motion are unchanged from Mode A.

See `docs/qa/fidelity-proof/parity-table.md` for the pixel-proof numbers and the honest-gap
note (no lanes-specific artifact exists to diff against structurally).

## Aturan do/don't (ringkas)

- **DO** pakai `var(--sy-*)` untuk semua nilai visual.
- **DON'T** tambah warna baru tanpa masuk ke token dulu.
- **DO** cek kontras kedua tema sebelum selesai (komentar token = rasio terverifikasi).
- **DON'T** animasi layout properties (width/height) — transform/opacity saja.
- **DO** hormati `prefers-reduced-motion` (sudah ditangani blok `.sy *`).
- **DON'T** pakai speaker palette untuk teks (hanya dot/chip/ring).
