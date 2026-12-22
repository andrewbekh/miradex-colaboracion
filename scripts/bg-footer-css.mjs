// Computed styles of the miradex.bg footer at 1440 and 390, for the audit.
import puppeteer from 'puppeteer-core';
const b = await puppeteer.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: 'new' });
const p = await b.newPage();
await p.setUserAgent('Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36');
for (const w of [1440, 390]) {
  await p.setViewport({ width: w, height: 900 });
  await p.goto('https://miradex.bg/', { waitUntil: 'networkidle2' });
  const r = await p.evaluate(() => {
    const f = document.querySelector('footer.footer');
    const fy = f.getBoundingClientRect().top;
    const st = (e) => { const s = getComputedStyle(e); const r = e.getBoundingClientRect(); return [e.tagName + '.' + (typeof e.className === 'string' ? e.className : ''), Math.round(r.x), Math.round(r.y - fy), Math.round(r.width), Math.round(r.height), s.display, s.gridTemplateColumns, s.flexDirection, s.gap, s.padding, s.margin, s.fontSize, s.fontWeight, s.lineHeight, s.color].join(' | '); };
    return [...f.querySelectorAll('*')].filter((e) => e.getBoundingClientRect().width > 0 && !['path','svg','img','use','rect','circle','g'].includes(e.tagName.toLowerCase())).slice(0, 70).map(st);
  });
  console.log('=== ' + w); console.log(r.join('\n'));
}
await b.close();
