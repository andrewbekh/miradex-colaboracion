// Screenshots of the miradex.bg desktop submenus (Каталог, Полезна информация, За нас) for the audit.
import puppeteer from 'puppeteer-core';
const out = process.argv[2] ?? 'public/audit/shots';
const b = await puppeteer.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: 'new' });
const p = await b.newPage();
await p.setUserAgent('Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36');
await p.setViewport({ width: 1440, height: 900 });
await p.goto('https://miradex.bg/', { waitUntil: 'networkidle2' });
const names = ['catalog', 'info', 'about'];
for (let i = 0; i < 3; i++) {
  const a = (await p.$$('.header-main li.nav-item--parent > a'))[i];
  await p.mouse.move(5, 800);
  await new Promise((r) => setTimeout(r, 400));
  await a.hover();
  await new Promise((r) => setTimeout(r, 700));
  await p.screenshot({ path: out + '/submenu-' + names[i] + '-bg-1440.png', clip: { x: 0, y: 0, width: 1440, height: 700 } });
}
await b.close();
