// Focused probe: Backspace/Delete behaviour inside the cue textarea (QA gate t_7ce99109).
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
    } catch (e) {
        console.log('retry', i + 1, String(e).slice(0, 60));
        await new Promise((r) => setTimeout(r, 5000));
    }
}
await page.waitForFunction(() => [...document.querySelectorAll('h2')].some((h) => h.textContent === 'Timeline'), {
    timeout: 30000,
});
await new Promise((r) => setTimeout(r, 800));

const state = () =>
    page.evaluate(() => {
        const ta = document.querySelector('textarea');
        const section = [...document.querySelectorAll('section')].find(
            (s) => s.querySelector('h2')?.textContent === 'Timeline',
        );
        const bars = [...section.querySelectorAll('.overflow-x-auto button[title]')];
        return {
            active: document.activeElement?.tagName ?? null,
            value: ta?.value ?? null,
            cueCount: bars.length,
            tc: section.querySelector('footer span.text-lg')?.textContent ?? '',
            dark: document.documentElement.classList.contains('dark'),
            dialog: document.querySelector('[role="dialog"]')?.getAttribute('aria-label') ?? null,
        };
    });

// open the cue editor on the first row
await page.evaluate(() => {
    const row = [...document.querySelectorAll('section')]
        .find((s) => s.querySelector('h2')?.textContent === 'Cues')
        .querySelector('button');
    row.dispatchEvent(new MouseEvent('dblclick', { bubbles: true }));
});
await new Promise((r) => setTimeout(r, 200));
console.log('after open:', JSON.stringify(await state()));

await page.keyboard.type('abc');
await new Promise((r) => setTimeout(r, 150));
console.log('after type abc:', JSON.stringify(await state()));

await page.keyboard.press('Backspace');
await new Promise((r) => setTimeout(r, 150));
console.log('after Backspace:', JSON.stringify(await state()));

await page.keyboard.press('Delete');
await new Promise((r) => setTimeout(r, 150));
console.log('after Delete:', JSON.stringify(await state()));

await page.keyboard.press('Space');
await new Promise((r) => setTimeout(r, 150));
console.log('after Space:', JSON.stringify(await state()));

await browser.close();
