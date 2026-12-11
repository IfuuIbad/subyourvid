// Subtitle source import: .srt/.ass/.ssa text parsers + .prproj caption
// extraction (docs/templates.md import section). Pure logic; the
// TemplatesSection component owns all I/O. Import merges by replacing the
// document cues in one undoable step (a subtitle file is a whole track;
// appending at the playhead would create overlapping cues).
import type { MessageKey } from '../i18n';
import type { Alignment, CueStyle } from '../../../lib/style';
import { type Fps, toFrame } from '../../../lib/time';

export type SubtitleKind = 'srt' | 'ass' | 'prproj';

export function classifySubtitleImport(filename: string): SubtitleKind | null {
    const lower = filename.toLowerCase();
    if (lower.endsWith('.srt')) return 'srt';
    if (lower.endsWith('.ass') || lower.endsWith('.ssa')) return 'ass';
    if (lower.endsWith('.prproj')) return 'prproj';
    return null;
}

export interface ImportedCue {
    startMs: number;
    endMs: number;
    text: string;
    /** ASS `\an`/`\a` alignment when trivially mappable; else default style. */
    alignment?: Alignment;
}

export type ImportParams = Record<string, string | number>;

export interface ImportWarning {
    key: MessageKey;
    params?: ImportParams;
}

export type SubtitleParse =
    | { ok: true; cues: ImportedCue[]; warnings: ImportWarning[] }
    | { ok: false; error: MessageKey; params?: ImportParams };

/** Frames at the document fps; timing arrives in ms (frame 0 = time 0). */
export function cuesToFrames(
    cues: ImportedCue[],
    fps: Fps,
): Array<{ startFrame: number; endFrame: number; text: string; style?: CueStyle }> {
    return cues.map((cue) => {
        const startFrame = toFrame(fps, cue.startMs / 1000);
        const endFrame = Math.max(toFrame(fps, cue.endMs / 1000), startFrame + 1);
        return {
            startFrame,
            endFrame,
            text: cue.text,
            ...(cue.alignment ? { style: { alignment: cue.alignment } } : {}),
        };
    });
}

export async function importSubtitles(kind: SubtitleKind, bytes: Uint8Array): Promise<SubtitleParse> {
    switch (kind) {
        case 'srt':
            return parseSrt(new TextDecoder().decode(bytes));
        case 'ass':
            return parseAss(new TextDecoder().decode(bytes));
        case 'prproj': {
            let xml: string;
            try {
                xml = await gunzip(bytes);
            } catch {
                return { ok: false, error: 'import.error.prproj.gzip' };
            }
            return parsePrprojXml(xml);
        }
    }
}

async function gunzip(bytes: Uint8Array): Promise<string> {
    // copy: Blob needs an ArrayBuffer-backed view (TS Uint8Array<ArrayBuffer>)
    const source = new Blob([new Uint8Array(bytes)]);
    const stream = source.stream().pipeThrough(new DecompressionStream('gzip'));
    return await new Response(stream).text();
}

// --- SRT --------------------------------------------------------------------

const SRT_TIME = /(\d{1,3}):(\d{2}):(\d{2})[,.](\d{1,3})\s*-->\s*(\d{1,3}):(\d{2}):(\d{2})[,.](\d{1,3})/;

function toMs(hours: string, minutes: string, seconds: string, fraction: string): number {
    // fraction is ms in SRT and centiseconds in ASS; padEnd(3,'0') handles both.
    return (Number(hours) * 3600 + Number(minutes) * 60 + Number(seconds)) * 1000 + Number(fraction.padEnd(3, '0'));
}

function pushCue(cues: ImportedCue[], warnings: number, cue: ImportedCue): number {
    if (cue.endMs <= cue.startMs || cue.text === '') return warnings + 1;
    cues.push(cue);
    return warnings;
}

/** Blocks: optional index line, `HH:MM:SS,mmm --> HH:MM:SS,mmm`, text lines. */
export function parseSrt(text: string): SubtitleParse {
    const cues: ImportedCue[] = [];
    let skipped = 0;
    for (const block of text.replace(/\r\n?/g, '\n').split(/\n\s*\n/)) {
        const lines = block.split('\n');
        const timingIndex = lines.findIndex((line) => SRT_TIME.test(line));
        if (timingIndex === -1) {
            if (block.trim() !== '') skipped += 1;
            continue;
        }
        const match = lines[timingIndex].match(SRT_TIME);
        if (!match) {
            skipped += 1;
            continue;
        }
        const text_ = lines
            .slice(timingIndex + 1)
            .join('\n')
            .trim();
        skipped = pushCue(cues, skipped, {
            startMs: toMs(match[1], match[2], match[3], match[4]),
            endMs: toMs(match[5], match[6], match[7], match[8]),
            text: text_,
        });
    }
    return finish(cues, skipped);
}

function finish(cues: ImportedCue[], skipped: number): SubtitleParse {
    if (cues.length === 0) return { ok: false, error: 'import.error.empty' };
    cues.sort((a, b) => a.startMs - b.startMs);
    const warnings: ImportWarning[] = [];
    if (skipped > 0) warnings.push({ key: 'import.warn.skipped', params: { count: skipped } });
    return { ok: true, cues, warnings };
}

// --- ASS / SSA --------------------------------------------------------------

// ASS `an` values follow the numpad layout (7-8-9 top row). Legacy `a` values
// 0/4/8 are the low-resolution aliases of 1/5/9 (VSFilter convention).
const ASS_ALIGN: Readonly<Record<number, Alignment>> = {
    0: 'BottomLeft',
    1: 'BottomLeft',
    2: 'BottomCenter',
    3: 'BottomRight',
    4: 'MiddleLeft',
    5: 'MiddleLeft',
    6: 'MiddleCenter',
    7: 'MiddleRight',
    8: 'TopLeft',
    9: 'TopLeft',
    10: 'TopCenter',
    11: 'TopRight',
};
const AN_ALIGN: Readonly<Record<number, Alignment>> = {
    1: 'BottomLeft',
    2: 'BottomCenter',
    3: 'BottomRight',
    4: 'MiddleLeft',
    5: 'MiddleCenter',
    6: 'MiddleRight',
    7: 'TopLeft',
    8: 'TopCenter',
    9: 'TopRight',
};
const ASS_TIME = /^(\d+):(\d{2}):(\d{2})[.,](\d{1,3})$/;

/**
 * [Events] Dialogue lines: `Layer,Start,End,Style,Name,ML,MR,MV,Effect,Text`.
 * Override tags are stripped to plain text; the basic alignment tag maps to a
 * cue style override when trivially readable, anything else falls to default.
 */
export function parseAss(text: string): SubtitleParse {
    const cues: ImportedCue[] = [];
    let skipped = 0;
    let inEvents = false;
    const unmappedTags = new Set<string>();
    for (const raw of text.replace(/\r\n?/g, '\n').split('\n')) {
        const line = raw.trim();
        if (line.startsWith('[')) {
            inEvents = /^\[events\]$/i.test(line);
            continue;
        }
        if (!inEvents || !/^dialogue\s*:/i.test(line)) continue;
        const parts = line.slice(line.indexOf(':') + 1).split(',');
        if (parts.length < 10) {
            skipped += 1;
            continue;
        }
        const start = parts[1].trim().match(ASS_TIME);
        const end = parts[2].trim().match(ASS_TIME);
        if (!start || !end) {
            skipped += 1;
            continue;
        }
        const { text: body, alignment } = stripOverrideTags(parts.slice(9).join(','), unmappedTags);
        skipped = pushCue(cues, skipped, {
            startMs: toMs(start[1], start[2], start[3], start[4]),
            endMs: toMs(end[1], end[2], end[3], end[4]),
            text: body.replace(/\\N/g, '\n').replace(/\\n/g, '\n').replace(/\\h/g, ' ').trim(),
            ...(alignment ? { alignment } : {}),
        });
    }
    const result = finish(cues, skipped);
    if (result.ok && unmappedTags.size > 0) {
        result.warnings.push({
            key: 'import.warn.alignment',
            params: { list: [...unmappedTags].join(', ') },
        });
    }
    return result;
}

function stripOverrideTags(raw: string, unmapped: Set<string>): { text: string; alignment: Alignment | undefined } {
    let alignment: Alignment | undefined;
    const text = raw.replace(/\{[^}]*\}/g, (block) => {
        for (const tag of block.matchAll(/\\(an?)(\d+)/g)) {
            const value = Number(tag[2]);
            const mapped = tag[1] === 'an' ? AN_ALIGN[value] : ASS_ALIGN[value];
            if (mapped) alignment = mapped;
            else unmapped.add(`\\${tag[1]}${value}`);
        }
        return '';
    });
    return { text, alignment };
}

// --- Premiere .prproj -------------------------------------------------------

/** Premiere stores time in 1/254016000000 s ticks (same base as .prfpset KeyTime). */
const PRJ_TICKS_PER_MS = 254_016_000;

/**
 * Documented subset of the .prproj gzip XML (structure per Adobe's PremiereData
 * project XML: `<PremiereData>` root, `ClipTrackItem` track items carrying
 * `<InPoint>`/`<OutPoint>` ticks, `TextChars` text runs from Title/text
 * graphics). Text + timing only: style, keyframes, and versions that keep text
 * in GUID-referenced side structures are out of scope and fail honestly via
 * `import.error.prproj.captions`.
 */
export function parsePrprojXml(xml: string): SubtitleParse {
    const root = xml.match(/<([A-Za-z_][\w:.-]*)/);
    if (!root || root[1] !== 'PremiereData') {
        return { ok: false, error: 'import.error.prproj.root', params: { found: root ? root[1] : '—' } };
    }
    const cues: ImportedCue[] = [];
    let skipped = 0;
    let items = 0;
    // shortcut: regex blocks assume Premiere never nests one item inside
    // another; upgrade to a real XML parser if a project violates it.
    for (const item of xml.matchAll(/<(ClipTrackItem|CaptionTrackItem|Title)\b[^>]*>([\s\S]*?)<\/\1>/g)) {
        items += 1;
        const block = item[2];
        const runs = [...block.matchAll(/<TextChars>([\s\S]*?)<\/TextChars>/g)].map((run) => decodeEntities(run[1]));
        if (runs.length === 0) continue;
        const start = elementTick(block, 'InPoint') ?? elementTick(block, 'Start');
        const end = elementTick(block, 'OutPoint') ?? elementTick(block, 'End');
        if (start === null || end === null) {
            skipped += 1;
            continue;
        }
        skipped = pushCue(cues, skipped, {
            startMs: start,
            endMs: end,
            text: runs.join('\n'),
        });
    }
    if (cues.length === 0) {
        return { ok: false, error: 'import.error.prproj.captions', params: { items } };
    }
    return finish(cues, skipped);
}

function elementTick(block: string, tag: string): number | null {
    const match = block.match(new RegExp(`<${tag}>(-?\\d+)</${tag}>`));
    return match ? Number(match[1]) / PRJ_TICKS_PER_MS : null;
}

function decodeEntities(text: string): string {
    return text
        .replace(/&lt;/g, '<')
        .replace(/&gt;/g, '>')
        .replace(/&quot;/g, '"')
        .replace(/&apos;/g, "'")
        .replace(/&amp;/g, '&');
}
