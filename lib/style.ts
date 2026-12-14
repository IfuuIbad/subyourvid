// TS mirror of src/support/subtitle/style.rs. Serialized field names and enum
// spellings must match the Rust serde output byte-for-byte (see style-fixture.ts).

export interface Rgba {
    red: number;
    green: number;
    blue: number;
    alpha: number;
}

// Rust Alignment has no serde rename, so variant names serialize as-is.
export type Alignment =
    | 'BottomLeft'
    | 'BottomCenter'
    | 'BottomRight'
    | 'MiddleLeft'
    | 'MiddleCenter'
    | 'MiddleRight'
    | 'TopLeft'
    | 'TopCenter'
    | 'TopRight';

// Rust CuePlacement serializes lowercase-camel. Absent placement keeps the
// theme's own alignment (documents saved before placements render unchanged).
export type CuePlacement = 'center' | 'top' | 'bottom' | 'leftSmall' | 'rightSmall';

export type Effect =
    | { type: 'fadeIn'; ms: number }
    | { type: 'fadeOut'; ms: number }
    | { type: 'glow'; strength: number }
    | { type: 'shake'; intensity: number }
    | { type: 'pop' }
    | { type: 'wobble' }
    | { type: 'karaoke' }
    | { type: 'blink' }
    | { type: 'wordBounce' }
    | { type: 'wordGlow' };

// Rust TransitionKind serializes lowercase-camel; Transition as {kind, durationFrames}.
export type TransitionKind = 'none' | 'fade' | 'slideUp' | 'slideDown' | 'wipeLeft' | 'zoomPop' | 'typewriter';

export interface Transition {
    kind: TransitionKind;
    /** Whole frames at the document fps (mirrors Rust `duration_frames`). */
    durationFrames: number;
}

export const DEFAULT_TRANSITION_FRAMES = 5;

export function defaultTransition(): Transition {
    return { kind: 'none', durationFrames: DEFAULT_TRANSITION_FRAMES };
}

// Drag-to-position override: ratio of frame width/height (0–1), not raw
// pixels, so the same override renders correctly in the preview canvas and in
// an export frame of a different resolution. Absent = anchor derived from
// alignment + marginV (see lib/placement.ts / src/support/subtitle/ass.rs).
export interface Position {
    x: number;
    y: number;
}

export interface TextStyle {
    fontFamily: string;
    fontSize: number;
    bold: boolean;
    italic: boolean;
    primaryColor: Rgba;
    outlineColor: Rgba;
    backColor: Rgba;
    outlineWidth: number;
    alignment: Alignment;
    marginV: number;
    effects: Effect[];
    inTransition: Transition;
    outTransition: Transition;
    position?: Position;
    /** AE-style static transform (`\fscx`/`\fscy`); 1.0 = no scaling. */
    scale: number;
    /** AE-style static transform (`\frz`), degrees. */
    rotation: number;
    /** AE-style static transform (`\alpha`), 0..1. */
    opacity: number;
}

export interface CueStyle {
    fontFamily?: string;
    fontSize?: number;
    bold?: boolean;
    italic?: boolean;
    primaryColor?: Rgba;
    outlineColor?: Rgba;
    backColor?: Rgba;
    outlineWidth?: number;
    alignment?: Alignment;
    marginV?: number;
    effects?: Effect[];
    inTransition?: Transition;
    outTransition?: Transition;
    position?: Position;
    scale?: number;
    rotation?: number;
    opacity?: number;
}

export interface StylePreset {
    id: string;
    name: string;
    style: TextStyle;
}

export function defaultTextStyle(): TextStyle {
    return {
        fontFamily: 'Arial',
        fontSize: 48,
        bold: false,
        italic: false,
        primaryColor: { red: 255, green: 255, blue: 255, alpha: 255 },
        outlineColor: { red: 0, green: 0, blue: 0, alpha: 255 },
        backColor: { red: 0, green: 0, blue: 0, alpha: 150 },
        outlineWidth: 2.0,
        alignment: 'BottomCenter',
        marginV: 60,
        effects: [],
        inTransition: defaultTransition(),
        outTransition: defaultTransition(),
        scale: 1.0,
        rotation: 0,
        opacity: 1.0,
    };
}

// Mirrors Rust CueStyle::resolve: unset (undefined) fields inherit from base.
export function resolve(override: CueStyle | undefined | null, base: TextStyle): TextStyle {
    return {
        fontFamily: override?.fontFamily ?? base.fontFamily,
        fontSize: override?.fontSize ?? base.fontSize,
        bold: override?.bold ?? base.bold,
        italic: override?.italic ?? base.italic,
        primaryColor: override?.primaryColor ?? base.primaryColor,
        outlineColor: override?.outlineColor ?? base.outlineColor,
        backColor: override?.backColor ?? base.backColor,
        outlineWidth: override?.outlineWidth ?? base.outlineWidth,
        alignment: override?.alignment ?? base.alignment,
        marginV: override?.marginV ?? base.marginV,
        effects: override?.effects ?? base.effects,
        // `?? defaultTransition()` guards documents saved before transitions
        // existed, whose JSON carries no transition fields at all.
        inTransition: override?.inTransition ?? base.inTransition ?? defaultTransition(),
        outTransition: override?.outTransition ?? base.outTransition ?? defaultTransition(),
        position: override?.position ?? base.position,
        scale: override?.scale ?? base.scale,
        rotation: override?.rotation ?? base.rotation,
        opacity: override?.opacity ?? base.opacity,
    };
}

export function isCueStyleEmpty(style: CueStyle | undefined | null): boolean {
    return style == null || Object.keys(style).length === 0;
}

// Mirrors Rust builtin_presets().
export function builtinPresets(): StylePreset[] {
    return [
        { id: 'default', name: 'Clean White', style: defaultTextStyle() },
        {
            id: 'bold-yellow',
            name: 'Bold Yellow',
            style: {
                ...defaultTextStyle(),
                fontSize: 56,
                bold: true,
                primaryColor: { red: 255, green: 210, blue: 0, alpha: 255 },
                outlineWidth: 3.0,
            },
        },
        {
            id: 'tiktok',
            name: 'TikTok Pop',
            style: {
                ...defaultTextStyle(),
                fontFamily: 'Impact',
                fontSize: 54,
                bold: true,
                primaryColor: { red: 255, green: 255, blue: 255, alpha: 255 },
                outlineColor: { red: 0, green: 0, blue: 0, alpha: 255 },
                outlineWidth: 4.0,
                marginV: 140,
            },
        },
        {
            id: 'soft-glow',
            name: 'Soft Glow',
            style: {
                ...defaultTextStyle(),
                outlineWidth: 0.0,
                backColor: { red: 80, green: 160, blue: 255, alpha: 200 },
                effects: [{ type: 'glow', strength: 1.5 }],
            },
        },
        {
            id: 'shake',
            name: 'Shake',
            style: {
                ...defaultTextStyle(),
                fontSize: 56,
                bold: true,
                primaryColor: { red: 255, green: 82, blue: 82, alpha: 255 },
                outlineWidth: 3.0,
                effects: [{ type: 'shake', intensity: 1.2 }],
            },
        },
        {
            id: 'laugh',
            name: 'Laugh',
            style: {
                ...defaultTextStyle(),
                fontSize: 56,
                bold: true,
                primaryColor: { red: 255, green: 210, blue: 0, alpha: 255 },
                outlineColor: { red: 255, green: 140, blue: 0, alpha: 255 },
                outlineWidth: 3.0,
                effects: [{ type: 'pop' }],
            },
        },
        {
            id: 'angry',
            name: 'Angry',
            style: {
                ...defaultTextStyle(),
                fontSize: 58,
                bold: true,
                primaryColor: { red: 255, green: 51, blue: 51, alpha: 255 },
                outlineWidth: 5.0,
                effects: [{ type: 'shake', intensity: 1.6 }],
            },
        },
        {
            id: 'pop',
            name: 'Pop',
            style: {
                ...defaultTextStyle(),
                fontSize: 56,
                bold: true,
                outlineWidth: 3.0,
                effects: [{ type: 'pop' }],
            },
        },
        {
            id: 'glow',
            name: 'Glow',
            style: {
                ...defaultTextStyle(),
                fontSize: 52,
                bold: true,
                primaryColor: { red: 0, green: 229, blue: 255, alpha: 255 },
                outlineWidth: 2.0,
                effects: [{ type: 'glow', strength: 1.8 }],
            },
        },
        {
            id: 'karaoke',
            name: 'Karaoke',
            style: {
                ...defaultTextStyle(),
                fontSize: 52,
                bold: true,
                primaryColor: { red: 255, green: 210, blue: 0, alpha: 255 },
                outlineWidth: 3.0,
                effects: [{ type: 'karaoke' }],
            },
        },
        {
            id: 'blink',
            name: 'Blink',
            style: {
                ...defaultTextStyle(),
                fontSize: 52,
                bold: true,
                outlineWidth: 3.0,
                effects: [{ type: 'blink' }],
            },
        },
        {
            id: 'fade',
            name: 'Fade',
            style: {
                ...defaultTextStyle(),
                effects: [
                    { type: 'fadeIn', ms: 300 },
                    { type: 'fadeOut', ms: 300 },
                ],
            },
        },
        {
            id: 'mrbeast',
            name: 'MrBeast',
            style: {
                ...defaultTextStyle(),
                fontFamily: 'Impact',
                fontSize: 60,
                bold: true,
                primaryColor: { red: 255, green: 255, blue: 255, alpha: 255 },
                outlineColor: { red: 0, green: 0, blue: 0, alpha: 255 },
                outlineWidth: 5.0,
                effects: [{ type: 'wordBounce' }, { type: 'fadeIn', ms: 100 }],
            },
        },
        {
            id: 'karaoke-pop',
            name: 'Karaoke Pop',
            style: {
                ...defaultTextStyle(),
                fontSize: 54,
                bold: true,
                primaryColor: { red: 255, green: 210, blue: 0, alpha: 255 },
                outlineWidth: 3.0,
                effects: [{ type: 'karaoke' }, { type: 'fadeIn', ms: 150 }],
            },
        },
        {
            id: 'neon-glow',
            name: 'Neon Glow',
            style: {
                ...defaultTextStyle(),
                fontSize: 54,
                bold: true,
                primaryColor: { red: 110, green: 168, blue: 255, alpha: 255 },
                outlineWidth: 1.0,
                effects: [{ type: 'wordGlow' }, { type: 'fadeIn', ms: 200 }],
            },
        },
    ];
}

// Mirrors Rust Rgba::from_hex: accepts #RGB, #RGBA, #RRGGBB, #RRGGBBAA.
export function rgbaFromHex(hex: string): Rgba | null {
    const trimmed = hex.trim();
    if (!trimmed.startsWith('#')) return null;
    const body = trimmed.slice(1);
    if (!/^[0-9a-fA-F]+$/.test(body)) return null;

    const expand = (digit: number) => (digit << 4) | digit;
    const digit = (index: number) => parseInt(body[index], 16);
    const pair = (index: number) => parseInt(body.slice(index, index + 2), 16);

    if (body.length === 3 || body.length === 4) {
        return {
            red: expand(digit(0)),
            green: expand(digit(1)),
            blue: expand(digit(2)),
            alpha: expand(body.length === 4 ? digit(3) : 15),
        };
    }
    if (body.length === 6) {
        return { red: pair(0), green: pair(2), blue: pair(4), alpha: 255 };
    }
    if (body.length === 8) {
        return { red: pair(0), green: pair(2), blue: pair(4), alpha: pair(6) };
    }
    return null;
}

// Mirrors Rust Rgba::to_hex: lowercase #rrggbbaa.
export function rgbaToHex(color: Rgba): string {
    const byte = (value: number) => value.toString(16).padStart(2, '0');
    return `#${byte(color.red)}${byte(color.green)}${byte(color.blue)}${byte(color.alpha)}`;
}

export function rgbaToCss(color: Rgba): string {
    return `rgba(${color.red}, ${color.green}, ${color.blue}, ${color.alpha / 255})`;
}
