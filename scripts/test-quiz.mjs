// Smoke test for the hub quiz (narrowing, 30.11): one business, then «продавать сами?» and «кто делает монтаж?» when needed.
// Each case prints the formats shown (main first), their ?type= links, and which questions are visible.
import puppeteer from 'puppeteer-core';
const b = await puppeteer.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: true });
const p = await b.newPage();
await p.setViewport({ width: 1440, height: 900 });
await p.goto('http://localhost:4321/colaboracion', { waitUntil: 'networkidle0' });
const click = (sel) => p.evaluate((s) => document.querySelector(s).click(), sel);
const state = () => p.evaluate(() => {
  const shown = [...document.querySelectorAll('[data-res]:not([hidden])')].sort((a, c) => a.style.order - c.style.order)
    .map((e) => `${e.querySelector('[data-res-label]').textContent}: ${e.dataset.res} ${e.querySelector('[data-res-link]').getAttribute('href')}`);
  const steps = [...document.querySelectorAll('[data-step]')].filter((e) => !e.hidden).map((e) => e.dataset.step);
  return `steps [${steps.join(',')}] -> ${shown.join(' | ') || '(none)'}`;
});
const cases = [
  ['Заборы, nothing else', ['input[value="Заборы и ограждения"]']],
  ['Заборы + да', ['input[name="quiz_sell"][value="yes"]']],
  ['Заборы + да + своя бригада', ['input[name="quiz_install"][value="own"]']],
  ['Заборы + да + другие', ['input[name="quiz_install"][value="others"]']],
  ['Заборы + нет', ['input[name="quiz_sell"][value="no"]']],
  ['Отели', ['input[value="Отели и коммерческие объекты"]']],
  ['Строительство', ['input[value="Строительство и подряд"]']],
  ['Дистрибуция + да', ['input[value="Дистрибуция и опт"]', 'input[name="quiz_sell"][value="yes"]']],
  ['Монтаж и бригады + да', ['input[value="Монтаж и бригады"]', 'input[name="quiz_sell"][value="yes"]']],
  ['Новый бизнес', ['input[value="Новый бизнес или стартап"]']],
];
for (const [name, sels] of cases) { for (const s of sels) await click(`[data-quiz] ${s}`); console.log(name.padEnd(28), await state()); }
console.log('cta:', JSON.stringify(await p.$eval('[data-quiz-cta]', (e) => ({ ...e.dataset }))));
await click('[data-quiz-cta]');
await new Promise((r) => setTimeout(r, 300));
console.log('modal:', await p.$eval('#lead-modal [data-scenario-select]', (s) => s.value), '|', await p.$eval('#lead-modal [data-business-select]', (s) => s.value), '|', await p.$eval('#lead-modal [data-quiz-answers]', (s) => s.value));
await b.close();
