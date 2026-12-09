// one-off: geometry debug for the 25 fps timeline (qa gate t_72debd93)
import puppeteer from 'puppeteer-core';

const CHROME = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const BASE = 'http://127.0.0.1:8000';
const PROJECT = process.argv[2] || '10';

const browser = await puppeteer.launch({
    executablePath: CHROME,
    headless: 'new',
    args: ['--no-sandbox', '--mute-audio'],
});
const page = await browser.newPage();
await page.evaluateOnNewDocument(() => {
    window.localStorage.setItem('subyourvid.locale', 'en');
});
await page.setViewport({ width: 1600, height: 1000 });
await page.goto(`${BASE}/editor?project=${PROJECT}`, { waitUntil: 'networkidle2', timeout: 60000 });
await sleep(2500);

// seek to frame 50
await page.click('body');
await page.keyboard.press('Home');
for (let i = 0; i < 50; i++) await page.keyboard.press('ArrowRight');
await sleep(400);
// zoom in like the probe does
for (let i = 0; i < 8; i++) {
    await page.keyboard.down('Control');
    await page.keyboard.press('Equal');
    await page.keyboard.up('Control');
}
await sleep(500);
await page.evaluate(() => {
    const btn = [...document.querySelectorAll('button')].find((b) => b.textContent.trim() === 'Add cue at playhead');
    btn?.click();
});
await sleep(1600);

const info = await page.evaluate(() => {
    const slider = document.querySelector('input[type=range]');
    const content = [...document.querySelectorAll('div')].find(
        (el) => String(el.className).includes('relative') && el.style.width && el.style.width.includes('px'),
    );
    const cue = [...document.querySelectorAll('[title]')].find(
        (el) => /–/.test(el.title ?? '') && !/^\d{2}:\d{2}:\d{2}:\d{2} – \d{2}:\d{2}:\d{2}:\d{2}$/.test(el.title),
    );
    const playhead = [...document.querySelectorAll('div')].find(
        (el) => String(el.className).includes('w-px') && String(el.className).includes('bg-accent'),
    );
    const preview = (document.body.innerText.match(/\d{2}:\d{2}:\d{2}:\d{2} · frame \d+/) ?? [''])[0];
    return {
        zoom: Number(slider?.value),
        contentLeft: content ? Math.round(content.getBoundingClientRect().left) : null,
        contentWidth: content ? Math.round(content.getBoundingClientRect().width) : null,
        cue: cue
            ? {
                  title: cue.title,
                  left: Math.round(cue.getBoundingClientRect().left),
                  width: Math.round(cue.getBoundingClientRect().width),
              }
            : null,
        playhead: playhead
            ? { left: Math.round(playhead.getBoundingClientRect().left), style: playhead.getAttribute('style') }
            : null,
        preview,
    };
});
console.log(JSON.stringify(info, null, 2));
await browser.close();

function sleep(ms) {
    return new Promise((r) => setTimeout(r, ms));
}
