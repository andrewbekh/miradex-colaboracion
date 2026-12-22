// Our gallery block at a width: closed, a tab opened, a model picked. Usage: node scripts/gallery-shots.mjs <width> <outDir> [path]
import puppeteer from 'puppeteer-core';
const w = Number(process.argv[2] ?? 1440);
const out = process.argv[3] ?? '.';
const path = process.argv[4] ?? '/colaboracion';
const b = await puppeteer.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: 'new' });
const p = await b.newPage();
const errs = [];
p.on('pageerror', (e) => errs.push(e.message));
p.on('console', (m) => m.type() === 'error' && errs.push(m.text()));
await p.setViewport({ width: w, height: 1000 });
await p.goto('http://localhost:4321' + path, { waitUntil: 'networkidle2' });
await p.addStyleTag({ content: 'html{scroll-behavior:auto!important}.hd,.tb,.hd-row,.sb,.chat,[class*=float],.tabs{visibility:hidden!important}' });
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const shot = async (name) => {
  const y = await p.evaluate(() => { const e = document.querySelector('[data-pg]'); const t = e.getBoundingClientRect().top + scrollY - 24; window.scrollTo(0, t); return scrollY; });
  await wait(900);
  await p.screenshot({ path: `${out}/our-gal-${name}-${w}.png`, clip: { x: 0, y, width: w, height: w > 1023 ? 820 : 1000 } });
};
await shot('closed');
if (w > 1023) {
  await p.click('[data-pg-tab="190"]'); await wait(300); await shot('open');
  await p.click('.pg__child[data-pg-model="69"]'); await wait(600); await shot('picked');
} else {
  await p.click('[data-pg-sel]'); await wait(300); await shot('open');
  await p.click('[data-pg-sel]'); await wait(200);
  await p.click('.pg__mtab[data-pg-model="69"]'); await wait(600); await shot('picked');
}
console.log(w, errs.length ? errs : 'no errors');
await b.close();
