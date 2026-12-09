// helper: find which resource 404s on dashboard/editor (console-health triage)
import puppeteer from 'puppeteer-core';

const CHROME = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const BASE = 'http://127.0.0.1:8000';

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
const bad = [];
page.on('response', (r) => {
    if (r.status() >= 400) bad.push(`${r.status()} ${r.url()}`);
});
page.on('requestfailed', (r) => bad.push(`FAILED ${r.url()} ${r.failure()?.errorText}`));

await page.goto(BASE + '/dashboard', { waitUntil: 'networkidle2', timeout: 60000 });
await new Promise((r) => setTimeout(r, 1500));
// open the newest project in the editor
const projects = await page.evaluate(() =>
    fetch('/api/projects')
        .then((r) => r.json())
        .catch(() => null),
);
const list = Array.isArray(projects) ? projects : (projects?.data ?? []);
const id = list.length ? list[list.length - 1].id : 1;
await page.goto(`${BASE}/editor?project=${id}`, { waitUntil: 'networkidle2', timeout: 60000 });
await new Promise((r) => setTimeout(r, 3000));
// poke the preview play button + open auto-subtitle dialog for good measure
await page.evaluate(() => {
    [...document.querySelectorAll('button')].find((b) => b.textContent.trim() === 'Play')?.click();
});
await new Promise((r) => setTimeout(r, 1500));

console.log('--- bad responses ---');
bad.forEach((b) => console.log(b));
if (!bad.length) console.log('(none)');
await browser.close();
