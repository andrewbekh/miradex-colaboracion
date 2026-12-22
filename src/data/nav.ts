// Main site navigation (structure follows miradex.bg). Catalog URLs point to the future Spanish main site.
import { sectors, sectorHref } from './sectors';
import { site } from './site';

export const mainNav = [
  { label: 'Каталог', href: '#', hasMenu: true },
  { label: 'Галерея', href: '#' },
  { label: 'Калькулятор', href: '#' },
  { label: 'Полезная информация', href: '#', hasMenu: true },
  { label: 'О нас', href: '#', hasMenu: true },
];

/** Product directions: one approved text for all pages. Industry pages may adapt `text`, never the names or facts.
 *  `images`: two photos side by side, because the cladding card shows two groups of materials; no src = grey placeholder.
 *  The gate photo and the SENA photo are provisional. */
export const productLines: { id: string; title: string; text: string; images: { src?: string; alt: string; label?: string; labelMore?: string }[] }[] = [
  {
    id: 'vallas',
    title: 'Металлические ограждения',
    text: 'Жалюзи, ромб, ранчо и штакетник. Более 10 моделей, индивидуальные размеры и свыше 25 цветовых решений.',
    images: [{ src: '/img/photos/terra-pro-white.jpg', alt: 'Металлическое ограждение Terra Pro, белый RAL 9002' }],
  },
  {
    id: 'revestimientos',
    title: 'Металлическая облицовка',
    text: 'Фасадный сайдинг Saturn, Jupiter и Venus, а также декоративные металлические рейки SENA для фасадов, стен и потолков.',
    images: [
      { src: '/img/photos/siding-grey-building.jpg', alt: 'Фасад здания с металлическим сайдингом', label: 'Фасад', labelMore: ': Saturn, Jupiter, Venus' },
      { src: '/img/photos/sena-facade.jpg', alt: 'Декоративные металлические рейки SENA на стене дома', label: 'Рейки SENA' },
    ],
  },
  {
    id: 'sistemas',
    title: 'Системы для ограждений',
    text: 'Столбы, крепёжные элементы, ворота, калитки и сопутствующие конструкции для оформления объекта в едином архитектурном стиле.',
    images: [{ src: '/img/photos/romb-pro-gate.jpg', alt: 'Ворота и калитка Romb Pro, антрацит RAL 7016' }],
  },
];

/** Footer B2B map: every audience links to its own industry page. */
export const sectorLinks = sectors.map((s) => ({ label: s.name, href: sectorHref(s.id) }));

/** Footer columns copied from miradex.bg (22.12.2026), translated; links are placeholders until the Spanish site has the pages.
 *  The catalogue list mirrors theirs: the client confirms which categories exist in Spain. */
export const footerCols: { title: string; links: { label: string; href: string }[] }[] = [
  { title: 'Каталог', links: [
    'Все модели', 'Металлические панели типа Жалюзи', 'Металлические панели типа Ромб',
    'Металлические панели типа Ранчо', 'Металлический штакетник для ограждения', 'Ограждающие панели',
    'Столбы и конструкции для ограждения', 'Фасадная облицовка Металлический сайдинг', 'Профлист',
    'Декоративные металлические панели Sena', 'Бетонные блоки для ограждения', 'Металлические ворота и калитки',
    'Покраска металла', 'Садовые системы хранения', 'Алюминиевые системы Hörmann',
  ].map((label) => ({ label, href: '#' })) },
  { title: 'О нас', links: [
    { label: 'Компания', href: '#' }, { label: 'Производство', href: '#' },
    { label: 'Сотрудничество', href: '/colaboracion' }, { label: 'Контакты', href: '#' },
  ] },
  { title: 'Полезная информация', links: [
    'Калькулятор', 'Виды монтажа', 'Каталог по цветам', 'Часто задаваемые вопросы', 'Блог',
    'О видах ограждений', 'Инструкции по монтажу', 'Варианты применения',
  ].map((label) => ({ label, href: '#' })) },
  { title: 'Юридическая информация', links: [
    'Общие условия', 'Политика конфиденциальности', 'Политика использования cookie', 'Доставка и оплата',
    'Возврат и обмен', 'Форма возврата', 'Сертификат авторизованного дистрибьютора',
  ].map((label) => ({ label, href: label === 'Политика конфиденциальности' ? site.privacyUrl : '#' })) },
];
