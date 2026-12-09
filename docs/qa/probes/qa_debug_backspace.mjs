// Diagnostic 3: Backspace-alias delete after undo (QA gate t_7ce99109).
import puppeteer from 'puppeteer-core';
const CHROME = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const browser = await puppeteer.launch({
    executablePath: CHROME,
    headless: 'new',
    args: ['--no-sandbox', '--mute-audio'],
});
const page = await browser.newPage();
await page.evaluateOnNewDocument(() => {
    window.localStorage.setItem('subyourvid.locale', 'en');
    window.localStorage.setItem('subyourvid.theme', 'light');
});
await page.setViewport({ width: 1600, height: 1000 });
for (let i = 0; i < 8; i++) {
    try {
        await page.goto('http://127.0.0.1:8000/editor', { waitUntil: 'networkidle2', timeout: 60000 });
        break;
    } catch (_e) {
        console.log('retry', i + 1);
        await new Promise((r) => setTimeout(r, 5000));
    }
}
await page.waitForFunction(() => [...document.querySelectorAll('h2')].some((h) => h.textContent === 'Timeline'), {
    timeout: 30000,
});
await new Promise((r) => setTimeout(r, 800));

const key = async (k, mods = []) => {
    for (const m of mods) await page.keyboard.down(m);
    await page.keyboard.press(k);
    for (const m of [...mods].reverse()) await page.keyboard.up(m);
};
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const state = async () =>
    page.evaluate(() => {
        const section = [...document.querySelectorAll('section')].find(
            (s) => s.querySelector('h2')?.textContent === 'Timeline',
        );
        const bars = [...section.querySelectorAll('.overflow-x-auto button[title]')];
        const selIdx = bars.findIndex((b) => b.className.split(' ').includes('border-accent'));
        const scroller = section.querySelector('.overflow-x-auto');
        const r0 = bars[0]?.getBoundingClientRect();
        return {
            cues: bars.length,
            selIdx,
            active:
                document.activeElement?.tagName +
                (document.activeElement?.className ? '.' + String(document.activeElement.className).split(' ')[0] : ''),
            scrollLeft: scroller.scrollLeft,
            bar0: r0 ? { x: Math.round(r0.x), y: Math.round(r0.y), w: Math.round(r0.width) } : null,
        };
    });
const clickBar = async (index) => {
    const rect = await page.evaluate((i) => {
        const section = [...document.querySelectorAll('section')].find(
            (s) => s.querySelector('h2')?.textContent === 'Timeline',
        );
        const bars = [...section.querySelectorAll('.overflow-x-auto button[title]')];
        const r = bars[i]?.getBoundingClientRect();
        return r ? { x: r.x + r.width / 2, y: r.y + r.height / 2 } : null;
    }, index);
    if (rect) await page.mouse.click(rect.x, rect.y);
    await sleep(120);
};

// zoom in like the main probe does
for (let i = 0; i < 10; i++) await key('Equal', ['Shift']);
await sleep(200);

await clickBar(0);
console.log('after click 0:', JSON.stringify(await state()));
await key('Delete');
await sleep(200);
console.log('after Delete:', JSON.stringify(await state()));
await key('z', ['Control']);
await sleep(250);
console.log('after undo:', JSON.stringify(await state()));
await clickBar(0);
console.log('after re-click 0:', JSON.stringify(await state()));
await key('Backspace');
await sleep(250);
console.log('after Backspace:', JSON.stringify(await state()));
await browser.close();
