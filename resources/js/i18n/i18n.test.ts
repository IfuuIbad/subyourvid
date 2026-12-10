import { describe, expect, it } from 'vitest';

import { builtinPresets } from '../../../lib/style';
import { builtinTemplatePacks } from '../lib/templates';
import { en } from './en';
import { id } from './id';
import { getLocale, setLocale, t, type MessageKey } from './index';

function placeholders(text: string): string[] {
    return [...text.matchAll(/\{(\w+)\}/g)].map((match) => match[1]).sort();
}

describe('i18n dictionaries', () => {
    it('have identical key sets in en and id', () => {
        expect(Object.keys(id).sort()).toEqual(Object.keys(en).sort());
    });

    it('have no empty values', () => {
        for (const [locale, dict] of Object.entries({ en, id })) {
            for (const [key, value] of Object.entries(dict)) {
                expect(value.trim(), `${locale}.${key}`).not.toBe('');
            }
        }
    });

    it('keep the same interpolation placeholders in every translation', () => {
        for (const key of Object.keys(en) as Array<keyof typeof en>) {
            expect(placeholders(id[key]), key).toEqual(placeholders(en[key]));
        }
    });

    it('has a label and description key for every built-in style preset in both locales', () => {
        for (const preset of builtinPresets()) {
            for (const suffix of ['', '.desc']) {
                const key = `preset.${preset.id}${suffix}` as MessageKey;
                expect(en[key], `en ${key}`).toBeTruthy();
                expect(id[key], `id ${key}`).toBeTruthy();
            }
        }
    });

    it('has a label and description key for every built-in template pack in both locales', () => {
        for (const { id: packId } of builtinTemplatePacks()) {
            for (const suffix of ['', '.desc']) {
                const key = `template.pack.${packId}${suffix}` as MessageKey;
                expect(en[key], `en ${key}`).toBeTruthy();
                expect(id[key], `id ${key}`).toBeTruthy();
            }
        }
    });
});

describe('t()', () => {
    it('switches translations live and interpolates variables', () => {
        setLocale('en');
        expect(getLocale()).toBe('en');
        expect(t('dashboard.count', { count: 3 })).toBe('3 projects');

        setLocale('id');
        expect(getLocale()).toBe('id');
        expect(t('dashboard.count', { count: 3 })).toBe('3 proyek');

        setLocale('en');
    });

    it('returns the key for unknown lookups', () => {
        expect(t('nope.missing' as MessageKey)).toBe('nope.missing');
    });
});
