import { readFileSync } from 'node:fs';
import { renderToString } from 'react-dom/server';
import { describe, expect, it } from 'vitest';

import { ImportPreviewDialog, SubtitleImportDialog, TemplatesSection } from './TemplatesSection';
import { en } from '../../i18n/en';
import { defaultTextStyle } from '../../../../lib/style';
import { builtinTemplatePacks, parsePrfpset, type TemplatePack } from '../../lib/templates';

const noop = () => {};

function sectionHtml(): string {
    return renderToString(
        <TemplatesSection scope="base" resolved={defaultTextStyle()} onApply={noop} onImportCues={noop} />,
    );
}

describe('<TemplatesSection> grid', () => {
    it('renders every built-in pack with its localized name, Apply button, and preset chips', () => {
        const html = sectionHtml();
        for (const { id, pack } of builtinTemplatePacks()) {
            expect(html, id).toContain(`data-template="${id}"`);
            expect(html, `name ${id}`).toContain(en[`template.pack.${id}` as keyof typeof en]);
            expect(html, `desc ${id}`).toContain(en[`template.pack.${id}.desc` as keyof typeof en]);
            expect(html, `apply ${id}`).toContain(`data-template-apply="${id}"`);
            for (const preset of pack.presets) {
                expect(html, `preset ${id}:${preset.id}`).toContain(`data-template-preset="${id}:${preset.id}"`);
            }
        }
    });

    it('renders the import file picker and export button', () => {
        const html = sectionHtml();
        expect(html).toContain('data-template-import=');
        expect(html).toContain('accept=".syvt.json,.prfpset,.srt,.ass,.ssa,.prproj"');
        expect(html).toContain('data-template-export=');
    });

    it('renders a save-as-template toggle, collapsed until clicked', () => {
        const html = sectionHtml();
        expect(html).toContain('data-template-save-toggle');
        expect(html).toContain(en['template.save']);
        expect(html).not.toContain('data-template-save-name');
        expect(html).not.toContain('data-template-save-confirm');
    });
});

describe('<ImportPreviewDialog>', () => {
    const prfpset = parsePrfpset(readFileSync('tests/fixtures/prfpset-transform.prfpset', 'utf8'));

    it('shows the preview with mapped transitions and the unmapped report before applying', () => {
        expect(prfpset.ok).toBe(true);
        if (!prfpset.ok) return;
        const html = renderToString(
            <ImportPreviewDialog
                preview={{ pack: prfpset.pack, unmapped: prfpset.unmapped }}
                error={null}
                onApply={noop}
                onClose={noop}
            />,
        );
        expect(html).toContain('data-template-mapped-in');
        expect(html).toContain('data-template-mapped-out');
        expect(html).toContain(en['template.dialog.unmapped'].replace('{list}', 'Position (X), Scale (X), Rotation'));
        expect(html).toContain('data-template-dialog-apply');
    });

    it('uses the shared button classes (visible focus ring) for apply/cancel', () => {
        const html = renderToString(
            <ImportPreviewDialog
                preview={{ pack: builtinTemplatePacks()[0].pack, unmapped: [] }}
                error={null}
                onApply={noop}
                onClose={noop}
            />,
        );
        expect(html).toContain('focus-visible:ring-2');
    });

    it('shows the bilingual unsupported error with a link to docs, and no apply button', () => {
        const html = renderToString(
            <ImportPreviewDialog preview={null} error="template.error.unsupported" onApply={noop} onClose={noop} />,
        );
        expect(html).toContain(en['template.error.unsupported']);
        expect(html).toContain('docs/templates.md');
        expect(html).not.toContain('data-template-dialog-apply');
    });

    it('renders nothing without a preview or error', () => {
        const html = renderToString(<ImportPreviewDialog preview={null} error={null} onApply={noop} onClose={noop} />);
        expect(html).toBe('');
    });
});

describe('<SubtitleImportDialog>', () => {
    const cues = [
        { startMs: 0, endMs: 1000, text: 'Satu' },
        { startMs: 1000, endMs: 2000, text: 'Dua baris\ntiga' },
    ];

    it('shows cue count, first lines, and the replace warning before applying', () => {
        const html = renderToString(
            <SubtitleImportDialog
                preview={{ cues, warnings: [{ key: 'import.warn.skipped', params: { count: 1 } }] }}
                error={null}
                onApply={noop}
                onClose={noop}
            />,
        );
        expect(html).toContain(en['import.cues.count'].replace('{count}', '2'));
        expect(html).toContain('data-import-cues-preview');
        expect(html).toContain('Satu');
        expect(html).toContain('Dua baris');
        expect(html).not.toContain('tiga'); // preview shows each cue's first line only
        expect(html).toContain(en['import.warn.skipped'].replace('{count}', '1'));
        expect(html).toContain(en['import.cues.replace']);
        expect(html).toContain('data-import-cues-apply');
        expect(html).toContain('data-import-cues-cancel');
        expect(html).toContain('focus-visible:ring-2');
    });

    it('shows the bilingual error naming what was found/expected, and no apply button', () => {
        const html = renderToString(
            <SubtitleImportDialog
                preview={null}
                error={{ key: 'import.error.prproj.root', params: { found: 'html' } }}
                onApply={noop}
                onClose={noop}
            />,
        );
        expect(html).toContain(
            en['import.error.prproj.root'].replace('{found}', 'html').replaceAll('<', '&lt;').replaceAll('>', '&gt;'),
        );
        expect(html).toContain('data-import-cues-error');
        expect(html).not.toContain('data-import-cues-apply');
    });

    it('renders nothing without a preview or error', () => {
        const html = renderToString(<SubtitleImportDialog preview={null} error={null} onApply={noop} onClose={noop} />);
        expect(html).toBe('');
    });
});

describe('user template packs', () => {
    it('the preview renders a user pack own name/description strings from the file', () => {
        const pack: TemplatePack = {
            ...builtinTemplatePacks()[0].pack,
            name: 'My Pack',
            description: 'custom',
        };
        const html = renderToString(
            <ImportPreviewDialog preview={{ pack, unmapped: [] }} error={null} onApply={noop} onClose={noop} />,
        );
        expect(html).toContain('My Pack');
        expect(html).toContain('custom');
    });
});
