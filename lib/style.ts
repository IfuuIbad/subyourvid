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

export type Effect =
    | { type: 'fadeIn'; ms: number }
    | { type: 'fadeOut'; ms: number }
    | { type: 'glow'; strength: number };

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
