// D-4 triage: why does the reorder drag not reorder? Dumps segment rects,
// zoom, elementFromPoint at grab/drop coordinates, then performs the drag.
import os from 'node:os';
import path from 'node:path';
import puppeteer from 'puppeteer-core';

const CHROME = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const BASE = 'http://127.0.0.1:8000';
const PROJECT = process.argv[2] || '8';
const SHOTS = path.join(os.tmpdir(), 'hermes-shots', 'qa-core-flow');
fs.mkdirSync(SHOTS, { recursive: true });
import fs from 'node:fs';

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const browser = await puppeteer.launch({
    executablePath: CHROME,
    headless: 'new',
    args: ['--no-sandbox', '--mute-audio'],
});
const page = await browser.newPage();
page.on('pageerror', (e) => console.log('PAGEERROR', e.message));
await page.evaluateOnNewDocument(() => {
    window.localStorage.setItem('subyourvid.locale', 'en');
    window.localStorage.setItem('subyourvid.theme', 'light');
});
await page.setViewport({ width: 1600, height: 1000 });

// D-4 precondition state: two segments [0,75] and [250,450]
const _fresh = await fetch(`${BASE}/api/projects/${PROJECT}/subtitle`).then((r) => r.json());
await fetch(`${BASE}/api/projects/${PROJECT}/timeline`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
        segments: [
            { id: 1, sourceIn: 0, sourceOut: 75 },
            { id: 2, sourceIn: 250, sourceOut: 450 },
        ],
    }),
});
await page.goto(`${BASE}/editor?project=${PROJECT}`, { waitUntil: 'networkidle2', timeout: 60000 });
await sleep(2500);

for (let i = 0; i < 4; i++) await page.keyboard.press('NumpadAdd');
await sleep(400);

const dump = async (label) => {
    const info = await page.evaluate(() => {
        const segs = [...document.querySelectorAll('[title]')].filter((el) =>
            /^\d{2}:\d{2}:\d{2}:\d{2} – \d{2}:\d{2}:\d{2}:\d{2}$/.test(el.title),
        );
        const zoom = document.querySelector('input[type=range]')?.value;
        return {
            zoom,
            viewport: { w: window.innerWidth, h: window.innerHeight },
            segs: segs.map((el) => {
                const r = el.getBoundingClientRect();
                return {
                    title: el.title,
                    left: Math.round(r.left),
                    right: Math.round(r.right),
                    midY: Math.round(r.top + r.height / 2),
                };
            }),
        };
    });
    console.log(label, JSON.stringify(info, null, 1));
    return info;
};

const before = await dump('BEFORE');
const rects = before.segs;
const target = rects[rects.length - 1];
const grabX = target.left + (target.right - target.left) / 2;
const dropX = rects[0].left + 2;

const probePoint = async (x, y) =>
    page.evaluate(
        (px, py) => {
            const el = document.elementFromPoint(px, py);
            if (!el) return 'OUTSIDE_DOCUMENT';
            const seg = el.closest('[title]');
            return `${el.tagName}.${String(el.className).slice(0, 40)} | title=${seg?.title ?? '(none)'}`;
        },
        x,
        y,
    );

console.log('grab point', grabX, target.midY, '=>', await probePoint(grabX, target.midY));
console.log('drop point', dropX, target.midY, '=>', await probePoint(dropX, rects[0].midY));

await page.mouse.move(grabX, target.midY);
await page.mouse.down();
await page.mouse.move(rects[0].left + 2, rects[0].midY, { steps: 8 });
await sleep(150);
await page.mouse.up();
await sleep(800);
await dump('AFTER');

// second attempt: drop in the MIDDLE of segment 1 (away from handles)
const t2 = (await dump('BEFORE2')).segs;
const tg2 = t2[t2.length - 1];
const g2 = tg2.left + (tg2.right - tg2.left) / 2;
const d2 = t2[0].left + (t2[0].right - t2[0].left) / 2;
console.log(
    'attempt2 grab',
    g2,
    'drop',
    d2,
    '=>',
    await probePoint(g2, tg2.midY),
    '/',
    await probePoint(d2, t2[0].midY),
);
await page.mouse.move(g2, tg2.midY);
await page.mouse.down();
await page.mouse.move(d2, t2[0].midY, { steps: 8 });
await sleep(150);
await page.mouse.up();
await sleep(800);
await dump('AFTER2');

await page.screenshot({ path: path.join(SHOTS, 'dbg-reorder.png') });
await browser.close();
