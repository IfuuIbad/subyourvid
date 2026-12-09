// Diagnostic: dump timeline bar titles + cue list rows (QA gate t_7ce99109).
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
const dump = await page.evaluate(() => {
    const section = [...document.querySelectorAll('section')].find(
        (s) => s.querySelector('h2')?.textContent === 'Timeline',
    );
    const tracks = [...section.querySelectorAll('.overflow-x-auto > div > div')].map((d, i) => ({
        i,
        cls: d.className.slice(0, 60),
        buttons: [...d.querySelectorAll('button')].map((b) => ({
            title: b.getAttribute('title'),
            cls: b.className
                .split(' ')
                .filter((c) => c.startsWith('border') || c.startsWith('bg'))
                .join(' '),
            w: Math.round(b.getBoundingClientRect().width),
            x: Math.round(b.getBoundingClientRect().x),
        })),
    }));
    const cues = [...document.querySelectorAll('section')].find(
        (s) => s.querySelector('h2')?.textContent === 'Cues',
    )?.textContent;
    const footer = section.querySelector('footer')?.textContent;
    return { tracks, cues, footer };
});
console.log(JSON.stringify(dump, null, 2));
await browser.close();
