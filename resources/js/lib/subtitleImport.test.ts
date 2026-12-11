import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

import {
    classifySubtitleImport,
    cuesToFrames,
    importSubtitles,
    parseAss,
    parsePrprojXml,
    parseSrt,
    type ImportedCue,
} from './subtitleImport';
import { makeFps, type Fps } from '../../../lib/time';

const NTSC: Fps = makeFps(30000, 1001)!;
const fixture = (name: string) => readFileSync(`tests/fixtures/${name}`, 'utf8');

// The golden document behind tests/fixtures/golden.srt + golden.ass (the exact
// Rust export side, pinned by export_files.rs golden tests).
const GOLDEN_CUES = [
    { startFrame: 0, endFrame: 30, text: 'Halo, dunia! 👋\nApa kabar?' },
    { startFrame: 30, endFrame: 90, text: 'Selamat datang di SubYourVid' },
    { startFrame: 30000, endFrame: 30060, text: 'Lompatan besar 🚀' },
];

async function gzip(text: string): Promise<Uint8Array> {
    const stream = new Blob([text]).stream().pipeThrough(new CompressionStream('gzip'));
    return new Uint8Array(await new Response(stream).arrayBuffer());
}

describe('golden roundtrip (our exports re-import losslessly)', () => {
    it('parseSrt: the golden SRT export re-imports into the exact golden cues', () => {
        const parsed = parseSrt(fixture('golden.srt'));
        expect(parsed.ok).toBe(true);
        if (!parsed.ok) return;
        expect(parsed.warnings).toEqual([]);
        expect(cuesToFrames(parsed.cues, NTSC)).toEqual(GOLDEN_CUES);
    });

    it('parseAss: the golden ASS export re-imports into the exact golden cues', () => {
        const parsed = parseAss(fixture('golden.ass'));
        expect(parsed.ok).toBe(true);
        if (!parsed.ok) return;
        expect(parsed.warnings).toEqual([]);
        expect(cuesToFrames(parsed.cues, NTSC)).toEqual(GOLDEN_CUES);
    });
});

describe('parseSrt', () => {
    it('tolerates dot decimals and index lines, and reports skipped blocks', () => {
        const parsed = parseSrt(
            '1\n00:00:00.500 --> 00:00:01,250\nSatu\n\nnot a timing line\n\n2\n00:00:02,000 --> 00:00:03,000\nDua baris\ntiga\n',
        );
        expect(parsed.ok).toBe(true);
        if (!parsed.ok) return;
        expect(parsed.cues).toEqual([
            { startMs: 500, endMs: 1250, text: 'Satu' },
            { startMs: 2000, endMs: 3000, text: 'Dua baris\ntiga' },
        ]);
        expect(parsed.warnings).toEqual([{ key: 'import.warn.skipped', params: { count: 1 } }]);
    });

    it('fails honestly on garbage and on empty timing', () => {
        expect(parseSrt('lorem ipsum dolor sit amet')).toEqual({
            ok: false,
            error: 'import.error.empty',
        });
        expect(parseSrt('1\n00:00:02,000 --> 00:00:01,000\nWaktu terbalik\n').ok).toBe(false);
    });
});

describe('parseAss', () => {
    it('strips override tags to plain text, maps basic alignment, keeps commas', () => {
        const parsed = parseAss(
            '[Script Info]\nTitle: demo\n\n[Events]\n' +
                'Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text\n' +
                'Comment: 0,0:00:00.00,0:00:01.00,Default,,0,0,0,,jangan dihitung\n' +
                'Dialogue: 0,0:00:01.00,0:00:02.50,Default,,0,0,0,,{\\an7\\fs40}Hello, {\\i1}world{\\i0}\\Ndua\\hbaris\n',
        );
        expect(parsed.ok).toBe(true);
        if (!parsed.ok) return;
        expect(parsed.cues).toEqual([
            {
                startMs: 1000,
                endMs: 2500,
                text: 'Hello, world\ndua baris',
                alignment: 'TopLeft',
            },
        ]);
    });

    it('falls back to default style for unmapped alignment tags and reports them', () => {
        const parsed = parseAss('[Events]\nDialogue: 0,0:00:00.00,0:00:01.00,Default,,0,0,0,,{\\an0}tes\n');
        expect(parsed.ok).toBe(true);
        if (!parsed.ok) return;
        expect(parsed.cues[0].alignment).toBeUndefined();
        expect(parsed.warnings).toContainEqual({
            key: 'import.warn.alignment',
            params: { list: '\\an0' },
        });
    });

    it('maps legacy \\a alignment values', () => {
        const parsed = parseAss('[Events]\nDialogue: 0,0:00:00.00,0:00:01.00,Default,,0,0,0,,{\\a10}atas\n');
        expect(parsed.ok).toBe(true);
        if (!parsed.ok) return;
        expect(parsed.cues[0].alignment).toBe('TopCenter');
    });

    it('fails honestly without [Events] dialogue lines', () => {
        expect(parseAss('[Script Info]\nTitle: kosong\n')).toEqual({
            ok: false,
            error: 'import.error.empty',
        });
        expect(parseAss('bukan file ass sama sekali').ok).toBe(false);
    });
});

describe('parsePrprojXml', () => {
    it('extracts text + timing from the .prproj fixture at the tick timebase', () => {
        const parsed = parsePrprojXml(fixture('prproj-captions.xml'));
        expect(parsed.ok).toBe(true);
        if (!parsed.ok) return;
        expect(parsed.warnings).toEqual([]);
        expect(parsed.cues).toEqual([
            { startMs: 0, endMs: 1500, text: 'Halo dari Premiere' },
            { startMs: 2000, endMs: 4000, text: 'Baris pertama & kedua\nlanjutannya' },
        ]);
    });

    it('garbage input fails with the gzip error, never a fake success', async () => {
        const result = await importSubtitles('prproj', new TextEncoder().encode('not gzip at all'));
        expect(result).toEqual({ ok: false, error: 'import.error.prproj.gzip' });
    });

    it('gzip XML with the wrong root names what was found vs expected', async () => {
        const result = await importSubtitles('prproj', await gzip('<html><body>hi</body></html>'));
        expect(result).toEqual({
            ok: false,
            error: 'import.error.prproj.root',
            params: { found: 'html' },
        });
    });

    it('a Premiere project without text clips names the items found vs expected', async () => {
        const result = await importSubtitles(
            'prproj',
            await gzip(
                '<PremiereData><Sequence><ClipTrackItem><InPoint>0</InPoint><OutPoint>1</OutPoint></ClipTrackItem></Sequence></PremiereData>',
            ),
        );
        expect(result).toEqual({
            ok: false,
            error: 'import.error.prproj.captions',
            params: { items: 1 },
        });
    });
});

describe('import plumbing', () => {
    it('classifySubtitleImport maps the three extensions and rejects the rest', () => {
        expect(classifySubtitleImport('subs.SRT')).toBe('srt');
        expect(classifySubtitleImport('subs.ass')).toBe('ass');
        expect(classifySubtitleImport('subs.ssa')).toBe('ass');
        expect(classifySubtitleImport('film.prproj')).toBe('prproj');
        expect(classifySubtitleImport('pack.syvt.json')).toBeNull();
    });

    it('importSubtitles decodes SRT bytes end to end', async () => {
        const result = await importSubtitles(
            'srt',
            new TextEncoder().encode('1\n00:00:00,000 --> 00:00:01,000\nHai\n'),
        );
        expect(result.ok).toBe(true);
        if (!result.ok) return;
        expect(result.cues).toEqual([{ startMs: 0, endMs: 1000, text: 'Hai' }]);
    });

    it('cuesToFrames keeps at least one frame per cue and carries alignment as a cue style', () => {
        const cues: ImportedCue[] = [
            { startMs: 1, endMs: 2, text: 'pendek', alignment: 'TopRight' },
            { startMs: 1000, endMs: 1500, text: 'normal' },
        ];
        expect(cuesToFrames(cues, NTSC)).toEqual([
            { startFrame: 0, endFrame: 1, text: 'pendek', style: { alignment: 'TopRight' } },
            { startFrame: 30, endFrame: 45, text: 'normal' },
        ]);
    });
});
