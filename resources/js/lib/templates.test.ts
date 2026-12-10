import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

import {
    applyBundle,
    builtinTemplatePacks,
    classifyImport,
    exportCurrentSetup,
    importTemplate,
    packBundle,
    parsePrfpset,
    parseTemplatePack,
    presetBundle,
    serializeTemplatePack,
    type TemplatePack,
} from './templates';
import { defaultTextStyle, resolve, type TextStyle } from '../../../lib/style';

const FIXTURE = 'tests/fixtures/prfpset-transform.prfpset';

function invalidRejections() {
    const base = builtinTemplatePacks()[0].pack;
    const cases: Array<[string, unknown]> = [
        ['missing name', { ...base, name: '' }],
        ['bad appliesTo', { ...base, appliesTo: 'everything' }],
        ['missing baseStyle', { ...base, baseStyle: undefined }],
        [
            'bad color byte',
            { ...base, baseStyle: { ...base.baseStyle, primaryColor: { red: 999, green: 0, blue: 0, alpha: 255 } } },
        ],
        ['bad alignment', { ...base, baseStyle: { ...base.baseStyle, alignment: 'Center' } }],
        [
            'bad transition kind',
            { ...base, baseStyle: { ...base.baseStyle, inTransition: { kind: 'spin', durationFrames: 5 } } },
        ],
        ['bad effect type', { ...base, baseStyle: { ...base.baseStyle, effects: [{ type: 'explode' }] } }],
        ['bad presets', { ...base, presets: {} }],
        ['preset without id', { ...base, presets: [{ ...base.presets[0], id: '' }] }],
    ];
    for (const [label, raw] of cases) {
        expect(parseTemplatePack(JSON.stringify(raw)), label).toEqual({ ok: false, error: 'template.error.invalid' });
    }
}

describe('template schema validation', () => {
    it('parses and validates every built-in pack from templates/*.syvt.json', () => {
        const packs = builtinTemplatePacks();
        expect(packs.map((entry) => entry.id)).toEqual([
            'clean-pro',
            'punchy-shorts',
            'karaoke-pop',
            'calm-documentary',
        ]);
        for (const { id, pack } of packs) {
            expect(pack.name.length, id).toBeGreaterThan(0);
            expect(pack.presets.length, id).toBeGreaterThan(0);
            expect(['base', 'cues'], id).toContain(pack.appliesTo);
        }
    });

    it('round-trips serialize -> parse with no loss', () => {
        for (const { pack } of builtinTemplatePacks()) {
            expect(parseTemplatePack(serializeTemplatePack(pack))).toEqual({ ok: true, pack });
        }
    });

    it('rejects malformed JSON and unknown fields at the trust boundary', () => {
        expect(parseTemplatePack('{ nope')).toEqual({ ok: false, error: 'template.error.invalid' });
        expect(parseTemplatePack('[]')).toEqual({ ok: false, error: 'template.error.invalid' });
        invalidRejections();
    });
});

describe('apply behavior', () => {
    const cleanPro = builtinTemplatePacks()[0].pack;
    const base = (): TextStyle => ({ ...defaultTextStyle(), fontSize: 99 });

    it('base scope writes the bundle into the base style, leaving cue overrides alone', () => {
        const next = applyBundle('base', cleanPro.baseStyle, base(), { italic: true });
        expect(next.base).toEqual(cleanPro.baseStyle);
        expect(next.cue).toEqual({ italic: true });
    });

    it('cue scope writes the bundle into the cue override, leaving base alone', () => {
        const next = applyBundle('cue', cleanPro.baseStyle, base(), { italic: true });
        expect(next.base).toEqual(base());
        expect(resolve(next.cue, base())).toEqual(cleanPro.baseStyle);
    });

    it('packBundle applies the named preset, falling back to the first, then baseStyle', () => {
        const punchy = builtinTemplatePacks()[1].pack;
        expect(packBundle(punchy, 'punchy-slide')).toEqual(presetBundle(punchy.presets[1]));
        expect(packBundle(punchy, 'punchy-pop')).toEqual(presetBundle(punchy.presets[0]));
        expect(packBundle(punchy)).toEqual(presetBundle(punchy.presets[0]));
        expect(packBundle({ ...cleanPro, presets: [] })).toEqual(cleanPro.baseStyle);
    });

    it('presetBundle merges the single motion effect and its transitions', () => {
        const karaoke = builtinTemplatePacks()[2].pack;
        const bundle = presetBundle(karaoke.presets[0]);
        expect(bundle.effects).toContainEqual({ type: 'karaoke' });
        expect(bundle.inTransition).toEqual(karaoke.presets[0].inTransition);
        expect(bundle.outTransition).toEqual(karaoke.presets[0].outTransition);
    });
});

describe('.prfpset import mapping', () => {
    it('maps the transform fixture to slide + fade and reports the unmapped entries', () => {
        const result = parsePrfpset(readFileSync(FIXTURE, 'utf8'));
        expect(result.ok).toBe(true);
        if (!result.ok) return;
        expect(result.pack.name).toBe('Transform');
        expect(result.pack.appliesTo).toBe('cues');
        expect(result.pack.baseStyle.inTransition).toEqual({ kind: 'slideUp', durationFrames: 6 });
        expect(result.pack.baseStyle.outTransition).toEqual({ kind: 'fade', durationFrames: 6 });
        expect(result.unmapped).toEqual(['Position (X)', 'Scale (X)', 'Rotation']);
    });

    it('maps a scale peak to zoomPop and keeps it out of the unmapped report', () => {
        const xml = `<PremiereData><Effect><EffectDescriptor><EffectName>Pop</EffectName>
            <Parameter><ParameterName>Scale</ParameterName><ParameterMatchName>AE.ADBE Scale-0001</ParameterMatchName>
            <Keyframe><KeyTime>0</KeyTime><KeyValue>100</KeyValue></Keyframe>
            <Keyframe><KeyTime>25401600000</KeyTime><KeyValue>130</KeyValue></Keyframe>
            <Keyframe><KeyTime>50803200000</KeyTime><KeyValue>100</KeyValue></Keyframe>
            </Parameter></EffectDescriptor></Effect></PremiereData>`;
        const result = parsePrfpset(xml);
        expect(result.ok).toBe(true);
        if (!result.ok) return;
        expect(result.pack.baseStyle.inTransition).toEqual({ kind: 'zoomPop', durationFrames: 6 });
        expect(result.pack.baseStyle.outTransition).toEqual({ kind: 'none', durationFrames: 5 });
        expect(result.unmapped).toEqual([]);
    });

    it('maps a downward position move to slideDown and a fade-out to the exit', () => {
        const xml = `<PremiereData><Effect><EffectDescriptor><EffectName>Drop</EffectName>
            <Parameter><ParameterName>Position</ParameterName><ParameterMatchName>AE.ADBE Position-0002</ParameterMatchName>
            <Keyframe><KeyTime>0</KeyTime><KeyValue>200</KeyValue></Keyframe>
            <Keyframe><KeyTime>50803200000</KeyTime><KeyValue>600</KeyValue></Keyframe>
            </Parameter>
            <Parameter><ParameterName>Opacity</ParameterName><ParameterMatchName>AE.ADBE Opacity-0001</ParameterMatchName>
            <Keyframe><KeyTime>0</KeyTime><KeyValue>100</KeyValue></Keyframe>
            <Keyframe><KeyTime>50803200000</KeyTime><KeyValue>0</KeyValue></Keyframe>
            </Parameter></EffectDescriptor></Effect></PremiereData>`;
        const result = parsePrfpset(xml);
        expect(result.ok).toBe(true);
        if (!result.ok) return;
        expect(result.pack.baseStyle.inTransition).toEqual({ kind: 'slideDown', durationFrames: 6 });
        expect(result.pack.baseStyle.outTransition).toEqual({ kind: 'fade', durationFrames: 6 });
        expect(result.unmapped).toEqual([]);
    });

    it('reports every entry when nothing maps (rotation-only preset)', () => {
        const xml = `<PremiereData><Effect><EffectDescriptor><EffectName>Spin</EffectName>
            <Parameter><ParameterName>Rotation</ParameterName><ParameterMatchName>AE.ADBE Rotate Z-0001</ParameterMatchName>
            <Keyframe><KeyTime>0</KeyTime><KeyValue>0</KeyValue></Keyframe>
            <Keyframe><KeyTime>50803200000</KeyTime><KeyValue>90</KeyValue></Keyframe>
            </Parameter></EffectDescriptor></Effect></PremiereData>`;
        const result = parsePrfpset(xml);
        expect(result.ok).toBe(true);
        if (!result.ok) return;
        expect(result.pack.baseStyle.inTransition).toEqual({ kind: 'none', durationFrames: 5 });
        expect(result.pack.baseStyle.outTransition).toEqual({ kind: 'none', durationFrames: 5 });
        expect(result.unmapped).toEqual(['Rotation']);
    });

    it('slide wins over zoom and fade when several params map to one side', () => {
        const xml = `<PremiereData><Effect><EffectDescriptor><EffectName>Mixed</EffectName>
            <Parameter><ParameterName>Position</ParameterName><ParameterMatchName>AE.ADBE Position-0002</ParameterMatchName>
            <Keyframe><KeyTime>0</KeyTime><KeyValue>200</KeyValue></Keyframe>
            <Keyframe><KeyTime>50803200000</KeyTime><KeyValue>100</KeyValue></Keyframe>
            </Parameter>
            <Parameter><ParameterName>Scale</ParameterName><ParameterMatchName>AE.ADBE Scale-0001</ParameterMatchName>
            <Keyframe><KeyTime>0</KeyTime><KeyValue>100</KeyValue></Keyframe>
            <Keyframe><KeyTime>50803200000</KeyTime><KeyValue>150</KeyValue></Keyframe>
            </Parameter>
            <Parameter><ParameterName>Opacity</ParameterName><ParameterMatchName>AE.ADBE Opacity-0001</ParameterMatchName>
            <Keyframe><KeyTime>0</KeyTime><KeyValue>0</KeyValue></Keyframe>
            <Keyframe><KeyTime>50803200000</KeyTime><KeyValue>100</KeyValue></Keyframe>
            </Parameter></EffectDescriptor></Effect></PremiereData>`;
        const result = parsePrfpset(xml);
        expect(result.ok).toBe(true);
        if (!result.ok) return;
        expect(result.pack.baseStyle.inTransition).toEqual({ kind: 'slideUp', durationFrames: 6 });
    });
});

describe('import dispatch', () => {
    it('classifies .syvt.json, .prfpset, and rejects everything else', () => {
        expect(classifyImport('look.syvt.json')).toBe('syvt');
        expect(classifyImport('LOOK.SYVT.JSON')).toBe('syvt');
        expect(classifyImport('spin.prfpset')).toBe('prfpset');
        expect(classifyImport('title.mogrt')).toBe('unsupported');
        expect(classifyImport('edit.prproj')).toBe('unsupported');
        expect(classifyImport('notes.txt')).toBe('unsupported');
    });

    it('returns the bilingual unsupported error for .mogrt/.prproj/unknown, never a fake pack', () => {
        for (const name of ['title.mogrt', 'edit.prproj', 'notes.txt']) {
            expect(importTemplate(name, '<PremiereData/>')).toEqual({
                ok: false,
                error: 'template.error.unsupported',
            });
        }
    });

    it('imports a serialized pack through the dispatcher (export -> import round trip)', () => {
        const pack: TemplatePack = builtinTemplatePacks()[1].pack;
        const result = importTemplate('shared.syvt.json', serializeTemplatePack(pack));
        expect(result).toEqual({ ok: true, pack, unmapped: [] });
    });

    it('fails cleanly on malformed files', () => {
        expect(importTemplate('broken.syvt.json', '{')).toEqual({ ok: false, error: 'template.error.invalid' });
        expect(importTemplate('empty.prfpset', '<PremiereData/>')).toEqual({
            ok: false,
            error: 'template.error.invalid',
        });
    });
});

describe('export current setup', () => {
    it('moves the single motion effect into the preset effect field and round-trips', () => {
        const style: TextStyle = {
            ...defaultTextStyle(),
            fontSize: 40,
            effects: [
                { type: 'fadeIn', ms: 200 },
                { type: 'shake', intensity: 1.5 },
            ],
        };
        const pack = exportCurrentSetup('cue', style, 'My setup');
        expect(pack.appliesTo).toBe('cues');
        expect(pack.baseStyle.effects).toEqual([{ type: 'fadeIn', ms: 200 }]);
        expect(pack.presets[0].effect).toEqual({ type: 'shake', intensity: 1.5 });
        expect(parseTemplatePack(serializeTemplatePack(pack))).toEqual({ ok: true, pack });
    });

    it('exports base scope as a base-targeted pack', () => {
        const pack = exportCurrentSetup('base', defaultTextStyle(), 'My setup');
        expect(pack.appliesTo).toBe('base');
    });
});
