// QA gate t_7ce99109 — i18n + theme + panel-resize sweep (scope items 2-4).
// Chrome stable. Screenshots land in %TEMP%/hermes-shots/qa-ui-regression/.
// Run: node docs/qa/probes/qa_sweep.mjs
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import puppeteer from 'puppeteer-core';

const BASE = 'http://127.0.0.1:8000';
// /editor requires ?project=<id> (added with the F-15 boot-timeout fix); 78 is the
// same seeded id scripts/capture-baseline.mjs defaults to.
const PROJECT_ID = 78;
const CHROME = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const SHOTS = path.join(os.tmpdir(), 'hermes-shots', 'qa-ui-regression');
fs.mkdirSync(SHOTS, { recursive: true });

let pass = 0;
let fail = 0;
const failures = [];
const check = (name, ok, detail = '') => {
    if (ok) pass++;
    else {
        fail++;
        failures.push(`${name}${detail ? ` :: ${detail}` : ''}`);
    }
    console.log(`${ok ? 'PASS' : 'FAIL'} ${name}${detail ? ` :: ${detail}` : ''}`);
};

// --- dictionaries: EN vs ID, so "English visible in ID mode" only flags real leaks ---
const parseDict = (file) => {
    const source = fs.readFileSync(file, 'utf8');
    const out = new Map();
    for (const m of source.matchAll(/'([a-zA-Z0-9._-]+)':\s*'((?:[^'\\]|\\.)*)'/g)) out.set(m[1], m[2]);
    return out;
};
const en = parseDict('resources/js/i18n/en.ts');
const id = parseDict('resources/js/i18n/id.ts');
// A leak = an EN string that ID translates differently but is still rendered.
// A value kept identical in both locales under some *other* key (e.g. the transition
// option 'properties.transition.fade': 'Fade' stays 'Fade' in id.ts, an intentional
// loanword) makes that exact string ambiguous: it can no longer tell a real leak of a
// *different* key (e.g. 'preset.fade': 'Fade' vs id's 'Pudar') apart from the loanword
// rendering correctly elsewhere on the same page. Drop those values rather than flag them.
const sameAcrossLocales = new Set(
    [...en.entries()].filter(([key, value]) => id.get(key) === value).map(([, value]) => value),
);
const leakyEntries = [...en.entries()].filter(
    ([key, value]) => id.has(key) && id.get(key) !== value && value.length > 3 && !sameAcrossLocales.has(value),
);
// Exact text-node match, not a substring-of-joined-page-text match: an EN dictionary
// value like "Speaker" is short enough to also be a substring of unrelated content (a
// speaker's own name "Speaker A") — only a text node that equals the EN value outright
// is a real leak.
const findLeaks = (texts) =>
    leakyEntries.filter(([, value]) => texts.includes(value)).map(([key, value]) => `${key}="${value}"`);

const RAW_KEY_RE =
    /\b(?:shortcut|keymap|dashboard|editor|cues|timeline|preview|properties|inspector|theme|language|cheatsheet|export|palette|status|resize|mock)\.[A-Za-z0-9][A-Za-z0-9._-]*/g;

const browser = await puppeteer.launch({
    executablePath: CHROME,
    headless: 'new',
    args: ['--no-sandbox', '--mute-audio'],
});
process.on('uncaughtException', async (error) => {
    console.error(error);
    await browser.close().catch(() => {});
    process.exit(2);
});

const consoleIssues = [];
// Three GET endpoints 404 by design when there's nothing to report yet: thumbnail (no
// thumbnail generated, see tests/projects.rs::an_old_project_without_a_thumbnail_404s —
// ProjectThumbnail falls back to a placeholder icon), and diarize/transcribe status polls
// before any job has been started (project_diarizations::show / project_transcriptions::show,
// both `.or_abort(404)`). Not real failures. The browser's own "Failed to load resource:
// ... 404" console entry carries no URL in msg.text(), so track these via the response
// instead and net exactly that many generic 404 entries back out below.
let expected404Count = 0;
const page = await browser.newPage();
page.on('response', (response) => {
    if (
        response.status() === 404 &&
        /\/api\/projects\/\d+\/(thumbnail|diarize|transcribe)$/.test(new URL(response.url()).pathname)
    ) {
        expected404Count++;
    }
});
page.on('console', (msg) => {
    const text = msg.text();
    if (msg.type() === 'error' || text.includes('[i18n] missing key')) consoleIssues.push(text);
});
page.on('pageerror', (error) => consoleIssues.push(`pageerror: ${error.message}`));
await page.setViewport({ width: 1600, height: 1000 });

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const shot = async (name) => {
    const file = path.join(SHOTS, `${name}.png`);
    await page.screenshot({ path: file });
    console.log(`  shot: ${file}`);
    return file;
};
const goto = async (route, locale, theme) => {
    // same origin: write the preferences first, then navigate so the app boots with them
    if (locale || theme) {
        try {
            await page.evaluate(
                ([loc, th]) => {
                    if (loc) window.localStorage.setItem('subyourvid.locale', loc);
                    if (th) window.localStorage.setItem('subyourvid.theme', th);
                },
                [locale ?? null, theme ?? null],
            );
        } catch {
            // first navigation: storage not reachable yet, seed below after the first load
        }
    }
    const url = route === '/editor' ? `${route}?project=${PROJECT_ID}` : route;
    let lastError;
    for (let attempt = 0; attempt < 8; attempt++) {
        try {
            await page.goto(BASE + url, { waitUntil: 'networkidle2', timeout: 60000 });
            lastError = null;
            break;
        } catch (error) {
            lastError = error;
            console.log(`  retry ${attempt + 1}/8 after: ${String(error).slice(0, 80)}`);
            await sleep(5000);
        }
    }
    if (lastError) throw lastError;
    await sleep(600);
};
const textScan = () =>
    page.evaluate(() => {
        const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
        const texts = [];
        let node;
        while ((node = walker.nextNode())) {
            const el = node.parentElement;
            if (!el || el.closest('[aria-hidden="true"]')) continue;
            const style = getComputedStyle(el);
            if (style.display === 'none' || style.visibility === 'hidden' || style.opacity === '0') continue;
            const value = node.textContent.trim();
            if (value) texts.push(value);
        }
        return texts;
    });

const contrastAudit = () =>
    page.evaluate(() => {
        const parse = (color) => {
            const m = color.match(/rgba?\(([^)]+)\)/);
            if (!m) return null;
            const parts = m[1].split(',').map(Number);
            return { r: parts[0], g: parts[1], b: parts[2], a: parts.length > 3 ? parts[3] : 1 };
        };
        const lum = ({ r, g, b }) => {
            const f = (c) => {
                const v = c / 255;
                return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
            };
            return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b);
        };
        const ratio = (fg, bg) => {
            const l1 = lum(fg);
            const l2 = lum(bg);
            const [hi, lo] = l1 > l2 ? [l1, l2] : [l2, l1];
            return (hi + 0.05) / (lo + 0.05);
        };
        const blend = (fg, bg) => ({
            r: fg.r * fg.a + bg.r * (1 - fg.a),
            g: fg.g * fg.a + bg.g * (1 - fg.a),
            b: fg.b * fg.a + bg.b * (1 - fg.a),
            a: 1,
        });
        const bgOf = (el) => {
            let current = el;
            let acc = { r: 255, g: 255, b: 255, a: 1 };
            const stack = [];
            while (current) {
                const c = parse(getComputedStyle(current).backgroundColor);
                if (c && c.a > 0) {
                    stack.push(c);
                    if (c.a === 1) break;
                }
                current = current.parentElement;
            }
            for (let i = stack.length - 1; i >= 0; i--) acc = blend(stack[i], acc);
            return acc;
        };
        const results = [];
        const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
        let node;
        while ((node = walker.nextNode())) {
            const el = node.parentElement;
            if (!el || el.closest('[aria-hidden="true"]')) continue;
            const text = node.textContent.trim();
            if (!text) continue;
            const style = getComputedStyle(el);
            if (style.display === 'none' || style.visibility === 'hidden') continue;
            const rect = el.getBoundingClientRect();
            if (rect.width === 0 || rect.height === 0) continue;
            const fg = parse(style.color);
            if (!fg) continue;
            const bg = bgOf(el);
            const effectiveFg = fg.a < 1 ? blend(fg, bg) : fg;
            const size = parseFloat(style.fontSize);
            const weight = Number(style.fontWeight) || 400;
            const large = size >= 24 || (size >= 18.66 && weight >= 700);
            const need = large ? 3 : 4.5;
            const value = ratio(effectiveFg, bg);
            if (value < need) {
                results.push({
                    text: text.slice(0, 60),
                    selector:
                        el.tagName.toLowerCase() +
                        (el.className && typeof el.className === 'string'
                            ? '.' + el.className.split(' ').slice(0, 3).join('.')
                            : ''),
                    color: style.color,
                    bg: `rgb(${Math.round(bg.r)}, ${Math.round(bg.g)}, ${Math.round(bg.b)})`,
                    fontSize: size,
                    ratio: Math.round(value * 100) / 100,
                    need,
                });
            }
        }
        return results;
    });

const waitForPage = async (route) => {
    if (route === '/editor') {
        await page.waitForFunction(
            () => [...document.querySelectorAll('h2')].some((h) => ['Timeline', 'Garis waktu'].includes(h.textContent)),
            {
                timeout: 30000,
            },
        );
        await sleep(400);
    } else {
        await sleep(300);
    }
};

// seed storage on the origin once
await goto('/', 'en', 'light');

// ================= 1. i18n visual sweep =================
for (const route of ['/dashboard', '/editor']) {
    for (const locale of ['en', 'id']) {
        await goto(route, locale, 'light');
        await waitForPage(route);
        const name = `${route === '/dashboard' ? 'dashboard' : 'editor'}-${locale}`;
        const texts = await textScan();
        const joined = texts.join('\n');
        const rawKeys = joined.match(RAW_KEY_RE) ?? [];
        check(`${name}: no raw i18n keys rendered`, rawKeys.length === 0, rawKeys.slice(0, 5).join(', '));
        if (locale === 'id') {
            const leaks = findLeaks(texts);
            check(
                `${name}: no English dictionary strings visible in ID mode`,
                leaks.length === 0,
                leaks.slice(0, 8).join('; '),
            );
        }
        await shot(name);
    }
}

// language toggle on Dashboard: switch + persistence across reload
await goto('/dashboard', 'en', 'light');
const before = await textScan();
const toggled = await page.evaluate(() => {
    const button = [...document.querySelectorAll('button')].find((b) => /Language|Bahasa/.test(b.textContent));
    if (!button) return null;
    button.click();
    return button.textContent;
});
await sleep(300);
const after = await textScan();
check('dashboard: language toggle button found', toggled !== null, String(toggled));
check('dashboard: toggle changes rendered text', JSON.stringify(before) !== JSON.stringify(after));
const storedLocale = await page.evaluate(() => window.localStorage.getItem('subyourvid.locale'));
check('dashboard: toggle persists locale to localStorage', storedLocale === 'id', String(storedLocale));
await page.reload({ waitUntil: 'networkidle2' });
await sleep(600);
const afterReload = await textScan();
check('dashboard: locale survives reload', JSON.stringify(afterReload) === JSON.stringify(after));
await shot('dashboard-id-after-reload');

// editor: language toggle (mock cue texts must re-translate live)
await goto('/editor', 'en', 'light');
await waitForPage('/editor');
const editorEn = await textScan();
await page.evaluate(() => {
    const button = [...document.querySelectorAll('button')].find((b) => /Language|Bahasa/.test(b.textContent));
    button?.click();
});
await sleep(400);
const editorId = await textScan();
check('editor: language toggle changes rendered text', JSON.stringify(editorEn) !== JSON.stringify(editorId));
const editorLeaks = findLeaks(editorId);
check(
    'editor (ID): no English dictionary strings visible',
    editorLeaks.length === 0,
    editorLeaks.slice(0, 8).join('; '),
);
await shot('editor-id-after-toggle');
check(
    'no [i18n] missing key warnings during sweep',
    !consoleIssues.some((c) => c.includes('[i18n] missing key')),
    consoleIssues.filter((c) => c.includes('missing key')).join(' | '),
);

// ================= 2. theme: dark/light on all panels =================
const themeResults = {};
for (const route of ['/dashboard', '/editor']) {
    for (const theme of ['light', 'dark']) {
        await goto(route, 'en', theme);
        await waitForPage(route);
        const dark = await page.evaluate(() => document.documentElement.classList.contains('dark'));
        check(`${route} ${theme}: html.dark class matches`, dark === (theme === 'dark'), `dark=${dark}`);
        const offenders = await contrastAudit();
        themeResults[`${route}-${theme}`] = offenders;
        check(
            `${route} ${theme}: WCAG AA contrast (4.5:1 / 3:1 large) on all visible text`,
            offenders.length === 0,
            offenders
                .slice(0, 6)
                .map((o) => `${o.ratio}:1 "${o.text}" ${o.color} on ${o.bg}`)
                .join(' | '),
        );
        if (offenders.length) {
            console.log(`  contrast offenders (${route} ${theme}):`);
            for (const o of offenders.slice(0, 12))
                console.log(`    ${o.ratio} (need ${o.need}) ${o.selector} "${o.text}" ${o.color} on ${o.bg}`);
        }
        await shot(`${route === '/dashboard' ? 'dashboard' : 'editor'}-theme-${theme}`);
    }
}
// theme persisted after reload: set dark, reload without touching storage
await goto('/editor', 'en', 'dark');
await page.reload({ waitUntil: 'networkidle2' });
await sleep(600);
const stillDark = await page.evaluate(() => document.documentElement.classList.contains('dark'));
const storedTheme = await page.evaluate(() => window.localStorage.getItem('subyourvid.theme'));
check('theme persists after reload', stillDark && storedTheme === 'dark', `dark=${stillDark} stored=${storedTheme}`);

// theme via the toggle button (cycle)
const themeLabel = async () =>
    page.evaluate(
        () => [...document.querySelectorAll('button')].find((b) => /Theme|Tema/.test(b.textContent))?.textContent ?? '',
    );
const label0 = await themeLabel();
await page.evaluate(() =>
    [...document.querySelectorAll('button')].find((b) => /Theme|Tema/.test(b.textContent))?.click(),
);
await sleep(200);
const label1 = await themeLabel();
check('Theme button cycles mode', label0 !== label1, `${label0} -> ${label1}`);
const stored2 = await page.evaluate(() => window.localStorage.getItem('subyourvid.theme'));
check(
    'Theme button persists mode',
    ['light', 'dark', 'system'].includes(stored2) &&
        label1.includes(stored2.charAt(0).toUpperCase() + stored2.slice(1)),
    `stored=${stored2} label=${label1}`,
);

// ================= 3. panel resize persistence =================
await goto('/editor', 'en', 'light');
await waitForPage('/editor');
const sizesNow = () =>
    page.evaluate(() => {
        const section = [...document.querySelectorAll('section')].find(
            (s) => s.querySelector('h2')?.textContent === 'Cues',
        );
        const preview = [...document.querySelectorAll('section')].find(
            (s) => s.querySelector('h2')?.textContent === 'Preview',
        );
        const props = [...document.querySelectorAll('section')].find(
            (s) => s.querySelector('h2')?.textContent === 'Properties',
        );
        return {
            cueWidth: section?.parentElement?.getBoundingClientRect().width ?? 0,
            previewHeight: preview?.getBoundingClientRect().height ?? 0,
            propertiesWidth: props?.getBoundingClientRect().width ?? 0,
        };
    });
const dragHandle = async (label, dx, dy) => {
    const box = await page.evaluate((l) => {
        const handle = document.querySelector(`[role="separator"][aria-label="${l}"]`);
        if (!handle) return null;
        const r = handle.getBoundingClientRect();
        return { x: r.x + r.width / 2, y: r.y + r.height / 2 };
    }, label);
    if (!box) return false;
    await page.mouse.move(box.x, box.y);
    await page.mouse.down();
    for (let i = 1; i <= 5; i++) await page.mouse.move(box.x + (dx * i) / 5, box.y + (dy * i) / 5);
    await page.mouse.up();
    await sleep(150);
    return true;
};
const s0 = await sizesNow();
const draggedCue = await dragHandle('Resize cue list', 60, 0);
const s1 = await sizesNow();
check(
    'cue list handle drag changes width',
    draggedCue && s1.cueWidth > s0.cueWidth + 30,
    `${s0.cueWidth} -> ${s1.cueWidth}`,
);
const draggedProps = await dragHandle('Resize properties', -60, 0);
const s2 = await sizesNow();
check(
    'properties handle drag changes width',
    draggedProps && Math.abs(s2.propertiesWidth - s1.propertiesWidth) > 30,
    `${s1.propertiesWidth} -> ${s2.propertiesWidth}`,
);
const draggedPrev = await dragHandle('Resize preview', 0, 60);
const s3 = await sizesNow();
check(
    'preview handle drag changes height',
    draggedPrev && s3.previewHeight > s2.previewHeight + 30,
    `${s2.previewHeight} -> ${s3.previewHeight}`,
);
const storedPanels = await page.evaluate(() => window.localStorage.getItem('subyourvid.panels'));
let parsedPanels = null;
try {
    parsedPanels = JSON.parse(storedPanels ?? 'null');
} catch {
    parsedPanels = null;
}
check('panel sizes persisted to localStorage["subyourvid.panels"]', !!parsedPanels, String(storedPanels));
await page.reload({ waitUntil: 'networkidle2' });
await waitForPage('/editor');
const s4 = await sizesNow();
check(
    'panel sizes restored after reload',
    Math.abs(s4.cueWidth - s3.cueWidth) < 5 &&
        Math.abs(s4.propertiesWidth - s3.propertiesWidth) < 5 &&
        Math.abs(s4.previewHeight - s3.previewHeight) < 5,
    JSON.stringify({ before: s3, after: s4 }),
);
// clamping: absurd stored values must clamp into range
await page.evaluate(() =>
    window.localStorage.setItem(
        'subyourvid.panels',
        JSON.stringify({ cueWidth: 9999, propertiesWidth: 1, previewHeight: -50 }),
    ),
);
await page.reload({ waitUntil: 'networkidle2' });
await waitForPage('/editor');
const s5 = await sizesNow();
check(
    'stored panel sizes clamp into valid range',
    s5.cueWidth <= 485 && s5.propertiesWidth >= 215 && s5.previewHeight >= 155,
    JSON.stringify(s5),
);
// corrupt JSON must fall back to defaults
await page.evaluate(() => window.localStorage.setItem('subyourvid.panels', '{not json'));
await page.reload({ waitUntil: 'networkidle2' });
await waitForPage('/editor');
const s6 = await sizesNow();
check(
    'corrupt panel storage falls back to defaults',
    Math.abs(s6.cueWidth - 260) < 15 &&
        Math.abs(s6.propertiesWidth - 300) < 15 &&
        Math.abs(s6.previewHeight - 320) < 15,
    JSON.stringify(s6),
);

// ================= 4. newly landed surfaces =================
// Speaker tracks, templates/transitions, properties collapse groups, the
// speakers/transcribe/export dialogs, the cue context menu, and the command
// palette all landed after the 2026-12-09 i18n/contrast gate and were never
// exercised by sections 1-3 (those only visit the default dashboard/editor
// view). See ui-audit.md F-20/F-23.
const surfaceI18n = async (name, locale) => {
    const texts = await textScan();
    const joined = texts.join('\n');
    const rawKeys = joined.match(RAW_KEY_RE) ?? [];
    check(`${name} (${locale}): no raw i18n keys rendered`, rawKeys.length === 0, rawKeys.slice(0, 5).join(', '));
    if (locale === 'id') {
        const leaks = findLeaks(texts);
        check(`${name} (id): no English dictionary strings visible`, leaks.length === 0, leaks.slice(0, 8).join('; '));
    }
};
const surfaceContrast = async (name, theme) => {
    const offenders = await contrastAudit();
    check(
        `${name} (${theme}): WCAG AA contrast on all visible text`,
        offenders.length === 0,
        offenders
            .slice(0, 6)
            .map((o) => `${o.ratio}:1 "${o.text}" ${o.color} on ${o.bg}`)
            .join(' | '),
    );
};

for (const [locale, theme] of [
    ['en', 'light'],
    ['id', 'dark'],
]) {
    await goto('/editor', locale, theme);
    await waitForPage('/editor');

    // Properties panel: selecting a cue reveals templates/transitions/speaker-style/collapse groups.
    const hasCue = await page.evaluate(() => {
        const bar = document.querySelector('[data-cue-bar]');
        if (!(bar instanceof HTMLElement)) return false;
        bar.click();
        return true;
    });
    check(`properties panel (${locale}/${theme}): cue bar found and selectable`, hasCue);
    await sleep(200);
    await surfaceI18n('properties-panel', locale);
    await surfaceContrast('properties-panel', theme);
    await shot(`properties-panel-${locale}-${theme}`);

    // Cue context menu: right-click the selected cue bar.
    const cueBox = await page.evaluate(() => {
        const bar = document.querySelector('[data-cue-bar]');
        if (!bar) return null;
        const r = bar.getBoundingClientRect();
        return { x: r.x + r.width / 2, y: r.y + r.height / 2 };
    });
    if (cueBox) {
        await page.mouse.click(cueBox.x, cueBox.y, { button: 'right' });
        await sleep(150);
        const menuOpen = await page.evaluate(() => !!document.querySelector('[data-context-menu]'));
        check(`context menu (${locale}/${theme}): opens on right-click`, menuOpen);
        await surfaceI18n('context-menu', locale);
        await surfaceContrast('context-menu', theme);
        await shot(`context-menu-${locale}-${theme}`);
        await page.keyboard.press('Escape');
        await sleep(150);
    } else {
        check(`context menu (${locale}/${theme}): opens on right-click`, false, 'no cue bar found');
    }

    // Speakers dialog.
    const speakersOpened = await page.evaluate(() => {
        const button = document.querySelector('[data-speakers-open]');
        if (!(button instanceof HTMLElement)) return false;
        button.click();
        return true;
    });
    await sleep(200);
    check(`speakers dialog (${locale}/${theme}): opens`, speakersOpened);
    await surfaceI18n('speakers-dialog', locale);
    await surfaceContrast('speakers-dialog', theme);
    await shot(`speakers-dialog-${locale}-${theme}`);
    await page.evaluate(() => {
        const button = document.querySelector('[data-speakers-close]');
        if (button instanceof HTMLElement) button.click();
    });
    await sleep(150);

    // Transcribe dialog (not on the shared Escape listener — close via its own header button).
    const transcribeOpened = await page.evaluate(() => {
        const button = [...document.querySelectorAll('button')].find((b) =>
            /Auto-subtitle|Subjudul otomatis/.test(b.textContent ?? ''),
        );
        if (!button) return false;
        button.click();
        return true;
    });
    await sleep(200);
    check(`transcribe dialog (${locale}/${theme}): opens`, transcribeOpened);
    await surfaceI18n('transcribe-dialog', locale);
    await surfaceContrast('transcribe-dialog', theme);
    await shot(`transcribe-dialog-${locale}-${theme}`);
    await page.evaluate(() => {
        const button = document.querySelector('[role="dialog"] button');
        if (button instanceof HTMLElement) button.click();
    });
    await sleep(150);

    // Export dialog (Ctrl+E).
    await page.keyboard.down('Control');
    await page.keyboard.press('E');
    await page.keyboard.up('Control');
    await sleep(200);
    const exportOpened = await page.evaluate(() => !!document.querySelector('[role="dialog"]'));
    check(`export dialog (${locale}/${theme}): opens via Ctrl+E`, exportOpened);
    await surfaceI18n('export-dialog', locale);
    await surfaceContrast('export-dialog', theme);
    await shot(`export-dialog-${locale}-${theme}`);
    await page.keyboard.press('Escape');
    await sleep(150);

    // Command palette (Ctrl+K) — must show a real command list, not the old F-1 stub.
    await page.keyboard.down('Control');
    await page.keyboard.press('K');
    await page.keyboard.up('Control');
    await sleep(200);
    const commandCount = await page.evaluate(() => document.querySelectorAll('[data-palette-command]').length);
    check(
        `command palette (${locale}/${theme}): lists real commands, not a stub`,
        commandCount > 0,
        `${commandCount} commands`,
    );
    await surfaceI18n('command-palette', locale);
    await surfaceContrast('command-palette', theme);
    await shot(`command-palette-${locale}-${theme}`);
    await page.keyboard.press('Escape');
    await sleep(150);
}

// ================= console =================
const genericResourceFailures = consoleIssues.filter((c) => c.includes('Failed to load resource') && c.includes('404'));
const unexplainedConsoleIssues = consoleIssues.length - Math.min(expected404Count, genericResourceFailures.length);
check('no console errors during sweep', unexplainedConsoleIssues === 0, consoleIssues.slice(0, 6).join(' | '));

console.log('\nCONTRAST SUMMARY');
for (const [k, v] of Object.entries(themeResults)) console.log(`  ${k}: ${v.length} offenders`);
console.log(`\nRESULT ${pass} passed, ${fail} failed`);
if (failures.length) console.log('FAILURES:\n- ' + failures.join('\n- '));
console.log(`screenshots: ${SHOTS}`);
await browser.close();
process.exit(fail > 0 ? 1 : 0);
