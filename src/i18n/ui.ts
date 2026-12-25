import type { Locale } from '../config/site';

export const DEFAULT_LOCALE: Locale = 'en';
export const LOCALES: Locale[] = ['en', 'zh-hant'];

export const LOCALE_LABELS: Record<Locale, string> = {
  en: 'EN',
  'zh-hant': '繁中',
};

export const UI = {
  en: {
    nav: {
      journal: 'Journal',
      map: 'Map',
      about: 'About',
    },
    home: {
      featuredLabel: 'Latest Entry',
      readStory: 'Read story',
      exploreChapters: 'Explore trip',
      allTrips: 'All Trips',
      filters: {
        all: 'All',
        year: 'Year',
        region: 'Region',
        tag: 'Tag',
        reset: 'Reset',
        showingCount: 'showing {count} of {total}',
        empty: 'No trips match the selected filters.',
      },
      chaptersCount: '{count} chapters',
      singleStory: 'Single entry',
      fallbackBadge: 'EN',
    },
    trip: {
      backToJournal: '← Back to journal',
      backToTrip: '← Back to {trip}',
      chaptersHeading: 'Chapters',
      routeHeading: 'Route & Stops',
      readChapter: 'Read chapter',
      prevChapter: 'Previous chapter',
      nextChapter: 'Next chapter',
      chapterLabel: 'Chapter {num}',
      dateRange: '{start} – {end}',
      fallbackNotice: 'This entry is currently written in English only.',
      stopsCount: '{count} stops',
      photosCount: '{count} photos',
    },
    map: {
      title: 'Trip Map',
      subtitle: 'Every recorded stop across the journal. Select a pin or trip below to trace the route.',
      allTrips: 'All Trips',
      openTrip: 'Open story →',
      stopsLabel: 'stops',
      noStops: 'No GPS stops recorded yet.',
    },
    about: {
      title: 'About & Gear',
      subtitle: 'Notes on the camera bag, the journal format, and how these trips are archived.',
      gearHeading: 'Camera Bag & Workflow',
      contactHeading: 'Elsewhere',
      archiveNoteHeading: 'About This Archive',
      archiveNoteBody:
        'Built as a static editorial journal with Markdown/MDX entries, responsive WebP photography served from Cloudflare R2, and open-data maps powered by MapLibre and OpenStreetMap.',
    },
    footer: {
      colophon: 'Photographed & written slowly.',
      top: 'Back to top ↑',
    },
  },
  'zh-hant': {
    nav: {
      journal: '旅誌',
      map: '地圖',
      about: '關於',
    },
    home: {
      featuredLabel: '最新篇章',
      readStory: '閱讀文章',
      exploreChapters: '探索旅程',
      allTrips: '全部旅程',
      filters: {
        all: '全部',
        year: '年份',
        region: '地區',
        tag: '標籤',
        reset: '重設',
        showingCount: '顯示 {count} / {total} 篇',
        empty: '找不到符合篩選條件的旅程。',
      },
      chaptersCount: '{count} 個篇章',
      singleStory: '單篇遊記',
      fallbackBadge: '英文原文',
    },
    trip: {
      backToJournal: '← 返回旅誌',
      backToTrip: '← 返回《{trip}》',
      chaptersHeading: '旅程篇章',
      routeHeading: '路線與停留點',
      readChapter: '閱讀篇章',
      prevChapter: '上一篇',
      nextChapter: '下一篇',
      chapterLabel: '第 {num} 章',
      dateRange: '{start} – {end}',
      fallbackNotice: '本篇目前僅提供英文原文，未來會陸續補上繁體中文版本。',
      stopsCount: '{count} 個地點',
      photosCount: '{count} 張照片',
    },
    map: {
      title: '旅行地圖',
      subtitle: '記錄旅途中每一處座標。點選地圖上的標記或下方旅程列表即可檢視路線。',
      allTrips: '所有旅程',
      openTrip: '閱讀遊記 →',
      stopsLabel: '個停留點',
      noStops: '尚未建立 GPS 座標。',
    },
    about: {
      title: '關於與器材',
      subtitle: '關於隨身相機包、書寫方式與這個影像檔案庫的製作方式。',
      gearHeading: '器材與後期流程',
      contactHeading: '聯絡方式',
      archiveNoteHeading: '關於本站',
      archiveNoteBody:
        '以靜態網頁與 Markdown/MDX 檔案構成的影像日誌，照片經轉檔為 WebP 後由 Cloudflare R2 提供載入，地圖採用 MapLibre 與 OpenStreetMap 開源資料。',
    },
    footer: {
      colophon: '慢慢拍照，慢慢記錄。',
      top: '回到頂部 ↑',
    },
  },
} as const;
