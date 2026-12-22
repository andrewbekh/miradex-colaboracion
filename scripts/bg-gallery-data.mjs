// Collects the miradex.bg home gallery: categories, their models and the photos each model tab shows.
// Usage: node scripts/bg-gallery-data.mjs <out.json>
import puppeteer from 'puppeteer-core';
import { writeFileSync } from 'node:fs';
const out = process.argv[2] ?? 'bg-gallery.json';
const b = await puppeteer.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: 'new' });
const p = await b.newPage();
await p.setUserAgent('Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36');
await p.setViewport({ width: 1440, height: 900 });
await p.goto('https://miradex.bg/', { waitUntil: 'networkidle2' });

const slides = () => p.evaluate(() => [...document.querySelectorAll('.js-maing-images .swiper-slide:not(.swiper-slide-duplicate)')].map((s) => ({
  full: s.querySelector('a')?.getAttribute('href'),
  src: s.querySelector('picture img')?.getAttribute('src'),
  model: s.querySelector('.gallery-caption-model')?.textContent.trim(),
  caption: s.querySelector('.custom-caption > span')?.textContent.replace(/\s+/g, ' ').trim(),
  icon: s.querySelector('.custom-caption > img')?.getAttribute('src'),
  link: s.querySelector('.custom-caption')?.dataset.link,
})));

const cats = await p.evaluate(() => [...document.querySelectorAll('.gallery-home-categories .gallery-home-category')].map((c) => {
  const btn = c.querySelector('.js-gallery-home-category');
  return {
    id: btn.dataset.categoryId, name: btn.dataset.defaultTitle?.trim(), icon: btn.dataset.defaultIcon,
    children: [...c.querySelectorAll('.js-gallery-home-subcategory')].map((x) => ({ id: x.dataset.catid, name: x.dataset.name, icon: x.dataset.icon })),
  };
}));
const initial = await slides();
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
async function grab(sel) {
  const before = JSON.stringify(await slides()).length;
  await p.evaluate((s) => document.querySelector(s)?.click(), sel);
  for (let i = 0; i < 30; i++) { await wait(300); try { await p.waitForNetworkIdle({ idleTime: 400, timeout: 4000 }); } catch {} break; }
  return slides();
}
for (const c of cats) {
  if (!c.children.length) { c.slides = await grab(`.js-gallery-home-category[data-category-id="${c.id}"]`); continue; }
  for (const ch of c.children) {
    await p.evaluate((id) => document.querySelector(`.js-gallery-home-category[data-category-id="${id}"]`)?.click(), c.id);
    await wait(300);
    ch.slides = await grab(`.js-gallery-home-subcategory[data-catid="${ch.id}"]`);
    console.log(c.name, ch.name, ch.slides.length);
  }
}
writeFileSync(out, JSON.stringify({ cats, initial }, null, 1));
console.log('initial', initial.length);
await b.close();
