// Audit: collect computed design values from miradex.bg and from our section.
// Usage: node scripts/audit-bg.mjs  -> writes audit/data.json
import puppeteer from 'puppeteer-core';
import { mkdirSync, writeFileSync } from 'node:fs';

const CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const LOCAL = process.env.BASE ?? 'http://localhost:4321';
const PAGES = [
  ['bg-home', 'https://miradex.bg/'],
  ['bg-coop', 'https://miradex.bg/cooperation/'],
  ['bg-faq', 'https://miradex.bg/faq/'],
  ['bg-company', 'https://miradex.bg/company/'],
  ['bg-manufacturer', 'https://miradex.bg/manufacturer/'],
  ['bg-contact', 'https://miradex.bg/contact-us/'],
  ['our-hub', LOCAL + '/colaboracion'],
  ['our-negocio', LOCAL + '/colaboracion/negocio-miradex'],
  ['our-vender', LOCAL + '/colaboracion/vender'],
];
const only = process.argv[2]?.split(',');
mkdirSync('audit', { recursive: true });

const collect = () => {
  const vis = (e) => { const r = e.getBoundingClientRect(); const s = getComputedStyle(e); return r.width > 0 && r.height > 0 && s.visibility !== 'hidden' && s.display !== 'none'; };
  const cnt = (m, k, w = 1) => { if (k) m[k] = (m[k] || 0) + w; };
  const fonts = {}, text = {}, bg = {}, border = {}, radius = {}, sizes = {};
  const own = (e) => [...e.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim().length > 1);
  for (const e of document.body.querySelectorAll('*')) {
    if (!vis(e)) continue;
    const s = getComputedStyle(e);
    if (own(e)) {
      const len = [...e.childNodes].filter((n) => n.nodeType === 3).map((n) => n.textContent.trim()).join('').length;
      cnt(fonts, s.fontFamily.split(',')[0].replace(/["']/g, '').trim(), len);
      cnt(text, s.color, len);
      cnt(sizes, `${s.fontSize} ${s.fontWeight} lh ${s.lineHeight} ${s.textTransform === 'uppercase' ? 'UP' : ''}`.trim(), len);
    }
    if (s.backgroundColor !== 'rgba(0, 0, 0, 0)') { const r = e.getBoundingClientRect(); cnt(bg, s.backgroundColor, Math.round(r.width * r.height / 1000)); }
    if (parseFloat(s.borderTopWidth) > 0 && s.borderTopStyle !== 'none') cnt(border, `${s.borderTopWidth} ${s.borderTopColor}`);
    if (parseFloat(s.borderTopLeftRadius) > 0) cnt(radius, s.borderTopLeftRadius);
  }
  const top = (m, n = 14) => Object.entries(m).sort((a, b) => b[1] - a[1]).slice(0, n);
  const pick = (e) => { if (!e) return null; const s = getComputedStyle(e); const r = e.getBoundingClientRect();
    return { tag: e.tagName, cls: String(e.className).slice(0, 80), text: e.textContent.trim().replace(/\s+/g, ' ').slice(0, 60), w: Math.round(r.width), h: Math.round(r.height),
      font: s.fontFamily.split(',')[0], size: s.fontSize, weight: s.fontWeight, lh: s.lineHeight, ls: s.letterSpacing, tt: s.textTransform, color: s.color, bg: s.backgroundColor,
      pad: s.padding, radius: s.borderRadius, border: `${s.borderTopWidth} ${s.borderTopStyle} ${s.borderTopColor}`, shadow: s.boxShadow === 'none' ? '' : s.boxShadow.slice(0, 60) }; };
  const first = (sel) => [...document.querySelectorAll(sel)].find(vis);
  const all = (sel, n = 6) => [...document.querySelectorAll(sel)].filter(vis).slice(0, n).map(pick);
  const heads = ['h1', 'h2', 'h3', 'h4'].map((t) => pick(first(t)));
  const p = pick([...document.querySelectorAll('p')].find((e) => vis(e) && e.textContent.trim().length > 60));
  const buttons = all('button, .btn, a[class*=btn], a[class*=button], input[type=submit]', 14);
  const inputs = all('input[type=text], input[type=tel], input[type=email], input:not([type]), textarea, select', 6);
  const header = pick(first('.header-main, header, .site-header'));
  const footer = pick(first('footer, .footer'));
  const container = pick(first('.container, .wrap, .container-fluid'));
  const sections = [...document.querySelectorAll('main > section, main > *, .main-wrapper section.section, body > section, section')].filter(vis).slice(0, 30).map((e) => { const s = getComputedStyle(e); const h = e.querySelector('h1,h2,h3,.title'); return { cls: String(e.className).slice(0, 60), pt: s.paddingTop, pb: s.paddingBottom, mt: s.marginTop, bg: s.backgroundColor, h: Math.round(e.getBoundingClientRect().height), title: h ? h.textContent.trim().replace(/\s+/g, ' ').slice(0, 50) : '' }; });
  return { url: location.href, vw: innerWidth, docH: document.documentElement.scrollHeight, fonts: top(fonts), text: top(text), bg: top(bg), border: top(border, 8), radius: top(radius, 10), sizes: top(sizes, 24), heads, p, buttons, inputs, header, footer, container, sections };
};

const browser = await puppeteer.launch({ executablePath: CHROME, headless: true });
const out = {};
for (const [id, url] of PAGES) {
  if (only && !only.includes(id)) continue;
  out[id] = {};
  for (const w of [1440, 390]) {
    const page = await browser.newPage();
    await page.setUserAgent('Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36');
    await page.setViewport({ width: w, height: 900, deviceScaleFactor: 1 });
    try { await page.goto(url, { waitUntil: 'networkidle2', timeout: 60000 }); } catch (e) { console.log('timeout', id, w); }
    await page.evaluate(() => { document.querySelector('.cookie-consent')?.remove(); });
    await page.evaluate(() => document.fonts.ready);
    out[id][w] = await page.evaluate(collect);
    console.log(id, w, out[id][w].docH);
    await page.close();
  }
}
await browser.close();
const file = only ? `audit/data-${only.join('_')}.json` : 'audit/data.json';
writeFileSync(file, JSON.stringify(out, null, 1));
console.log(file);
