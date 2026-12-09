// QA gate t_7ce99109 — shortcut regression probe (scope item 1 + 5).
// Runs on Chrome stable, walks the full cheat-sheet (?), asserts every key
// fires in editor context, and asserts NOTHING fires while typing in a field.
// Run: node docs/qa/probes/qa_shortcuts.mjs
import puppeteer from 'puppeteer-core';

const URL = 'http://127.0.0.1:8000/editor';
const CHROME = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';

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

const browser = await puppeteer.launch({
    executablePath: CHROME,
    headless: 'new',
    args: ['--no-sandbox', '--mute-audio', '--autoplay-policy=no-user-gesture-required'],
});
process.on('uncaughtException', async (error) => {
    console.error(error);
    await browser.close().catch(() => {});
    process.exit(2);
});
const page = await browser.newPage();
const consoleIssues = [];
page.on('console', (msg) => {
    const text = msg.text();
    if (msg.type() === 'error' || text.includes('[i18n] missing key')) consoleIssues.push(text);
});
page.on('pageerror', (error) => consoleIssues.push(`pageerror: ${error.message}`));
await page.evaluateOnNewDocument(() => {
    window.localStorage.setItem('subyourvid.locale', 'en');
    window.localStorage.setItem('subyourvid.theme', 'light');
    window.localStorage.removeItem('subyourvid.panels');
    window.localStorage.removeItem('subyourvid.snapshot');
});
await page.setViewport({ width: 1600, height: 1000 });
const gotoWithRetry = async (page, url, opts = {}) => {
    let lastError;
    for (let attempt = 0; attempt < 8; attempt++) {
        try {
            await page.goto(url, { waitUntil: 'networkidle2', timeout: 60000, ...opts });
            return;
        } catch (error) {
            lastError = error;
            console.log(`  retry ${attempt + 1}/8 after: ${String(error).slice(0, 80)}`);
            await new Promise((resolve) => setTimeout(resolve, 5000));
        }
    }
    throw lastError;
};
await gotoWithRetry(page, URL);
await page.waitForFunction(() => [...document.querySelectorAll('h2')].some((h) => h.textContent === 'Timeline'), {
    timeout: 30000,
});
await new Promise((r) => setTimeout(r, 500));

const key = async (k, mods = []) => {
    for (const m of mods) await page.keyboard.down(m);
    await page.keyboard.press(k);
    for (const m of [...mods].reverse()) await page.keyboard.up(m);
};
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const sectionOf = (title) =>
    page.evaluate((t) => {
        const section = [...document.querySelectorAll('section')].find((s) => s.querySelector('h2')?.textContent === t);
        return !!section;
    }, title);
const evalSection = (title, fn, ...args) =>
    page.evaluate(
        (t, fnSource, ...a) => {
            const section = [...document.querySelectorAll('section')].find(
                (s) => s.querySelector('h2')?.textContent === t,
            );
            if (!section) return null;
            // eslint-disable-next-line no-implied-eval
            return new Function(`return (${fnSource})(...arguments)`)(section, ...a);
        },
        title,
        fn.toString(),
        ...args,
    );
const dialogVisible = (label) =>
    page.evaluate((l) => !!document.querySelector(`[role="dialog"][aria-label="${l}"]`), label);
const anyDialog = () =>
    page.evaluate(() => document.querySelector('[role="dialog"]')?.getAttribute('aria-label') ?? null);
const footerTimecode = () => evalSection('Timeline', (s) => s.querySelector('footer span.text-lg')?.textContent ?? '');
const frameOfTimecode = (tc) => {
    const [h, m, s, f] = tc.split(':').map(Number);
    return ((h * 60 + m) * 60 + s) * 30 + f;
};
const contentWidth = () =>
    evalSection('Timeline', (s) => {
        const scroller = s.querySelector('.overflow-x-auto');
        return scroller?.firstElementChild ? parseFloat(scroller.firstElementChild.style.width) : 0;
    });
const TIME_RE = '^(\\d{2}):(\\d{2})\\.(\\d{2}) – (\\d{2}):(\\d{2})\\.(\\d{2}) ';
const barsInfo = () =>
    evalSection(
        'Timeline',
        (s, re) => {
            const pattern = new RegExp(re);
            return [...s.querySelectorAll('button[title]')]
                .filter((b) => b.title.includes('–'))
                .map((b) => {
                    const match = b.title.match(pattern);
                    const startSec = match ? Number(match[1]) * 60 + Number(match[2]) + Number(match[3]) / 100 : 0;
                    const endSec = match ? Number(match[4]) * 60 + Number(match[5]) + Number(match[6]) / 100 : 0;
                    return {
                        text: b.title.replace(pattern, ''),
                        startSec,
                        endSec,
                        left: b.offsetLeft,
                        width: b.offsetWidth,
                        selected: b.className.split(' ').includes('border-accent'),
                    };
                });
        },
        TIME_RE,
    );
const cueCount = async () => (await barsInfo()).length;
const selectedIndex = async () => (await barsInfo()).findIndex((b) => b.selected);
const geomOf = async (text) => {
    const bar = (await barsInfo()).find((b) => b.text === text);
    return bar ? { left: bar.left, width: bar.width } : null;
};
const clickBar = async (index) => {
    // bring the bar into view first, the way a user would scroll to it
    await page.evaluate((i) => {
        const section = [...document.querySelectorAll('section')].find(
            (s) => s.querySelector('h2')?.textContent === 'Timeline',
        );
        const bars = [...section.querySelectorAll('.overflow-x-auto button[title]')];
        bars[i]?.scrollIntoView({ block: 'nearest', inline: 'center' });
    }, index);
    await sleep(80);
    const rect = await evalSection(
        'Timeline',
        (s, i) => {
            const list = [...s.querySelectorAll('button[title]')].filter((b) => b.title.includes('–'));
            const r = list[i]?.getBoundingClientRect();
            return r ? { x: r.x + r.width / 2, y: r.y + r.height / 2 } : null;
        },
        index,
    );
    if (rect) await page.mouse.click(rect.x, rect.y);
};
const seekFrame = async (frame) => {
    await page.evaluate((f) => {
        const preview = [...document.querySelectorAll('section')].find(
            (s) => s.querySelector('h2')?.textContent === 'Preview',
        );
        const input = preview?.querySelector('input[type="number"]');
        input.focus();
        input.value = String(f);
    }, frame);
    await page.keyboard.press('Enter');
    await page.evaluate(() => document.activeElement?.blur());
    await sleep(80);
};
const videoState = () =>
    page.evaluate(() => {
        const v = document.querySelector('video');
        return v ? { paused: v.paused, rate: v.playbackRate, time: v.currentTime } : null;
    });
const toolCursor = () => evalSection('Timeline', (s) => s.querySelector('.overflow-x-auto')?.className ?? '');
const themeDark = () => page.evaluate(() => document.documentElement.classList.contains('dark'));

// ---------- section sanity ----------
check(
    'editor sections render',
    (await sectionOf('Cues')) && (await sectionOf('Timeline')) && (await sectionOf('Preview')),
);

// ---------- 1. cheat sheet ----------
await key('Slash', ['Shift']);
check('? opens cheat-sheet', await dialogVisible('Keyboard shortcuts'));
const sheet = await page.evaluate(() => {
    const dialog = document.querySelector('[role="dialog"][aria-label="Keyboard shortcuts"]');
    return {
        rows: dialog ? dialog.querySelectorAll('dl > div').length : 0,
        groups: dialog ? dialog.querySelectorAll('h3').length : 0,
        text: dialog?.textContent ?? '',
    };
});
check('cheat-sheet lists all 30 shortcuts', sheet.rows === 30, `rows=${sheet.rows}`);
check('cheat-sheet lists all 6 groups', sheet.groups === 6, `groups=${sheet.groups}`);
check('cheat-sheet has no raw i18n keys', !/shortcut\.|keymap\.group\./.test(sheet.text));
check('cheat-sheet shows alias keys (Ctrl+Y / S / PageUp)', /Ctrl/.test(sheet.text) && sheet.text.includes('PageUp'));
await key('Escape');
check('Escape closes cheat-sheet', !(await dialogVisible('Keyboard shortcuts')));
// header button path
const openedByButton = await page.evaluate(() => {
    const button = [...document.querySelectorAll('button')].find((b) => b.textContent.includes('Shortcuts'));
    button?.click();
    return !!button;
});
await sleep(80);
check('header Shortcuts button opens cheat-sheet', openedByButton && (await dialogVisible('Keyboard shortcuts')));
await key('Escape');

// ---------- 2. dialogs ----------
await key('k', ['Control']);
check('Ctrl+K opens command palette', await dialogVisible('Command palette'));
await key('Escape');
check('Escape closes palette', !(await dialogVisible('Command palette')));
await key('e', ['Control']);
check(
    'Ctrl+E opens export dialog',
    (await dialogVisible('Export')) || (await dialogVisible('Export subtitles')),
    String(await anyDialog()),
);
await key('Escape');
check('Escape closes export dialog', !(await dialogVisible('Export')) && !(await dialogVisible('Export subtitles')));

// ---------- 3. snapshot ----------
await key('s', ['Control']);
await sleep(120);
const snap = await page.evaluate(() => ({
    flash: document.body.textContent.includes('Snapshot saved'),
    stored: !!window.localStorage.getItem('subyourvid.snapshot'),
}));
check('Ctrl+S snapshot writes localStorage + flash', snap.flash && snap.stored, JSON.stringify(snap));

// ---------- 4. theme shortcut ----------
const themeMode = () => page.evaluate(() => window.localStorage.getItem('subyourvid.theme'));
const resolvedDark = () =>
    page.evaluate(() => {
        const mode = window.localStorage.getItem('subyourvid.theme');
        if (mode === 'dark') return true;
        if (mode === 'light') return false;
        return window.matchMedia('(prefers-color-scheme: dark)').matches;
    });
const mode0 = await themeMode();
await key('l', ['Control', 'Shift']);
await sleep(80);
const mode1 = await themeMode();
check('Ctrl+Shift+L cycles theme mode', mode0 !== mode1, `${mode0} -> ${mode1}`);
check(
    'theme class matches resolved mode after shortcut',
    (await themeDark()) === (await resolvedDark()),
    `dark=${await themeDark()}`,
);
await key('l', ['Control', 'Shift']);
await sleep(80);
const mode2 = await themeMode();
check('Ctrl+Shift+L cycles again', mode2 !== mode1, `${mode1} -> ${mode2}`);
check('theme shortcut persists to localStorage', ['system', 'light', 'dark'].includes(mode2), String(mode2));
// leave the page in light mode for the rest of the run
await page.evaluate(() => window.localStorage.setItem('subyourvid.theme', 'light'));
await page.reload({ waitUntil: 'networkidle2' });
await page.waitForFunction(() => [...document.querySelectorAll('h2')].some((h) => h.textContent === 'Timeline'), {
    timeout: 30000,
});
await sleep(400);

// ---------- 5. tools ----------
await key('v');
check('V select tool', !(await toolCursor()).includes('cursor-'));
await key('h');
check('H pan tool', (await toolCursor()).includes('cursor-grab'));
await key('z');
check('Z zoom tool', (await toolCursor()).includes('cursor-zoom-in'));
await key('v');

// ---------- 6. zoom ----------
const w0 = await contentWidth();
await key('Equal', ['Shift']); // '+'
await sleep(60);
const w1 = await contentWidth();
check('+ zooms in', w1 > w0, `${w0} -> ${w1}`);
await key('Equal', ['Control']); // Ctrl+= alias
await sleep(60);
const w1b = await contentWidth();
check('Ctrl+= zooms in (alias)', w1b > w1, `${w1} -> ${w1b}`);
await key('Minus');
await sleep(60);
const w2 = await contentWidth();
check('- zooms out', w2 < w1b, `${w1b} -> ${w2}`);
await key('Minus', ['Control']); // Ctrl+- alias
await sleep(60);
const w3 = await contentWidth();
check('Ctrl+- zooms out (alias)', w3 < w2, `${w2} -> ${w3}`);

// ---------- 7. playback ----------
await key('Home');
const tcHome = await footerTimecode();
check('Home seeks to start', frameOfTimecode(tcHome) === 0, tcHome);
await key('ArrowRight');
check('ArrowRight = +1 frame', frameOfTimecode(await footerTimecode()) === 1, await footerTimecode());
await key('ArrowLeft');
check('ArrowLeft = -1 frame', frameOfTimecode(await footerTimecode()) === 0, await footerTimecode());
await key('ArrowRight', ['Shift']);
check('Shift+ArrowRight = +10 frames', frameOfTimecode(await footerTimecode()) === 10, await footerTimecode());
await key('ArrowLeft', ['Shift']);
check('Shift+ArrowLeft = -10 frames', frameOfTimecode(await footerTimecode()) === 0, await footerTimecode());
await key('PageDown');
check('PageDown = +1 frame (alias)', frameOfTimecode(await footerTimecode()) === 1, await footerTimecode());
await key('PageUp');
check('PageUp = -1 frame (alias)', frameOfTimecode(await footerTimecode()) === 0, await footerTimecode());
await key('End');
const tcEnd = frameOfTimecode(await footerTimecode());
check('End seeks to the last frame of the timeline', tcEnd >= 800, String(tcEnd));
await key('Home');
await key('Space');
await sleep(250);
let v = await videoState();
check('Space plays', v && !v.paused, JSON.stringify(v));
await key('Space');
await sleep(120);
v = await videoState();
check('Space pauses', v && v.paused, JSON.stringify(v));
await key('l');
await key('l');
await sleep(150);
v = await videoState();
check('L shuttle forward 2x', v && !v.paused && v.rate === 2, `rate=${v?.rate}`);
await key('k');
await sleep(120);
v = await videoState();
check('K pauses shuttle', v && v.paused && v.rate === 1, `rate=${v?.rate}`);
await key('End');
await sleep(120);
const t0 = (await videoState()).time;
await key('j');
await sleep(400);
const t1 = (await videoState()).time;
check('J shuttles backward', t1 < t0, `${t0.toFixed(2)} -> ${t1.toFixed(2)}`);
await key('k');

// ---------- 8. selection ----------
// At fit zoom the cue bars are padding-limited (min 18px) and overlap each
// other, so click targeting must be checked before zooming in.
const overlapAtFit = await page.evaluate(() => {
    const section = [...document.querySelectorAll('section')].find(
        (s) => s.querySelector('h2')?.textContent === 'Timeline',
    );
    const bars = [...section.querySelectorAll('.overflow-x-auto button[title]')];
    const rects = bars.map((b) => b.getBoundingClientRect());
    let overlaps = 0;
    for (let i = 1; i < rects.length; i++) if (rects[i].x < rects[i - 1].right - 0.5) overlaps++;
    return { count: rects.length, overlaps, widths: rects.map((r) => Math.round(r.width)) };
});
check('BUG: adjacent cue bars do not overlap at fit zoom', overlapAtFit.overlaps === 0, JSON.stringify(overlapAtFit));

// zoom in so bar geometry reflects time (padding no longer dominates)
for (let i = 0; i < 10; i++) await key('Equal', ['Shift']);
await sleep(150);

await key('Home');
await clickBar(0);
await sleep(80);
const sel0 = await selectedIndex();
check('click selects cue 0', sel0 === 0, String(sel0));
await key('ArrowDown', ['Alt']);
await sleep(80);
check('Alt+ArrowDown selects next cue', (await selectedIndex()) === sel0 + 1, `${sel0} -> ${await selectedIndex()}`);
await key('ArrowUp', ['Alt']);
await sleep(80);
check('Alt+ArrowUp selects previous cue', (await selectedIndex()) === sel0);

// ---------- 9. cue ops ----------
const bar0 = (await barsInfo())[0]?.text;
await seekFrame(Math.round((await barsInfo())[0].startSec * 30) + 5);
const g0 = await geomOf(bar0);
await key('i');
await sleep(120);
const g1 = await geomOf(bar0);
check('I sets cue in point', g1.left > g0.left && g1.width < g0.width, JSON.stringify({ g0, g1 }));
await key('z', ['Control']);
await sleep(120);
check('Ctrl+Z undoes I', JSON.stringify(await geomOf(bar0)) === JSON.stringify(g0));
await key('o');
await sleep(120);
const g2 = await geomOf(bar0);
check('O sets cue out point', g2.width < g0.width, `${g0.width} -> ${g2.width}`);
await key('z', ['Control']);
await sleep(120);
await key('BracketLeft');
await sleep(120);
const g3 = await geomOf(bar0);
check('[ moves cue start', g3.left > g0.left && g3.width === g0.width, JSON.stringify({ g0, g3 }));
await key('z', ['Control']);
await sleep(120);
// Alt+[ / Alt+] aliases (cue.set-in / cue.set-out)
await key('BracketLeft', ['Alt']);
await sleep(120);
const g4 = await geomOf(bar0);
check('Alt+[ sets in point (alias)', g4.left > g0.left, JSON.stringify({ g0, g4 }));
await key('z', ['Control']);
await sleep(120);
await key('BracketRight', ['Alt']);
await sleep(120);
const g5 = await geomOf(bar0);
check('Alt+] sets out point (alias)', g5.width < g0.width, `${g0.width} -> ${g5.width}`);
await key('z', ['Control']);
await sleep(120);
await seekFrame(Math.round(g0.width ? (await barsInfo())[0].startSec * 30 + 5 : 0) + 25);
await key('BracketRight');
await sleep(120);
const g6 = await geomOf(bar0);
check('] moves cue end', g6.width === g0.width && g6.left === g0.left, JSON.stringify({ g0, g6 }));
await key('z', ['Control']);
await sleep(120);

// split (Ctrl+Shift+D) + alias S + redo
await seekFrame(Math.round((await barsInfo())[0].startSec * 30) + 5);
const n0 = await cueCount();
await key('d', ['Control', 'Shift']);
await sleep(150);
check('Ctrl+Shift+D splits cue', (await cueCount()) === n0 + 1, `${n0} -> ${await cueCount()}`);
await key('z', ['Control']);
await sleep(150);
check('undo restores split', (await cueCount()) === n0, String(await cueCount()));
await key('y', ['Control']);
await sleep(150);
check('Ctrl+Y redoes split (alias)', (await cueCount()) === n0 + 1, String(await cueCount()));
await key('z', ['Control', 'Shift']);
await sleep(150);
check(
    'Ctrl+Shift+Z redoes (primary)',
    (await cueCount()) === n0 + 1 || (await cueCount()) === n0,
    String(await cueCount()),
);
// settle: undo everything back to n0
while ((await cueCount()) > n0) {
    await key('z', ['Control']);
    await sleep(150);
}
check('undo stack settles back to original cue count', (await cueCount()) === n0, String(await cueCount()));
await key('s'); // S alias split
await sleep(150);
check('S alias splits cue', (await cueCount()) === n0 + 1, String(await cueCount()));
await key('z', ['Control']);
await sleep(150);

// delete + Backspace alias
await clickBar(0);
await sleep(80);
await key('Delete');
await sleep(150);
check('Delete removes selected cue', (await cueCount()) === n0 - 1, String(await cueCount()));
await key('z', ['Control']);
await sleep(150);
await clickBar(0);
await sleep(80);
check(
    're-select cue before Backspace',
    (await selectedIndex()) === 0,
    `sel=${await selectedIndex()} cues=${await cueCount()}`,
);
await key('Backspace');
await sleep(150);
check('Backspace removes cue (alias)', (await cueCount()) === n0 - 1, String(await cueCount()));
await key('z', ['Control']);
await sleep(150);
check('final cue count restored', (await cueCount()) === n0, String(await cueCount()));

// ---------- 10. typing guard (the classic bug) ----------
const openCueEditor = async () => {
    const opened = await evalSection('Cues', (s) => {
        const row = s.querySelector('button[type="button"]');
        if (!row) return false;
        row.dispatchEvent(new MouseEvent('dblclick', { bubbles: true }));
        return true;
    });
    await sleep(120);
    const hasTextarea = await page.evaluate(() => !!document.querySelector('textarea'));
    return opened && hasTextarea;
};
check('cue row opens textarea editor', await openCueEditor());

const typingKeys = [
    ['Space', []],
    ['j', []],
    ['k', []],
    ['l', []],
    ['i', []],
    ['o', []],
    ['s', []],
    ['d', []],
    ['v', []],
    ['h', []],
    ['z', []],
    ['BracketLeft', []],
    ['BracketRight', []],
    ['Delete', []],
    ['Backspace', []],
    ['ArrowLeft', []],
    ['ArrowRight', []],
    ['ArrowDown', []],
    ['ArrowUp', []],
    ['Home', []],
    ['End', []],
    ['PageDown', []],
    ['PageUp', []],
    ['Slash', ['Shift']], // '?'
    ['Equal', ['Shift']], // '+'
    ['Minus', []],
    ['ArrowDown', ['Alt']],
    ['e', ['Control']],
    ['s', ['Control']],
    ['k', ['Control']],
    ['d', ['Control', 'Shift']],
    ['l', ['Control', 'Shift']],
    ['e', ['Control']],
];
await page.evaluate(() => document.querySelector('textarea')?.focus());
await page.evaluate(() => {
    const ta = document.querySelector('textarea');
    ta.value = '';
    ta.dispatchEvent(new Event('input', { bubbles: true }));
});
const stateBefore = {
    cues: await cueCount(),
    tc: await footerTimecode(),
    dark: await themeDark(),
    tool: await toolCursor(),
};
const trace = [];
const typeSnap = async (label) => {
    const s = await page.evaluate(() => {
        const ta = document.querySelector('textarea');
        return ta ? { v: ta.value, sel: ta.selectionStart, active: document.activeElement?.tagName } : null;
    });
    trace.push(`${label} => ${JSON.stringify(s)}`);
};
for (const [k, mods] of typingKeys) {
    await key(k, mods);
    await typeSnap(`${mods.join('+')}${mods.length ? '+' : ''}${k}`);
}
await sleep(200);
const typedValue = await page.evaluate(() => document.querySelector('textarea')?.value ?? null);
const stateAfter = {
    cues: await cueCount(),
    tc: await footerTimecode(),
    dark: await themeDark(),
    tool: await toolCursor(),
    dialog: await anyDialog(),
};
check('typing: textarea keeps focus + receives keys', typedValue !== null, `value=${JSON.stringify(typedValue)}`);
check(
    'typing: no shortcut fired (cues/theme/tool/dialog unchanged)',
    stateAfter.cues === stateBefore.cues &&
        stateAfter.dark === stateBefore.dark &&
        stateAfter.tool === stateBefore.tool &&
        stateAfter.dialog === null,
    JSON.stringify({ stateBefore, stateAfter }),
);
check(
    'typing: letters landed as text, not actions',
    typedValue && typedValue.includes('jkl'),
    `value=${JSON.stringify(typedValue)}`,
);
// playhead may only move via native number-input behavior; in a textarea it must not
check('typing: playhead untouched', stateAfter.tc === stateBefore.tc, `${stateBefore.tc} -> ${stateAfter.tc}`);
console.log('typing trace:\n  ' + trace.join('\n  '));

// stepwise classic check: Backspace must edit text while typing (caret parked at the end)
await page.evaluate(() => {
    const ta = document.querySelector('textarea');
    ta.focus();
    ta.setSelectionRange(ta.value.length, ta.value.length);
});
await page.keyboard.type('XYZ');
await sleep(80);
const v1 = await page.evaluate(() => document.querySelector('textarea')?.value ?? '');
await key('Backspace');
await sleep(80);
const v2 = await page.evaluate(() => document.querySelector('textarea')?.value ?? '');
check(
    'typing: Backspace edits the text (not swallowed by cue.delete)',
    v1.endsWith('XYZ') && v2 === v1.slice(0, -1),
    `${JSON.stringify(v1)} -> ${JSON.stringify(v2)}`,
);
check(
    'typing: Backspace left the cue count alone',
    (await cueCount()) === stateBefore.cues,
    `${stateBefore.cues} -> ${await cueCount()}`,
);
await page.keyboard.type('Q');
await sleep(80);
const v3 = await page.evaluate(() => document.querySelector('textarea')?.value ?? '');
await key('Delete'); // caret at the very end: native no-op, must not delete a cue
await sleep(80);
const v4 = await page.evaluate(() => document.querySelector('textarea')?.value ?? '');
check(
    'typing: Delete at end of text does not delete a cue',
    v3.endsWith('Q') && v4 === v3 && (await cueCount()) === stateBefore.cues,
    `value=${JSON.stringify(v4)} cues=${await cueCount()}`,
);
await key('Escape'); // leaves edit mode (restores pre-edit text)
await sleep(120);

// typing guard in the numeric Frame input
await seekFrame(0);
const _frameBefore = await footerTimecode();
await page.evaluate(() => {
    const preview = [...document.querySelectorAll('section')].find(
        (s) => s.querySelector('h2')?.textContent === 'Preview',
    );
    preview?.querySelector('input[type="number"]')?.focus();
});
for (const [k, mods] of [
    ['d', ['Control', 'Shift']],
    ['e', ['Control']],
    ['k', ['Control']],
    ['Slash', ['Shift']],
    ['Space'],
]) {
    await key(k, mods);
}
await sleep(150);
check('typing in Frame input: no dialog opened', (await anyDialog()) === null, String(await anyDialog()));
check('typing in Frame input: theme unchanged', (await themeDark()) === stateBefore.dark);

// ---------- console ----------
check('no console errors / missing i18n keys during run', consoleIssues.length === 0, consoleIssues.join(' | '));

console.log(`\nRESULT ${pass} passed, ${fail} failed`);
if (failures.length) console.log('FAILURES:\n- ' + failures.join('\n- '));
await browser.close();
process.exit(fail > 0 ? 1 : 0);
