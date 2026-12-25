export type Locale = 'en' | 'zh-hant';

export interface GearItem {
  category: { en: string; 'zh-hant': string };
  name: string;
  note: { en: string; 'zh-hant': string };
}

export const SITE = {
  /**
   * Rename your journal here — updates the masthead, page titles, footer, and metadata.
   */
  name: {
    en: 'Field Notes',
    'zh-hant': '旅途手記',
  },
  tagline: {
    en: 'A quiet photo journal of places passed through slowly.',
    'zh-hant': '慢行旅途中的影像日記，記錄每一段光影與停留。',
  },
  author: {
    name: {
      en: 'Alberto',
      'zh-hant': 'Alberto',
    },
    location: {
      en: 'Taiwan',
      'zh-hant': '台灣',
    },
    bio: {
      en: [
        'I photograph trips the way I keep a notebook: unhurried, attentive to quiet streets, shifting weather, and the ordinary pauses between landmarks.',
        'Each entry gathers a sequence of frames alongside short reflections written while the light and air of a place still feel close.',
      ],
      'zh-hant': [
        '我習慣像寫筆記一樣拍攝旅行——放慢腳步，留意安靜的街角、變幻的天色，以及景點之間那些平凡卻真實的停頓。',
        '每一篇文章都將一組影像與簡短的文字並置，趁著當時的光線與空氣還留在記憶裡，把它們慢慢整理成冊。',
      ],
    },
  },
  /**
   * Cloudflare R2 public base URL (custom domain or r2.dev URL).
   * Leave PUBLIC_MEDIA_BASE_URL empty in .env to serve local sample images from /public.
   */
  mediaBaseUrl: (import.meta.env.PUBLIC_MEDIA_BASE_URL || '').replace(/\/+$/, ''),
  /**
   * Optional social / contact links shown on the About page and footer.
   */
  links: [
    { label: 'Instagram', href: 'https://instagram.com/' },
    { label: 'Email', href: 'mailto:hello@example.com' },
  ],
  /**
   * Gear list displayed on the About & Gear page.
   */
  gear: [
    {
      category: { en: 'Primary Body', 'zh-hant': '主力機身' },
      name: 'Full-Frame Mirrorless Camera',
      note: {
        en: 'Edit this list in src/config/site.ts with your actual camera body.',
        'zh-hant': '可在 src/config/site.ts 中替換為你實際使用的機身型號。',
      },
    },
    {
      category: { en: 'Everyday Prime', 'zh-hant': '日常定焦' },
      name: '35mm f/1.4',
      note: {
        en: 'For walking through alleys, dusk light, and intimate travel scenes.',
        'zh-hant': '適合穿梭巷弄、暮色微光與日常紀實的視角。',
      },
    },
    {
      category: { en: 'Landscape & Detail', 'zh-hant': '風景與細節' },
      name: '24–70mm f/2.8',
      note: {
        en: 'Flexible range when weather shifts quickly on trails and coastlines.',
        'zh-hant': '在山徑與海岸天氣多變時，兼顧廣角與中焦段彈性。',
      },
    },
    {
      category: { en: 'Post-Processing', 'zh-hant': '後期流程' },
      name: 'Adobe Lightroom Classic',
      note: {
        en: 'Exported as high-quality JPEGs, then resized to WebP and uploaded to Cloudflare R2.',
        'zh-hant': '從 Lightroom 輸出高品質 JPEG，再透過腳本轉為 WebP 上傳至 Cloudflare R2。',
      },
    },
  ] satisfies GearItem[],
  /**
   * Free, zero-API-key muted editorial map basemap (Carto Positron GL style).
   * Falls back nicely with warm paper CSS tinting in TripMap.astro.
   */
  mapStyleUrl: 'https://basemaps.cartocdn.com/gl/positron-gl-style/style.json',
} as const;
