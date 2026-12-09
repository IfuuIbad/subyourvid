// QA gate t_72debd93 — quick UI dump to learn selectors. Run: node docs/qa/probes/qa_gate_dump.mjs [url]
import puppeteer from 'puppeteer-core';

const CHROME = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const URL = process.argv[2] || 'http://127.0.0.1:8000/editor?project=5';

const browser = await puppeteer.launch({
    executablePath: CHROME,
    headless: 'new',
    args: ['--no-sandbox', '--mute-audio', '--autoplay-policy=no-user-gesture-required'],
});
const page = await browser.newPage();
await page.evaluateOnNewDocument(() => {
    window.localStorage.setItem('subyourvid.locale', 'en');
    window.localStorage.setItem('subyourvid.theme', 'light');
});
page.on(
    'console',
    (m) => (m.type() === 'error' || m.type() === 'warning') && console.log(`[console.${m.type()}] ${m.text()}`),
);
page.on('pageerror', (e) => console.log(`[pageerror] ${e.message}`));
await page.setViewport({ width: 1600, height: 1000 });
await page.goto(URL, { waitUntil: 'networkidle2', timeout: 60000 });
await new Promise((r) => setTimeout(r, 1500));

const info = await page.evaluate(() => {
    const text = document.body.innerText;
    const buttons = [...document.querySelectorAll('button')].map((b) => b.textContent.trim()).filter(Boolean);
    const inputs = [...document.querySelectorAll('input,textarea')].map((i) => ({
        type: i.type || i.tagName,
        label: (i.getAttribute('aria-label') || i.name || i.placeholder || '').slice(0, 40),
        value: String(i.value).slice(0, 40),
    }));
    const video = document.querySelector('video');
    const panels = [...document.querySelectorAll('h2,h3,legend')].map((h) => h.textContent.trim());
    return {
        url: location.href,
        buttons,
        inputs,
        panels,
        video: video
            ? {
                  src: video.currentSrc || video.src,
                  duration: video.duration,
                  w: video.videoWidth,
                  h: video.videoHeight,
              }
            : null,
        text: text.slice(0, 3000),
    };
});
console.log(JSON.stringify(info, null, 2));
await browser.close();
