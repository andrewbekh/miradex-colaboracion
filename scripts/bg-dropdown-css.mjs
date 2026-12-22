// Computed styles of the miradex.bg «За нас» dropdown and of ours, for the audit.
import puppeteer from 'puppeteer-core';
const b = await puppeteer.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: 'new' });
const p = await b.newPage();
await p.setUserAgent('Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36');
await p.setViewport({ width: 1440, height: 900 });
await p.goto('https://miradex.bg/', { waitUntil: 'networkidle2' });
const a = (await p.$$('.header-main li.nav-item--parent > a'))[2];
await a.hover();
await a.click().catch(() => {});
await new Promise((r) => setTimeout(r, 800));
const st = (e) => { const s = getComputedStyle(e); const r = e.getBoundingClientRect(); return { cls: e.className, tag: e.tagName, x: r.x, y: r.y, w: r.width, h: r.height, pad: s.padding, mar: s.margin, bg: s.backgroundColor, bd: s.border, rad: s.borderRadius, sh: s.boxShadow, fs: s.fontSize, fw: s.fontWeight, lh: s.lineHeight, col: s.color, gap: s.gap }; };
const bg = await p.evaluate((fn) => {
  const st = eval(fn);
  const li = [...document.querySelectorAll('.header-main li.nav-item--parent')][2];
  const w = li.querySelector('.subnav-wrapper');
  const all = [w, ...w.querySelectorAll('*')].filter((e) => e.getBoundingClientRect().width > 0).slice(0, 30).map(st);
  return { header: document.querySelector('.header-main').getBoundingClientRect().bottom, all };
}, st.toString());
console.log('BG', JSON.stringify(bg, null, 0));
await p.goto('http://localhost:4321/colaboracion', { waitUntil: 'networkidle2' });
await p.click('[data-dropdown-toggle]');
await new Promise((r) => setTimeout(r, 500));
const our = await p.evaluate((fn) => {
  const st = eval(fn);
  const w = document.getElementById('about-menu');
  const all = [w, ...w.querySelectorAll('*')].filter((e) => e.getBoundingClientRect().width > 0).slice(0, 30).map(st);
  return { header: document.querySelector('header.hd').getBoundingClientRect().bottom, all };
}, st.toString());
console.log('OUR', JSON.stringify(our, null, 0));
await b.close();
