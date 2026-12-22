// Side by side crops for the audit page: the same element on miradex.bg and in our section.
// Usage: node scripts/audit-shots.mjs [jobId,jobId]  -> public/audit/shots/<job>-<bg|our>-<w>.png
import puppeteer from 'puppeteer-core';
import { mkdirSync } from 'node:fs';

const CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const L = process.env.BASE ?? 'http://localhost:4321';
const BG = 'https://miradex.bg';
const OUT = 'public/audit/shots';
mkdirSync(OUT, { recursive: true });

// how: 'top' = clip from page top to the bottom of `sel`; 'el' = element; 'view' = viewport after action; 'scrolltop' = top strip after scrolling
const jobs = [
  { id: 'header', bg: { url: BG + '/', how: 'top', sel: { 1440: '.header-main', 390: '.refresh-mobile-links' } }, our: { url: L + '/colaboracion', how: 'top', sel: { 1440: '.hd', 390: '.hd-row' } } },
  { id: 'sticky', bg: { url: BG + '/', how: 'scrolltop', h: { 1440: 160, 390: 160 } }, our: { url: L + '/colaboracion', how: 'scrolltop', h: { 1440: 160, 390: 160 } } },
  { id: 'dropdown', only: [1440], bg: { url: BG + '/', how: 'view', act: 'bgAbout', clip: 520 }, our: { url: L + '/colaboracion', how: 'view', act: 'ourCollab', clip: 520 } },
  { id: 'burger', only: [390], bg: { url: BG + '/', how: 'view', act: 'bgBurger' }, our: { url: L + '/colaboracion', how: 'view', act: 'ourBurger' } },
  { id: 'first', bg: { url: BG + '/cooperation/', how: 'view' }, our: { url: L + '/colaboracion/vender', how: 'view' } },
  { id: 'firsthub', bg: { url: BG + '/', how: 'view' }, our: { url: L + '/colaboracion', how: 'view' } },
  { id: 'advantages', bg: { url: BG + '/cooperation/', how: 'el', title: 'Защо да изберете Miradex' }, our: { url: L + '/colaboracion', how: 'el', title: 'Почему MIRADEX' } },
  { id: 'offers', bg: { url: BG + '/cooperation/', how: 'el', title: 'Гъвкави решения', maxH: 1800 }, our: { url: L + '/colaboracion', how: 'el', title: 'Пять форматов', maxH: 1800 } },
  { id: 'faq', bg: { url: BG + '/', how: 'el', sel: '.section-faq' }, our: { url: L + '/colaboracion', how: 'el', title: 'Часто задаваемые вопросы' } },
  { id: 'cta', bg: { url: BG + '/cooperation/', how: 'el', title: 'Имате въпроси' }, our: { url: L + '/colaboracion', how: 'el', sel: '.ff' } },
  { id: 'form', bg: { url: BG + '/contact-us/', how: 'el', sel: '.section-contacts form, section[class*=section-contac] form' }, our: { url: L + '/colaboracion', how: 'el', sel: '.ff form' } },
  { id: 'popup', bg: { url: BG + '/', how: 'view', act: 'bgPopup' }, our: { url: L + '/colaboracion', how: 'view', act: 'ourPopup' } },
  { id: 'footer', bg: { url: BG + '/', how: 'el', sel: 'footer.footer' }, our: { url: L + '/colaboracion', how: 'el', sel: 'footer.ft' } },
  { id: 'floats', bg: { url: BG + '/company/', how: 'view', act: 'scrollMid' }, our: { url: L + '/colaboracion/vender', how: 'view', act: 'scrollMid' } },
];
const pick = process.argv[2]?.split(',');

const acts = {
  async bgAbout(p) { await p.evaluate(() => { const li = [...document.querySelectorAll('.header-main li.nav-item--parent')].find((l) => /За нас/.test(l.textContent)); li?.querySelector('a')?.dispatchEvent(new MouseEvent('mouseover', { bubbles: true })); }); const a = await p.$$('.header-main li.nav-item--parent > a'); for (const h of a) { const t = await h.evaluate((e) => e.textContent); if (/За нас/.test(t)) { await h.hover(); await h.click().catch(() => {}); } } },
  async ourCollab(p) { await p.click('[data-dropdown-toggle]'); },
  async bgBurger(p) { await p.click('.menu-trigger'); },
  async ourBurger(p) { const b = await p.$('[data-burger]'); if (b) await b.click(); },
  async bgPopup(p) { await p.evaluate(() => [...document.querySelectorAll('a[href="#popup-callback"], .js-popup')].find((e) => e.offsetWidth && /обаждане/i.test(e.textContent))?.click()); },
  async ourPopup(p) { await p.evaluate(() => [...document.querySelectorAll('[data-callback]')].find((e) => e.offsetWidth)?.click()); },
  async scrollMid(p) { await p.evaluate(() => window.scrollTo(0, 2200)); },
};

const clean = () => {
  for (const s of ['.cookie-consent', '.push-notification-prompt', '.grecaptcha-badge', '#cookie', '[class*=cookie]']) document.querySelectorAll(s).forEach((e) => e.remove());
};
const prep = async (page) => {
  await page.evaluate(clean);
  await page.evaluate(() => document.fonts.ready);
  await page.evaluate(async () => {
    document.querySelectorAll('img[loading="lazy"]').forEach((i) => i.setAttribute('loading', 'eager'));
    for (let y = 0; y < document.documentElement.scrollHeight; y += 600) { window.scrollTo(0, y); await new Promise((r) => setTimeout(r, 60)); }
    window.scrollTo(0, 0);
    await new Promise((r) => setTimeout(r, 500));
  });
  await page.evaluate(clean);
};

const browser = await puppeteer.launch({ executablePath: CHROME, headless: true });
for (const job of jobs) {
  if (pick && !pick.includes(job.id)) continue;
  for (const w of job.only ?? [1440, 390]) {
    for (const side of ['bg', 'our']) {
      const j = job[side];
      const page = await browser.newPage();
      await page.setUserAgent('Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36');
      await page.setViewport({ width: w, height: w < 800 ? 844 : 900, deviceScaleFactor: w < 800 ? 2 : 1 });
      try { await page.goto(j.url, { waitUntil: 'networkidle2', timeout: 60000 }); } catch { console.log('slow', j.url); }
      await prep(page);
      const file = `${OUT}/${job.id}-${side}-${w}.png`;
      try {
        if (j.how === 'top') {
          const sel = typeof j.sel === 'string' ? j.sel : j.sel[w];
          const b = await page.evaluate((s) => { const e = [...document.querySelectorAll(s)].find((x) => x.offsetHeight); const r = e.getBoundingClientRect(); return r.bottom + scrollY; }, sel);
          await page.screenshot({ path: file, clip: { x: 0, y: 0, width: w, height: Math.ceil(b) } });
        } else if (j.how === 'scrolltop') {
          await page.evaluate(async () => { window.scrollTo(0, 1500); await new Promise((r) => setTimeout(r, 300)); window.scrollTo(0, 1400); await new Promise((r) => setTimeout(r, 900)); });
          await page.evaluate(clean);
          await page.screenshot({ path: file, clip: { x: 0, y: 0, width: w, height: j.h[w] } });
        } else if (j.how === 'view') {
          if (j.act) { await acts[j.act](page); await new Promise((r) => setTimeout(r, 900)); await page.evaluate(clean); }
          await page.screenshot({ path: file, clip: j.clip ? { x: 0, y: 0, width: w, height: j.clip } : undefined });
        } else {
          const h = await page.evaluateHandle((sel, title) => {
            if (sel) return sel.split(',').map((s) => [...document.querySelectorAll(s.trim())].find((x) => x.offsetHeight)).find(Boolean);
            const t = [...document.querySelectorAll('h1,h2,h3')].find((x) => x.offsetHeight && x.textContent.includes(title));
            return t?.closest('section') ?? t?.parentElement;
          }, j.sel ?? null, j.title ?? null);
          const el = h.asElement();
          if (!el) throw new Error('no element');
          await page.evaluate(() => { document.querySelectorAll('*').forEach((e) => { const s = getComputedStyle(e); if (s.position === 'fixed') e.style.visibility = 'hidden'; }); const st = document.createElement('style'); st.textContent = '.header-main,.header-top,body>header,.header-mobile,.refresh-mobile-links,.header-nmenu,.social-callback,.topbar,.hd,.sb,.tt{display:none!important}'; document.head.append(st); });
          await el.evaluate((e) => e.scrollIntoView({ block: 'start' }));
          await new Promise((r) => setTimeout(r, 400));
          const box = await el.evaluate((e) => { const r = e.getBoundingClientRect(); return { x: 0, y: r.top + scrollY, width: innerWidth, height: r.height }; });
          if (j.maxH && box.height > j.maxH) box.height = j.maxH;
          await page.screenshot({ path: file, clip: box, captureBeyondViewport: true });
        }
        console.log(file);
      } catch (e) { console.log('FAIL', file, e.message); }
      await page.close();
    }
  }
}
await browser.close();
