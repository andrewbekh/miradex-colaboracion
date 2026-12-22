// Screenshots and computed styles of the miradex.bg home gallery states (closed, tab open, model picked).
// Usage: node scripts/bg-gallery-states.mjs <width> <outDir>
import puppeteer from 'puppeteer-core';
import { writeFileSync } from 'node:fs';
const w = Number(process.argv[2] ?? 1440);
const out = process.argv[3] ?? '.';
const b = await puppeteer.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: 'new' });
const p = await b.newPage();
await p.setUserAgent('Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36');
await p.setViewport({ width: w, height: 1000 });
await p.goto('https://miradex.bg/', { waitUntil: 'networkidle2' });
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
// hide cookie bar, push prompt, sticky header and floats so the block is clean
await p.addStyleTag({ content: '[class*=cookie],[id*=cookie],[class*=onesignal],[id*=onesignal],[class*=push],.header,.header-main,header,[class*=chat],[class*=float]{display:none!important}' });
const top = await p.evaluate(() => { const s = document.querySelector('.gallery-feature'); return s.getBoundingClientRect().top + scrollY; });
const shot = async (name, h = 1000) => {
  await p.evaluate((y) => window.scrollTo(0, y), top);
  await wait(500);
  const y = await p.evaluate(() => scrollY);
  await p.screenshot({ path: `${out}/gal-${name}-${w}.png`, clip: { x: 0, y, width: w, height: h } });
};
await shot('closed');
const st = () => p.evaluate(() => {
  const S = (sel) => [...document.querySelectorAll(sel)].filter((e) => e.getBoundingClientRect().width).slice(0, 3).map((e) => {
    const s = getComputedStyle(e); const r = e.getBoundingClientRect();
    return { sel, x: Math.round(r.x), y: Math.round(r.y), w: Math.round(r.width), h: Math.round(r.height), pad: s.padding, bg: s.backgroundColor, col: s.color, fs: s.fontSize, fw: s.fontWeight, lh: s.lineHeight, rad: s.borderRadius, bd: s.border, bdb: s.borderBottom, sh: s.boxShadow, gap: s.gap, gtc: s.gridTemplateColumns, disp: s.display };
  });
  return ['.gallery-feature__header', '.gallery-feature__header h2', '.gallery-home-categories', '.gallery-home-category', '.gallery-home-category__button', '.gallery-home-category__button.is-active, .gallery-home-category.is-active .gallery-home-category__button, .gallery-home-category__button[aria-expanded=true]', '.gallery-home-category__icon', '.gallery-home-category__dropdown', '.gallery-home-category__child', '.gallery-home-category__child.is-active', '.slider-gallery-wrapper', '.gallery-wrapperleft', '.js-maing-images', '.slider-photos-item img', '.figcaption', '.custom-caption', '.gallery-caption-model', '[class*=gallery-wrapperright]', '[class*=thumbs] .swiper-slide', '[class*=thumbs] img', '.swiper-button-prev, [class*=prev]', '.gallery-home-mobile-selector__toggle', '.gallery-home-mobile-subcategory', '.gallery-home-mobile-subcategory.is-active', '.gallery-home-mobile-subcategories'].flatMap(S);
});
const res = { closed: await st() };
if (w > 767) {
  await p.evaluate(() => document.querySelector('.js-gallery-home-category[data-category-id="190"]').click());
  await wait(600);
  await shot('open', 700);
  res.open = await st();
  await p.evaluate(() => document.querySelector('.js-gallery-home-subcategory[data-catid="69"]').click());
  await wait(2500);
  await shot('picked');
  res.picked = await st();
} else {
  await p.evaluate(() => document.querySelector('.js-gallery-home-mobile-toggle').click());
  await wait(600);
  await shot('open', 900);
  await p.evaluate(() => document.querySelector('.js-gallery-home-mobile-toggle').click());
  await p.evaluate(() => document.querySelector('.js-gallery-home-mobile-subcategory[data-catid="69"]').click());
  await wait(2500);
  await shot('picked', 1000);
  res.picked = await st();
}
writeFileSync(`${out}/gal-styles-${w}.json`, JSON.stringify(res, null, 1));
await b.close();
