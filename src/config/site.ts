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
    en: "Alberto's Trip Journal",
    'zh-hant': '波波旅遊日記',
  },
  tagline: {
    en: 'A simple place to share photos, no likes, no comments, just photos ;)',
    'zh-hant': '不被按讚，分享，留言評論的旅遊分享空間',
  },
  author: {
    name: {
      en: 'Alberto Wang',
      'zh-hant': '波波王',
    },
    location: {
      en: 'Taiwan',
      'zh-hant': '台灣',
    },
    bio: {
      en: [
        'I like Street photography, journalism photography, and similar genres. The ones that make you connect or feel empathy with the subject.',
        'I hope you enjoy the photos and if you feel at least a bit of curiosity on any aspect of the photo, Thank you ',
      ],
      'zh-hant': [
        '我喜歡街頭攝影、紀實新聞攝影以及類似的題材——那些能讓你與拍攝對象產生連結或共鳴的作品。',
        '希望你喜歡這些照片；若其中任何一個畫面能引起你一絲好奇，在此致謝。',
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
    { label: 'Instagram', href: 'https://www.instagram.com/stories/alberto.wy1990/' },
    { label: 'Email', href: 'alberto.wy1990@mail.com' },
  ],
  /**
   * Gear list displayed on the About & Gear page.
   */
  gear: [
    {
      category: { en: 'Primary Body', 'zh-hant': '主力機身' },
      name: 'CANON EOS R6 MARK II',
      note: {
        en: 'My main camera body, which i have been using for 1 year. I try to take my photos in RAW',
        'zh-hant': '目前唯一的相機，使用剛滿一年。 儘量使用RAW檔拍照.',
      },
    },
    {
      category: { en: 'Everyday Prime', 'zh-hant': '日常定焦' },
      name: 'Canon RF 35mm f/1.8',
      note: {
        en: 'Easy & Lightweight.  Best for walking through alleys, low light, and travel scenes with tight corners.',
        'zh-hant': '輕便好攜帶。專為穿梭巷弄、弱光環境與狹窄街景的旅拍而生.',
      },
    },
    {
      category: { en: 'Portrait king', 'zh-hant': '大頭照王' },
      name: 'Canon EF 50mm f/1.8',
      note: {
        en: 'Cheap and great to use. ',
        'zh-hant': '便宜又好用，真的無敵.',
      },
    },
    {
      category: { en: 'Landscape & Travel Zoom lens', 'zh-hant': '風景及旅遊變焦鏡' },
      name: 'Canon EF 24–70mm f/4',
      note: {
        en: 'When low light is less of a problem than changing lenses.',
        'zh-hant': '比起低光，更不想頻繁換鏡頭的時候.',
      },
    },
    {
      category: { en: 'Post-Processing', 'zh-hant': '後製軟體' },
      name: 'Adobe Lightroom Classic',
      note: {
        en: 'Basic post-processing in Lightroom, then hosted on Cloudflare.',
        'zh-hant': '使用Lightroom簡單後製照片再上傳到Cloudflare.',
      },
    },
  ] satisfies GearItem[],
  /**
   * Free, zero-API-key muted editorial map basemap (Carto Positron GL style).
   * Falls back nicely with warm paper CSS tinting in TripMap.astro.
   */
  mapStyleUrl: 'https://basemaps.cartocdn.com/gl/positron-gl-style/style.json',
} as const;
