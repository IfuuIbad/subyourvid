# Subtitle template packs (`.syvt.json`)

A template bundles a subtitle look (font, colors, geometry), effects, and
in/out transitions so a whole styling setup can be applied in one click or
shared as a single file. Built-in packs live in `templates/*.syvt.json`;
imported packs are kept per browser and shown next to them in the style panel.

## Format

A `.syvt.json` file is one JSON object:

| Field         | Type                  | Notes                                                        |
| ------------- | --------------------- | ------------------------------------------------------------ |
| `name`        | string (required)     | Display name.                                                |
| `description` | string (required)     | One-line summary shown on the card and in the import preview. |
| `locale`      | string (optional)     | BCP-47 hint for the language of `name`/`description`.        |
| `appliesTo`   | `"base" \| "cues"`    | The pack's intended target. Apply always follows the panel scope (project base style / selected cue); this field records intent and is shown in the preview. |
| `baseStyle`   | TextStyle (required)  | Full look: font, colors, outline, alignment, margin, passive `effects`, `inTransition`, `outTransition`. Same shape as the editor's base style. |
| `presets`     | TemplatePreset[]      | Named variants, `0..n`.                                      |
| `presets[].id` | string (required)    | Unique within the pack.                                      |
| `presets[].style` | TextStyle          | Full look; `effects` holds **passive** effects (`fadeIn`, `fadeOut`, `glow`). |
| `presets[].effect` | Effect \| null   | The single **motion** effect (`shake`, `pop`, `wobble`, `karaoke`, `blink`), matching the one-motion-effect-per-cue rule. |
| `presets[].inTransition` | Transition | Entrance, overrides `style.inTransition`.                    |
| `presets[].outTransition` | Transition | Exit, overrides `style.outTransition`.                      |

TextStyle fields: `fontFamily`, `fontSize`, `bold`, `italic`, `primaryColor`,
`outlineColor`, `backColor` (RGBA objects, bytes `0..255`), `outlineWidth`,
`alignment` (`BottomCenter`, `TopLeft`, …), `marginV`, `effects[]`,
`inTransition`, `outTransition`. Transition: `{ "kind": "none" | "fade" |
"slideUp" | "slideDown" | "wipeLeft" | "zoomPop" | "typewriter",
"durationFrames": <int> }`. Effect: `{ "type": "fadeIn" | "fadeOut", "ms" }`,
`{ "type": "glow", "strength" }`, `{ "type": "shake", "intensity" }`, or
`{ "type": "pop" | "wobble" | "karaoke" | "blink" }`.

Unknown fields, wrong types, out-of-range colors, or unknown
effect/transition kinds reject the file with a clear error — imports never
half-apply.

### Apply semantics

- **Apply** on a card writes `baseStyle` into the current scope target
  (project base style, or the selected cue's override) — the same semantics
  as the style preset chips.
- A **preset chip** writes that preset's bundle (style + motion effect +
  transitions) into the current scope target.
- **Import** shows a preview first (name, target, presets, mapped transitions,
  ignored entries); only the explicit Apply button changes anything.
- **Export setup** writes the resolved look as a `.syvt.json` — the current
  motion effect becomes the preset's `effect`, passive effects stay in
  `style.effects`. Export → import is lossless.

### Full example

```json
{
    "name": "Punchy Shorts",
    "description": "TikTok-style chunky text with punchy motion",
    "locale": "en",
    "appliesTo": "cues",
    "baseStyle": {
        "fontFamily": "Impact",
        "fontSize": 56,
        "bold": true,
        "italic": false,
        "primaryColor": { "red": 255, "green": 255, "blue": 255, "alpha": 255 },
        "outlineColor": { "red": 0, "green": 0, "blue": 0, "alpha": 255 },
        "backColor": { "red": 0, "green": 0, "blue": 0, "alpha": 150 },
        "outlineWidth": 4,
        "alignment": "BottomCenter",
        "marginV": 140,
        "effects": [],
        "inTransition": { "kind": "zoomPop", "durationFrames": 6 },
        "outTransition": { "kind": "fade", "durationFrames": 4 }
    },
    "presets": [
        {
            "id": "punchy-pop",
            "style": {
                "fontFamily": "Impact",
                "fontSize": 56,
                "bold": true,
                "italic": false,
                "primaryColor": { "red": 255, "green": 255, "blue": 255, "alpha": 255 },
                "outlineColor": { "red": 0, "green": 0, "blue": 0, "alpha": 255 },
                "backColor": { "red": 0, "green": 0, "blue": 0, "alpha": 150 },
                "outlineWidth": 4,
                "alignment": "BottomCenter",
                "marginV": 140,
                "effects": [],
                "inTransition": { "kind": "zoomPop", "durationFrames": 6 },
                "outTransition": { "kind": "fade", "durationFrames": 4 }
            },
            "effect": { "type": "pop" },
            "inTransition": { "kind": "zoomPop", "durationFrames": 6 },
            "outTransition": { "kind": "fade", "durationFrames": 4 }
        }
    ]
}
```

Built-in packs: `templates/clean-pro.syvt.json`, `templates/punchy-shorts.syvt.json`,
`templates/karaoke-pop.syvt.json`, `templates/calm-documentary.syvt.json`.

## Premiere `.prfpset` import

Premiere effect presets (`.prfpset`, XML) can be imported where they only use
transform/opacity keyframes. Everything else is ignored and listed in the
import summary — the import never pretends those effects were kept.

Mapping table (keyframe params → our transitions):

| Premiere parameter (match name)      | Keyframe pattern                              | Maps to                              |
| ------------------------------------ | --------------------------------------------- | ------------------------------------ |
| Opacity (`AE.ADBE Opacity-0001`)     | value rises (e.g. 0 → 100)                    | `fade` on the **in** side            |
| Opacity                              | value falls (e.g. 100 → 0)                    | `fade` on the **out** side           |
| Position Y (`AE.ADBE Position-0002`) | net upward move (Y decreases)                 | `slideUp` (side by animation center) |
| Position Y                           | net downward move (Y increases)               | `slideDown` (side by animation center) |
| Scale (`AE.ADBE Scale-*`)            | peak above 100 %                              | `zoomPop` (side by animation center) |

Everything else (Position X, Anchor, Rotation, shear, blur, color, audio, …)
is unmapped and reported by parameter label.

- The animation side (**in**/**out**) is decided by each parameter's keyframe
  activity center against the midpoint of the preset's overall keyframe range
  — opacity decides purely by direction.
- When several parameters map to one side, the winner is `slideUp`/`slideDown`,
  then `zoomPop`, then `fade` (one transition kind per side in our data model).
- `durationFrames` = keyframe span in seconds × 30 fps, clamped to `1..60`.
  Adjust after import if your project runs at another fps.
- Keyframe times are read as Premiere ticks (254 016 000 000 per second).

Formats that are **not** supported — `.mogrt`, `.prproj`, and anything unknown
— fail with a clear bilingual error (*format tidak didukung*) linking to this
page. No fake template is ever produced.

### `.prfpset` limitations

- The parser reads `Parameter`/`Keyframe` blocks from the Premiere XML; it
  assumes those tags never nest inside themselves (true for real presets).
- Only scalar per-component keyframe values are read (`-0001` = X, `-0002` = Y).
- The imported pack gets a single `prfpset` preset with the mapped transitions;
  font, colors and effects are not part of an effect preset and stay default.
