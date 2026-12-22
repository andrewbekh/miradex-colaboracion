// Final audit: every computed value used on miradex.bg pages vs ours, and where ours differ.
// Collects text styles (font, size, weight, line height, colour, letter spacing, case), backgrounds, borders, radii,
// shadows, button and input boxes, and section paddings, at 1440 and 390.
// Usage: node scripts/audit-diff.mjs <outDir>  -> <outDir>/diff.json
import puppeteer from 'puppeteer-core';
import { writeFileSync } from 'node:fs';
const out = process.argv[2] ?? 'audit';
const L = process.env.BASE ?? 'http://localhost:4321';
const BG = [
  'https://miradex.bg/', 'https://miradex.bg/cooperation/', 'https://miradex.bg/company/', 'https://miradex.bg/manufacturer/',
  'https://miradex.bg/contact-us/', 'https://miradex.bg/faq/', 'https://miradex.bg/reviews/', 'https://miradex.bg/atlas/',
];
const OUR = ['/colaboracion', '/colaboracion/vender', '/colaboracion/vender-e-instalar', '/colaboracion/proyectos', '/colaboracion/recomendar', '/colaboracion/negocio-miradex', '/colaboracion/para/arquitectos'];
const UA = 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36';

const collect = () => {
  const vis = (e) => { const r = e.getBoundingClientRect(); const s = getComputedStyle(e); return r.width > 0 && r.height > 0 && s.visibility !== 'hidden' && s.display !== 'none' && s.opacity !== '0'; };
  const path = (e) => { const p = []; let n = e; for (let i = 0; n && n !== document.body && i < 4; i++, n = n.parentElement) p.unshift(n.tagName.toLowerCase() + (typeof n.className === 'string' && n.className.trim() ? '.' + n.className.trim().split(/\s+/).filter((c) => !c.startsWith('astro-')).slice(0, 2).join('.') : '')); return p.join(' > '); };
  const R = {};
  const add = (kind, val, e, w = 1) => { const k = R[kind] ??= {}; const v = (k[val] ??= { n: 0, at: [] }); v.n += w; if (v.at.length < 4) { const p = path(e); if (!v.at.includes(p)) v.at.push(p); } };
  const own = (e) => [...e.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim().length > 1);
  for (const e of document.body.querySelectorAll('*')) {
    if (!vis(e)) continue;
    if (e.closest('svg')) continue;
    const s = getComputedStyle(e);
    if (own(e)) {
      add('font', s.fontFamily.split(',')[0].replace(/["']/g, '').trim(), e);
      add('type', `${s.fontSize}/${s.lineHeight} w${s.fontWeight}${s.letterSpacing !== 'normal' && s.letterSpacing !== '0px' ? ' ls' + s.letterSpacing : ''}${s.textTransform !== 'none' ? ' ' + s.textTransform : ''}`, e);
      add('color', s.color, e);
    }
    if (s.backgroundColor !== 'rgba(0, 0, 0, 0)') add('bg', s.backgroundColor, e);
    for (const side of ['Top', 'Bottom', 'Left', 'Right']) if (parseFloat(s[`border${side}Width`]) > 0 && s[`border${side}Style`] !== 'none') add('border', `${s[`border${side}Width`]} ${s[`border${side}Color`]}`, e);
    if (parseFloat(s.borderTopLeftRadius) > 0) add('radius', s.borderTopLeftRadius, e);
    if (s.boxShadow !== 'none') add('shadow', s.boxShadow, e);
    const cls = typeof e.className === 'string' ? e.className : '';
    if (e.matches('button, a.btn, .btn, [class*=btn], input[type=submit]') && !e.closest('nav')) {
      const r = e.getBoundingClientRect();
      if (r.height >= 30) add('button', `h${Math.round(r.height)} pad ${s.padding} r${s.borderTopLeftRadius} ${s.fontSize}/${s.fontWeight} bg ${s.backgroundColor} c ${s.color} b ${s.borderTopWidth} ${s.borderTopColor}`, e);
    }
    if (e.matches('input:not([type=checkbox]):not([type=radio]):not([type=hidden]), select, textarea')) {
      const r = e.getBoundingClientRect();
      add('input', `h${Math.round(r.height)} pad ${s.padding} r${s.borderTopLeftRadius} ${s.fontSize} b ${s.borderTopWidth} ${s.borderTopColor} sh ${s.boxShadow}`, e);
    }
    if (/^H[1-6]$/.test(e.tagName) || /title/.test(cls)) add('heading', `${e.tagName} ${s.fontSize}/${s.lineHeight} w${s.fontWeight} ${s.color}${s.textTransform !== 'none' ? ' ' + s.textTransform : ''}`, e);
  }
  const secs = [...document.querySelectorAll('section, .section, main > *')].filter(vis);
  for (const e of secs) { const s = getComputedStyle(e); if (parseFloat(s.paddingTop) || parseFloat(s.paddingBottom)) add('section', `pt ${s.paddingTop} pb ${s.paddingBottom}`, e); }
  const c = [...document.querySelectorAll('.container')].find(vis);
  if (c) { const s = getComputedStyle(c); add('container', `w${Math.round(c.getBoundingClientRect().width)} pad ${s.paddingLeft}`, c); }
  return R;
};

const merge = (into, r, page) => { for (const [k, vals] of Object.entries(r)) { into[k] ??= {}; for (const [v, o] of Object.entries(vals)) { const t = (into[k][v] ??= { n: 0, at: [], pages: [] }); t.n += o.n; for (const a of o.at) if (t.at.length < 5 && !t.at.includes(a)) t.at.push(a); if (!t.pages.includes(page)) t.pages.push(page); } } };

const b = await puppeteer.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: 'new' });
const p = await b.newPage();
await p.setUserAgent(UA);
const res = {};
for (const w of [1440, 390]) {
  await p.setViewport({ width: w, height: 900 });
  const theirs = {}, ours = {};
  for (const u of BG) { try { await p.goto(u, { waitUntil: 'networkidle2', timeout: 60000 }); merge(theirs, await p.evaluate(collect), u.replace('https://miradex.bg', '')); } catch (e) { console.log('fail', u, e.message); } }
  for (const u of OUR) { await p.goto(L + u, { waitUntil: 'networkidle2' }); merge(ours, await p.evaluate(collect), u); }
  const diff = {};
  for (const [k, vals] of Object.entries(ours)) {
    diff[k] = Object.entries(vals).filter(([v]) => !theirs[k]?.[v]).sort((a, b) => b[1].n - a[1].n).map(([v, o]) => ({ v, ...o }));
  }
  res[w] = { theirs: Object.fromEntries(Object.entries(theirs).map(([k, vals]) => [k, Object.entries(vals).sort((a, b) => b[1].n - a[1].n).map(([v, o]) => ({ v, n: o.n, at: o.at.slice(0, 2) }))])), diff };
  console.log(w, Object.fromEntries(Object.entries(res[w].diff).map(([k, v]) => [k, v.length])));
}
writeFileSync(out + '/diff.json', JSON.stringify(res, null, 1));
await b.close();
