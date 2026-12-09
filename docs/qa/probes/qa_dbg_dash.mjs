// helper: confirm the dashboard renders REAL projects (BUG-5 re-verification)
import puppeteer from 'puppeteer-core';

const browser = await puppeteer.launch({
    executablePath: 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
    headless: 'new',
    args: ['--no-sandbox'],
});
const page = await browser.newPage();
await page.evaluateOnNewDocument(() => localStorage.setItem('subyourvid.locale', 'en'));
await page.goto('http://127.0.0.1:8000/dashboard', { waitUntil: 'networkidle2', timeout: 60000 });
await new Promise((r) => setTimeout(r, 1500));
const text = await page.evaluate(() => document.body.innerText);
console.log('TEXT:', text.split('\n').filter(Boolean).slice(0, 45).join(' | '));
const links = await page.evaluate(() =>
    [...document.querySelectorAll('a[href*="/editor"]')].map((a) => a.getAttribute('href')).slice(0, 6),
);
console.log('EDITOR LINKS:', JSON.stringify(links));
const mock = /Product launch|mock|Project [123]\b/.test(text);
console.log('MOCK ENTRIES VISIBLE:', mock);
await browser.close();
