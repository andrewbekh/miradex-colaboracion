// Reads the miradex.bg home gallery block (tabs, big photo, thumbnails): markup, data and computed styles.
// Usage: node scripts/bg-gallery.mjs [width] [outDir]
import puppeteer from 'puppeteer-core';
import { writeFileSync } from 'node:fs';
const w = Number(process.argv[2] ?? 1440);
const out = process.argv[3] ?? '.';
const b = await puppeteer.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: 'new' });
const p = await b.newPage();
await p.setUserAgent('Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36');
await p.setViewport({ width: w, height: 900 });
await p.goto('https://miradex.bg/', { waitUntil: 'networkidle2' });
const info = await p.evaluate(() => {
  const secs = [...document.querySelectorAll('section, [class*=section]')].filter((s) => /галер|gallery/i.test(s.className + ' ' + (s.querySelector('h2,h3')?.textContent ?? '')));
  const s = secs.sort((a, b) => a.outerHTML.length - b.outerHTML.length)[0] ?? secs[0];
  if (!s) return { none: true, classes: [...document.querySelectorAll('section')].map((x) => x.className) };
  s.scrollIntoView();
  const r = s.getBoundingClientRect();
  return { cls: s.className, top: r.top + scrollY, h: r.height, html: s.outerHTML };
});
if (!info.none) {
  writeFileSync(out + '/bg-gallery-' + w + '.html', info.html);
  await p.evaluate((y) => window.scrollTo(0, y - 20), info.top);
  await new Promise((r) => setTimeout(r, 1200));
  await p.screenshot({ path: out + '/bg-gallery-' + w + '.png', clip: { x: 0, y: info.top - 20, width: w, height: Math.min(info.h + 40, 2400) } });
}
console.log(JSON.stringify({ ...info, html: info.html?.length }));
await b.close();
