// Builds src/data/gallery.json from the collected miradex.bg gallery (scripts/bg-gallery-data.mjs) and downloads
// photos and icons into public/img/gallery. Names and colours are translated to Russian.
// Usage: node scripts/build-gallery.mjs <bg-gallery.json>
import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { basename } from 'node:path';

const src = JSON.parse(readFileSync(process.argv[2], 'utf8'));
const BG = 'https://miradex.bg';
const UA = 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36';
mkdirSync('public/img/gallery/icons', { recursive: true });

const catNames = { 'Щора': 'Жалюзи', 'Ранчо': 'Ранчо', 'Ромб': 'Ромб', 'Летви': 'Штакетник', 'Облицовки': 'Облицовка', 'Hörmann': 'Hörmann' };
const childNames = { 'Декоративни метални панели Sena': 'Декоративные металлические панели Sena', 'Фасадна облицовка Метален сайдинг': 'Фасадная облицовка Металлический сайдинг' };
const colors = {
  'Антрацит RAL 7016': 'Антрацит RAL 7016', 'Тъмен орех': 'Тёмный орех', 'Графитно сиво RAL 7024': 'Графитовый серый RAL 7024',
  'Златен дъб гланц': 'Золотой дуб глянец', 'Сиво - кафяво RAL 8019': 'Серо-коричневый RAL 8019', 'Орех гланц': 'Орех глянец',
  'Смолисто черно RAL 9005': 'Смоляно-чёрный RAL 9005', 'Бял гланц RAL 9002': 'Белый глянец RAL 9002', 'Бял дъб': 'Белый дуб',
  'Шоколадово кафяво RAL 8017': 'Шоколадно-коричневый RAL 8017', 'Виненочервено RAL 3005': 'Винно-красный RAL 3005',
  'Окисово червено RAL 3009': 'Оксидно-красный RAL 3009', 'Сив дъб': 'Серый дуб', 'Бял гланц': 'Белый глянец',
  'Мъхесто зелено RAL 6005': 'Зелёный мох RAL 6005',
};
const missing = new Set();
const jobs = new Map(); // remote url -> local path

const icon = (path) => {
  if (!path) return null;
  const p = path.startsWith('/') ? path : '/image/' + path;
  const local = '/img/gallery/icons/' + p.split('/').slice(-2).join('-');
  jobs.set(BG + p, 'public' + local);
  return local;
};
const photo = (s) => {
  const remote = s.src.startsWith('http') ? s.src : BG + s.src;
  const local = '/img/gallery/' + basename(new URL(remote).pathname);
  jobs.set(remote, 'public' + local);
  let model = (s.model ?? '').replace('Ronb', 'Romb');
  let color = '';
  if (s.model) {
    const c = s.caption.split('|').pop().trim();
    color = colors[c] ?? c;
    if (!colors[c]) missing.add(c);
  } else {
    model = 'Hörmann';
    color = 'Алюминиевые ограждения и ворота';
  }
  return { src: local, model, color, icon: icon(s.icon) };
};

const cats = src.cats.map((c) => ({
  id: c.id, name: catNames[c.name] ?? c.name, icon: icon(c.icon),
  children: c.children.map((ch) => ({ id: ch.id, name: childNames[ch.name] ?? ch.name, icon: icon(ch.icon), photos: ch.slides.map(photo) })),
  photos: (c.slides ?? []).map(photo),
}));
const all = src.initial.map(photo);
writeFileSync('src/data/gallery.json', JSON.stringify({ all, cats }, null, 1));
if (missing.size) console.log('untranslated:', [...missing]);

let n = 0, skip = 0, fail = 0;
const list = [...jobs];
const worker = async () => {
  while (list.length) {
    const [url, out] = list.shift();
    if (existsSync(out)) { skip++; continue; }
    try {
      const r = await fetch(url, { headers: { 'User-Agent': UA } });
      if (!r.ok) throw new Error(r.status);
      writeFileSync(out, Buffer.from(await r.arrayBuffer())); n++;
    } catch (e) { fail++; console.log('fail', url, e.message); }
  }
};
await Promise.all(Array.from({ length: 6 }, worker));
console.log({ photos: all.length, files: jobs.size, downloaded: n, skipped: skip, failed: fail });
