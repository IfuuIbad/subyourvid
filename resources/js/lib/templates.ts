// .syvt.json template packs + Premiere .prfpset import (docs/templates.md).
// Pure logic; the TemplatesSection component owns all I/O.

import type { MessageKey } from '../i18n';
import {
    defaultTextStyle,
    resolve,
    type Alignment,
    type CueStyle,
    type Effect,
    type Rgba,
    type TextStyle,
    type Transition,
    type TransitionKind,
} from '../../../lib/style';

import calmDocumentary from '../../../templates/calm-documentary.syvt.json';
import cleanPro from '../../../templates/clean-pro.syvt.json';
import karaokePop from '../../../templates/karaoke-pop.syvt.json';
import punchyShorts from '../../../templates/punchy-shorts.syvt.json';

export type TemplateScope = 'base' | 'cue';

export interface TemplatePreset {
    id: string;
    /** Full look. `effects` holds passive effects (fades, glow); the single motion effect lives in `effect`. */
    style: TextStyle;
    effect: Effect | null;
    inTransition: Transition;
    outTransition: Transition;
}

export interface TemplatePack {
    name: string;
    description: string;
    locale?: string;
    baseStyle: TextStyle;
    presets: TemplatePreset[];
    appliesTo: 'base' | 'cues';
}

export type PackParse = { ok: true; pack: TemplatePack } | { ok: false; error: MessageKey };

const ALIGNMENTS: readonly Alignment[] = [
    'BottomLeft',
    'BottomCenter',
    'BottomRight',
    'MiddleLeft',
    'MiddleCenter',
    'MiddleRight',
    'TopLeft',
    'TopCenter',
    'TopRight',
];
const TRANSITION_KINDS: readonly TransitionKind[] = [
    'none',
    'fade',
    'slideUp',
    'slideDown',
    'wipeLeft',
    'zoomPop',
    'typewriter',
];
const MOTION_TYPES: ReadonlyArray<Effect['type']> = [
    'shake',
    'pop',
    'wobble',
    'karaoke',
    'blink',
    'wordBounce',
    'wordGlow',
];

const isRecord = (value: unknown): value is Record<string, unknown> =>
    typeof value === 'object' && value !== null && !Array.isArray(value);
const isByte = (value: unknown): value is number => typeof value === 'number' && value >= 0 && value <= 255;

function isRgba(value: unknown): value is Rgba {
    return isRecord(value) && isByte(value.red) && isByte(value.green) && isByte(value.blue) && isByte(value.alpha);
}

function isTransition(value: unknown): value is Transition {
    return (
        isRecord(value) &&
        typeof value.kind === 'string' &&
        (TRANSITION_KINDS as readonly string[]).includes(value.kind) &&
        typeof value.durationFrames === 'number' &&
        Number.isInteger(value.durationFrames) &&
        value.durationFrames >= 0
    );
}

function isEffect(value: unknown): value is Effect {
    if (!isRecord(value) || typeof value.type !== 'string') return false;
    switch (value.type) {
        case 'fadeIn':
        case 'fadeOut':
            return typeof value.ms === 'number' && value.ms >= 0;
        case 'glow':
            return typeof value.strength === 'number';
        case 'shake':
            return typeof value.intensity === 'number';
        case 'pop':
        case 'wobble':
        case 'karaoke':
        case 'blink':
        case 'wordBounce':
        case 'wordGlow':
            return true;
        default:
            return false;
    }
}

function isTextStyle(value: unknown): value is TextStyle {
    return (
        isRecord(value) &&
        typeof value.fontFamily === 'string' &&
        typeof value.fontSize === 'number' &&
        typeof value.bold === 'boolean' &&
        typeof value.italic === 'boolean' &&
        isRgba(value.primaryColor) &&
        isRgba(value.outlineColor) &&
        isRgba(value.backColor) &&
        typeof value.outlineWidth === 'number' &&
        typeof value.alignment === 'string' &&
        (ALIGNMENTS as readonly string[]).includes(value.alignment) &&
        typeof value.marginV === 'number' &&
        Array.isArray(value.effects) &&
        value.effects.every(isEffect) &&
        isTransition(value.inTransition) &&
        isTransition(value.outTransition) &&
        // AE-style transform, added after the first template packs shipped:
        // optional on the wire, same as Rust's serde default (see style.rs).
        (value.scale === undefined || typeof value.scale === 'number') &&
        (value.rotation === undefined || typeof value.rotation === 'number') &&
        (value.opacity === undefined || typeof value.opacity === 'number')
    );
}

/** Fills scale/rotation/opacity (1/0/1) on a style parsed before they existed. */
function withTransformDefaults(style: TextStyle): TextStyle {
    return {
        ...style,
        scale: style.scale ?? 1,
        rotation: style.rotation ?? 0,
        opacity: style.opacity ?? 1,
    };
}

function isTemplatePreset(value: unknown): value is TemplatePreset {
    return (
        isRecord(value) &&
        typeof value.id === 'string' &&
        value.id.length > 0 &&
        isTextStyle(value.style) &&
        (value.effect === null || isEffect(value.effect)) &&
        isTransition(value.inTransition) &&
        isTransition(value.outTransition)
    );
}

/** Strict schema validation of a .syvt.json document (docs/templates.md). */
export function parseTemplatePack(text: string): PackParse {
    let raw: unknown;
    try {
        raw = JSON.parse(text);
    } catch {
        return { ok: false, error: 'template.error.invalid' };
    }
    if (
        !isRecord(raw) ||
        typeof raw.name !== 'string' ||
        raw.name.length === 0 ||
        typeof raw.description !== 'string' ||
        (raw.locale !== undefined && typeof raw.locale !== 'string') ||
        (raw.appliesTo !== 'base' && raw.appliesTo !== 'cues') ||
        !isTextStyle(raw.baseStyle) ||
        !Array.isArray(raw.presets) ||
        !raw.presets.every(isTemplatePreset)
    ) {
        return { ok: false, error: 'template.error.invalid' };
    }
    const pack: TemplatePack = {
        name: raw.name,
        description: raw.description,
        locale: raw.locale as string | undefined,
        baseStyle: withTransformDefaults(raw.baseStyle),
        presets: raw.presets.map((preset) => ({ ...preset, style: withTransformDefaults(preset.style) })),
        appliesTo: raw.appliesTo,
    };
    return { ok: true, pack };
}

export function serializeTemplatePack(pack: TemplatePack): string {
    return `${JSON.stringify(pack, null, 4)}\n`;
}

/** Built-in packs shipped in templates/*.syvt.json, id = file name without .syvt.json. */
export function builtinTemplatePacks(): Array<{ id: string; pack: TemplatePack }> {
    return [
        { id: 'clean-pro', pack: cleanPro },
        { id: 'punchy-shorts', pack: punchyShorts },
        { id: 'karaoke-pop', pack: karaokePop },
        { id: 'calm-documentary', pack: calmDocumentary },
    ].map(({ id, pack }) => {
        const parsed = parseTemplatePack(JSON.stringify(pack));
        if (!parsed.ok) throw new Error(`built-in template ${id} is invalid`);
        return { id, pack: parsed.pack };
    });
}

/** The single motion effect + transitions of a preset, merged onto its look. */
export function presetBundle(preset: TemplatePreset): TextStyle {
    return {
        ...preset.style,
        effects: [...preset.style.effects, ...(preset.effect ? [preset.effect] : [])],
        inTransition: preset.inTransition,
        outTransition: preset.outTransition,
    };
}

/**
 * Style bundle a template applies to the current scope target: the named
 * preset (default: first), or the base style when the pack has no presets.
 */
export function packBundle(pack: TemplatePack, presetId?: string): TextStyle {
    const preset = pack.presets.find((entry) => entry.id === presetId) ?? pack.presets[0];
    return preset ? presetBundle(preset) : pack.baseStyle;
}

/** Mirrors PropertiesPanel's applyPreset semantics for a whole style bundle. */
export function applyBundle(
    scope: TemplateScope,
    bundle: TextStyle,
    baseStyle: TextStyle,
    cueStyle: CueStyle | undefined,
): { base: TextStyle; cue: CueStyle } {
    return scope === 'cue'
        ? { base: baseStyle, cue: { ...cueStyle, ...bundle } }
        : { base: { ...baseStyle, ...bundle }, cue: cueStyle ?? {} };
}

export type ImportKind = 'syvt' | 'prfpset' | 'unsupported';

export function classifyImport(filename: string): ImportKind {
    const lower = filename.toLowerCase();
    if (lower.endsWith('.syvt.json')) return 'syvt';
    if (lower.endsWith('.prfpset')) return 'prfpset';
    return 'unsupported';
}

export type ImportResult = { ok: true; pack: TemplatePack; unmapped: string[] } | { ok: false; error: MessageKey };

/**
 * Import dispatcher for the file picker. Unknown formats never pretend
 * success: they return the bilingual `template.error.unsupported` key.
 */
export function importTemplate(filename: string, text: string): ImportResult {
    switch (classifyImport(filename)) {
        case 'syvt': {
            const parsed = parseTemplatePack(text);
            return parsed.ok ? { ok: true, pack: parsed.pack, unmapped: [] } : parsed;
        }
        case 'prfpset':
            return parsePrfpset(text);
        case 'unsupported':
            return { ok: false, error: 'template.error.unsupported' };
    }
}

// --- Premiere .prfpset mapping (docs/templates.md) --------------------------

/** Premiere stores keyframe times in 1/254016000000 s ticks. */
const PRF_TICKS_PER_SECOND = 254016000000;
/** Keyframe spans are imported at 30 fps; tweak the frames field after import. */
const PRF_IMPORT_FPS = 30;

interface PrfKeyframe {
    time: number;
    value: number;
}

interface PrfParam {
    label: string;
    name: string;
    matchName: string;
    keyframes: PrfKeyframe[];
}

function elementText(block: string, tag: string): string {
    const match = block.match(new RegExp(`<${tag}>([\\s\\S]*?)</${tag}>`));
    return match ? match[1].trim() : '';
}

function parseParams(xml: string): PrfParam[] {
    // shortcut: regex blocks assume Premiere never nests Parameter/Keyframe
    // inside the same tag, upgrade to a real XML parser if a preset violates it.
    const params: PrfParam[] = [];
    for (const match of xml.matchAll(/<Parameter>([\s\S]*?)<\/Parameter>/g)) {
        const block = match[1];
        const name = elementText(block, 'ParameterName');
        const matchName = elementText(block, 'ParameterMatchName');
        const keyframes = [...block.matchAll(/<Keyframe>([\s\S]*?)<\/Keyframe>/g)].map((key) => ({
            time: Number(elementText(key[1], 'KeyTime')),
            value: Number(elementText(key[1], 'KeyValue')),
        }));
        if (keyframes.some((key) => !Number.isFinite(key.time) || !Number.isFinite(key.value))) continue;
        const component = /Position|Scale|Anchor/i.test(name)
            ? matchName.endsWith('-0001')
                ? ' (X)'
                : matchName.endsWith('-0002')
                  ? ' (Y)'
                  : ''
            : '';
        params.push({ label: `${name}${component}`, name, matchName, keyframes });
    }
    return params;
}

interface PrfMapping {
    kind: TransitionKind;
    side: 'in' | 'out';
    frames: number;
    /** slide beats zoom beats fade when several params map to one side. */
    priority: number;
}

function classifyParam(param: PrfParam, midTime: number): PrfMapping | null {
    const keys = [...param.keyframes].sort((a, b) => a.time - b.time);
    const first = keys[0];
    const last = keys[keys.length - 1];
    if (keys.length < 2 || last.time === first.time) return null;

    const spanFrames = Math.min(
        60,
        Math.max(1, Math.round(((last.time - first.time) / PRF_TICKS_PER_SECOND) * PRF_IMPORT_FPS)),
    );
    const side: 'in' | 'out' = (first.time + last.time) / 2 <= midTime ? 'in' : 'out';
    const delta = last.value - first.value;
    const byCenter = side;

    if (/opacity/i.test(param.name) || /Opacity/i.test(param.matchName)) {
        if (delta === 0) return null;
        // Fade in (0 -> 100) always maps to the entrance, fade out to the exit.
        return { kind: 'fade', side: delta > 0 ? 'in' : 'out', frames: spanFrames, priority: 1 };
    }
    if (/position/i.test(param.name) && param.matchName.endsWith('-0002')) {
        if (delta === 0) return null;
        // Premiere Y grows downward: moving up (delta < 0) is our slideUp.
        return {
            kind: delta < 0 ? 'slideUp' : 'slideDown',
            side: byCenter,
            frames: spanFrames,
            priority: 3,
        };
    }
    if (/scale/i.test(param.name) || /Scale/i.test(param.matchName)) {
        const peak = Math.max(...keys.map((key) => key.value));
        if (peak > 100) return { kind: 'zoomPop', side: byCenter, frames: spanFrames, priority: 2 };
    }
    return null;
}

/**
 * Map a Premiere effect preset to a template pack. Only transform/opacity
 * keyframe params map to fade/slide/zoom transitions; every other entry is
 * ignored and reported by label (docs/templates.md mapping table).
 */
export function parsePrfpset(xml: string): ImportResult {
    const effectName = elementText(xml, 'EffectName');
    const params = parseParams(xml);
    if (params.length === 0) return { ok: false, error: 'template.error.invalid' };

    const times = params.flatMap((param) => param.keyframes.map((key) => key.time));
    const midTime = (Math.min(...times) + Math.max(...times)) / 2;

    const chosen: Record<'in' | 'out', PrfMapping | null> = { in: null, out: null };
    const unmapped: string[] = [];
    for (const param of params) {
        const mapping = classifyParam(param, midTime);
        if (!mapping) {
            unmapped.push(param.label);
            continue;
        }
        const current = chosen[mapping.side];
        if (!current || mapping.priority > current.priority) chosen[mapping.side] = mapping;
    }

    const inTransition: Transition = chosen.in
        ? { kind: chosen.in.kind, durationFrames: chosen.in.frames }
        : { kind: 'none', durationFrames: 5 };
    const outTransition: Transition = chosen.out
        ? { kind: chosen.out.kind, durationFrames: chosen.out.frames }
        : { kind: 'none', durationFrames: 5 };

    const baseStyle: TextStyle = { ...defaultTextStyle(), inTransition, outTransition };
    const pack: TemplatePack = {
        name: effectName || 'Premiere preset',
        description: 'Imported from Premiere effect preset',
        baseStyle,
        presets: [{ id: 'prfpset', style: baseStyle, effect: null, inTransition, outTransition }],
        appliesTo: 'cues',
    };
    return { ok: true, pack, unmapped };
}

// --- user template storage (localStorage) -----------------------------------

const STORAGE_KEY = 'subyourvid.templates';

export function readUserPacks(): TemplatePack[] {
    if (typeof window === 'undefined') return [];
    try {
        const raw = JSON.parse(window.localStorage.getItem(STORAGE_KEY) ?? '[]');
        if (!Array.isArray(raw)) return [];
        return raw
            .map((entry) => parseTemplatePack(JSON.stringify(entry)))
            .filter((entry): entry is Extract<PackParse, { ok: true }> => entry.ok)
            .map((entry) => entry.pack);
    } catch {
        return [];
    }
}

/** Persist an imported pack under its name (replacing a same-name pack). */
export function saveUserPack(pack: TemplatePack): TemplatePack[] {
    const next = [...readUserPacks().filter((entry) => entry.name !== pack.name), pack];
    if (typeof window !== 'undefined') window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    return next;
}

// --- default starting style (dashboard Templates page) ----------------------

const DEFAULT_STYLE_KEY = 'subyourvid.defaultStartingStyle';

/** Style applied to new uploads when the dropzone's own picker is left on "default". */
export function getDefaultStartingStyle(): TextStyle | null {
    if (typeof window === 'undefined') return null;
    try {
        const raw = window.localStorage.getItem(DEFAULT_STYLE_KEY);
        return raw ? (JSON.parse(raw) as TextStyle) : null;
    } catch {
        return null;
    }
}

export function setDefaultStartingStyle(style: TextStyle): void {
    if (typeof window !== 'undefined') window.localStorage.setItem(DEFAULT_STYLE_KEY, JSON.stringify(style));
}

// --- export current setup ---------------------------------------------------

/** Snapshot the resolved style as a shareable pack (preset = the same look). */
export function exportCurrentSetup(scope: TemplateScope, style: TextStyle, name: string): TemplatePack {
    const effect = style.effects.find((entry) => MOTION_TYPES.includes(entry.type)) ?? null;
    const look: TextStyle = { ...style, effects: style.effects.filter((entry) => !MOTION_TYPES.includes(entry.type)) };
    return {
        name,
        description: 'Exported from subyourvid',
        appliesTo: scope === 'base' ? 'base' : 'cues',
        baseStyle: look,
        presets: [
            {
                id: 'current',
                style: look,
                effect,
                inTransition: style.inTransition,
                outTransition: style.outTransition,
            },
        ],
    };
}

/** Resolved look for the export snapshot (cue overrides win over base). */
export function resolvedForExport(
    scope: TemplateScope,
    baseStyle: TextStyle,
    cueStyle: CueStyle | undefined,
): TextStyle {
    return resolve(scope === 'cue' ? cueStyle : undefined, baseStyle);
}
