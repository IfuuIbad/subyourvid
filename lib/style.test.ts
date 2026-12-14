import { describe, expect, it } from 'vitest';

import { baseFixture, overrideFixture, resolvedFixture } from './style-fixture';
import { builtinPresets, isCueStyleEmpty, resolve, rgbaFromHex, rgbaToHex, type CueStyle, type Rgba } from './style';

describe('resolve() overlay parity', () => {
    it('overlays only set fields, matching the Rust cue_style_overlays_only_set_fields fixture', () => {
        expect(resolve(overrideFixture, baseFixture)).toEqual(resolvedFixture);
    });

    it('inherits every field from base when the override is empty or missing', () => {
        expect(resolve(undefined, baseFixture)).toEqual(baseFixture);
        expect(resolve({}, baseFixture)).toEqual(baseFixture);
    });

    it('isCueStyleEmpty mirrors Rust CueStyle::is_empty', () => {
        expect(isCueStyleEmpty(undefined)).toBe(true);
        expect(isCueStyleEmpty({})).toBe(true);
        expect(isCueStyleEmpty(overrideFixture)).toBe(false);
    });

    it('cascades position like every other optional field: override wins, else base, else absent', () => {
        expect(resolve({ position: { x: 0.2, y: 0.8 } }, baseFixture).position).toEqual({ x: 0.2, y: 0.8 });
        expect(resolve({}, { ...baseFixture, position: { x: 0.5, y: 0.5 } }).position).toEqual({ x: 0.5, y: 0.5 });
        expect(resolve(undefined, baseFixture).position).toBeUndefined();
    });

    it('cascades scale/rotation/opacity: override wins, else base', () => {
        const base = { ...baseFixture, scale: 1.5, rotation: 10, opacity: 0.8 };
        expect(resolve(undefined, base)).toMatchObject({ scale: 1.5, rotation: 10, opacity: 0.8 });
        const resolved = resolve({ scale: 0.5 }, base);
        expect(resolved.scale).toBe(0.5);
        expect(resolved.rotation).toBe(10);
        expect(resolved.opacity).toBe(0.8);
    });
});

describe('serialization parity', () => {
    it('serializes camelCase with unset fields omitted, exactly like Rust serde', () => {
        const override: CueStyle = {
            fontSize: 64,
            primaryColor: { red: 255, green: 0, blue: 0, alpha: 255 },
        };
        expect(JSON.parse(JSON.stringify(override))).toEqual(overrideFixture);
    });

    it('exposes builtin presets with the Rust builtin_presets ids', () => {
        expect(builtinPresets().map((preset) => preset.id)).toEqual([
            'default',
            'bold-yellow',
            'tiktok',
            'soft-glow',
            'shake',
            'laugh',
            'angry',
            'pop',
            'glow',
            'karaoke',
            'blink',
            'fade',
            'mrbeast',
            'karaoke-pop',
            'neon-glow',
        ]);
    });

    it('keeps the catalog complete: named presets, at most one motion effect each', () => {
        for (const preset of builtinPresets()) {
            expect(preset.id, 'id slug').toMatch(/^[a-z][a-z-]*$/);
            expect(preset.name.trim(), `${preset.id} name`).not.toBe('');
            expect(preset.style.fontSize).toBeGreaterThan(0);
            const motion = preset.style.effects.filter((effect) =>
                ['shake', 'pop', 'wobble', 'karaoke', 'blink', 'wordBounce', 'wordGlow'].includes(effect.type),
            );
            expect(motion.length, `${preset.id} one-motion rule`).toBeLessThanOrEqual(1);
        }
    });
});

describe('hex <-> rgba helpers', () => {
    it('parses CSS hex forms like Rust Rgba::from_hex', () => {
        const white: Rgba = { red: 255, green: 255, blue: 255, alpha: 255 };
        expect(rgbaFromHex('#fff')).toEqual(white);
        expect(rgbaFromHex('#ffffffff')).toEqual(white);
        expect(rgbaFromHex('#ff000080')).toEqual({ red: 255, green: 0, blue: 0, alpha: 128 });
        expect(rgbaFromHex('#f00a')).toEqual({ red: 255, green: 0, blue: 0, alpha: 170 });
        expect(rgbaFromHex('fff')).toBeNull();
        expect(rgbaFromHex('#gg0000')).toBeNull();
        expect(rgbaFromHex('#12345')).toBeNull();
    });

    it('round-trips through rgbaToHex like Rust to_hex', () => {
        const color: Rgba = { red: 18, green: 200, blue: 90, alpha: 255 };
        expect(rgbaToHex(color)).toBe('#12c85aff');
        expect(rgbaFromHex(rgbaToHex(color))).toEqual(color);
    });
});
