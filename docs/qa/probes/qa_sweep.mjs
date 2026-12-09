// QA gate t_7ce99109 — i18n + theme + panel-resize sweep (scope items 2-4).
// Chrome stable. Screenshots land in %TEMP%/hermes-shots/qa-ui-regression/.
// Run: node docs/qa/probes/qa_sweep.mjs
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import puppeteer from 'puppeteer-core';

const BASE = 'http://127.0.0.1:8000';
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
const leakyEntries = [...en.entries()].filter(
    ([key, value]) => id.has(key) && id.get(key) !== value && value.length > 3,
);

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
const page = await browser.newPage();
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
    let lastError;
    for (let attempt = 0; attempt < 8; attempt++) {
        try {
            await page.goto(BASE + route, { waitUntil: 'networkidle2', timeout: 60000 });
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
            if (!el) continue;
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
            if (!el) continue;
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
            const leaks = leakyEntries
                .filter(([, value]) => joined.includes(value))
                .map(([key, value]) => `${key}="${value}"`);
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
const editorLeaks = leakyEntries
    .filter(([, value]) => editorId.join('\n').includes(value))
    .map(([key, value]) => `${key}="${value}"`);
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

// ================= console =================
check('no console errors during sweep', consoleIssues.length === 0, consoleIssues.slice(0, 6).join(' | '));

console.log('\nCONTRAST SUMMARY');
for (const [k, v] of Object.entries(themeResults)) console.log(`  ${k}: ${v.length} offenders`);
console.log(`\nRESULT ${pass} passed, ${fail} failed`);
if (failures.length) console.log('FAILURES:\n- ' + failures.join('\n- '));
console.log(`screenshots: ${SHOTS}`);
await browser.close();
process.exit(fail > 0 ? 1 : 0);
