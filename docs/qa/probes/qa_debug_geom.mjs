// Diagnostic 2: timeline geometry + click targeting (QA gate t_7ce99109).
import puppeteer from 'puppeteer-core';
const CHROME = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const browser = await puppeteer.launch({
    executablePath: CHROME,
    headless: 'new',
    args: ['--no-sandbox', '--mute-audio'],
});
const page = await browser.newPage();
await page.evaluateOnNewDocument(() => window.localStorage.setItem('subyourvid.locale', 'en'));
await page.setViewport({ width: 1600, height: 1000 });
await page.goto('http://127.0.0.1:8000/editor', { waitUntil: 'networkidle2', timeout: 60000 });
await page.waitForFunction(() => [...document.querySelectorAll('h2')].some((h) => h.textContent === 'Timeline'), {
    timeout: 30000,
});
await new Promise((r) => setTimeout(r, 800));
const info = await page.evaluate(() => {
    const section = [...document.querySelectorAll('section')].find(
        (s) => s.querySelector('h2')?.textContent === 'Timeline',
    );
    const scroller = section.querySelector('.overflow-x-auto');
    const content = scroller.firstElementChild;
    const bars = [...scroller.querySelectorAll('button[title]')].map((b) => ({
        title: b.title.slice(0, 40),
        styleLeft: b.style.left,
        styleWidth: b.style.width,
        rect: (({ x, width }) => ({ x: Math.round(x), width: Math.round(width) }))(b.getBoundingClientRect()),
        cls: b.className,
    }));
    return {
        scrollLeft: scroller.scrollLeft,
        contentWidth: content.getBoundingClientRect().width,
        contentStyleWidth: content.style.width,
        scrollerWidth: scroller.getBoundingClientRect().width,
        bars,
    };
});
console.log('INITIAL', JSON.stringify(info, null, 2));
// click each bar by its own rect center and report which cue got selected
for (let i = 0; i < info.bars.length; i++) {
    const rect = await page.evaluate((idx) => {
        const section = [...document.querySelectorAll('section')].find(
            (s) => s.querySelector('h2')?.textContent === 'Timeline',
        );
        const bars = [...section.querySelectorAll('.overflow-x-auto button[title]')];
        const r = bars[idx].getBoundingClientRect();
        return { x: r.x + r.width / 2, y: r.y + r.height / 2 };
    }, i);
    await page.mouse.click(rect.x, rect.y);
    await new Promise((r) => setTimeout(r, 150));
    const sel = await page.evaluate(() => {
        const section = [...document.querySelectorAll('section')].find(
            (s) => s.querySelector('h2')?.textContent === 'Timeline',
        );
        const bars = [...section.querySelectorAll('.overflow-x-auto button[title]')];
        const idx = bars.findIndex((b) => b.className.split(' ').includes('border-accent'));
        const cueRows = [
            ...[...document.querySelectorAll('section')]
                .find((s) => s.querySelector('h2')?.textContent === 'Cues')
                .querySelectorAll('button'),
        ];
        const selectedRow = cueRows.findIndex((b) => b.className.includes('bg-accent/10'));
        return { barIndex: idx, selectedRow };
    });
    console.log(`click bar ${i} @ ${Math.round(rect.x)},${Math.round(rect.y)} ->`, JSON.stringify(sel));
}
await browser.close();
