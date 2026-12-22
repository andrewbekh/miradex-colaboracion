// Global settings.

export const site = {
  lang: 'ru',
  /** Draft for client review: every page is noindex and robots.txt blocks crawlers. Set to false at launch. */
  draft: true,
  /** Header item label. Client decides the final Spanish one: 'Colaboración' | 'Profesionales' | 'Para empresas' */
  navLabel: 'Сотрудничество',
  hubPath: '/colaboracion',
  contacts: {
    phone: '+34 864 893 000',            // miradex.es footer, Alex 22.12.2026
    whatsapp: null as string | null,     // placeholder: WhatsApp number (34XXXXXXXXX); without it the button links to #whatsapp
    email: 'info@miradex.es',
  },
  /** Where the lead form posts. null = demo mode (validates, shows success, logs payload). */
  formEndpoint: null as string | null,
  privacyUrl: '#',
  responsePromise: 'Ответим в течение 24 часов. Без обязательств, данные конфиденциальны.',
};

export const whatsappHref = (text = 'Здравствуйте, хочу обсудить сотрудничество с MIRADEX') =>
  site.contacts.whatsapp ? `https://wa.me/${site.contacts.whatsapp}?text=${encodeURIComponent(text)}` : '#whatsapp';
