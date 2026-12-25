# Field Notes · 旅途手記

A warm, editorial print-style bilingual (`EN / 繁中`) travel photo journal built with **Astro**, **MDX**, **Tailwind CSS v4**, **MapLibre GL**, and **Cloudflare R2**.

- **Zero database / zero admin panel** — articles live as plain `.mdx` files in `src/content/trips/`.
- **Flexible trip structure** — short trips are a single scrolling article; longer trips group day-by-day chapters under a shared overview page.
- **Bilingual with graceful fallback** — toggle between **EN** and **繁中** anytime. If a trip only has `en.mdx`, the Chinese edition still renders it cleanly with a subtle notice.
- **Editorial layouts** — full-bleed hero, wide/standard/portrait frames, side-by-side diptychs/triptychs, pull quotes, time/location dividers, and quiet EXIF metadata lines.
- **Zero-API-key maps** — zoomable MapLibre GL + OpenStreetMap route maps on `/map` and inside every trip page.
- **Cloudflare R2 ready** — one CLI command resizes exported JPEGs to WebP, extracts EXIF + GPS, uploads to R2, and generates a draft `.mdx` article.

---

## Quick Start

```bash
cd /Volumes/ADATA/trip-journal
npm install
npm run dev
```

Open `http://localhost:4321` to preview the sample journal (EN & 繁中).

---

## Rename Your Site & Edit Bio / Gear

Everything personal lives in one file: **`src/config/site.ts`**

- Change `SITE.name` (`en` and `'zh-hant'`)
- Edit `SITE.tagline`, `SITE.author`, `SITE.links`, and `SITE.gear`

---

## Adding a New Trip (One Command)

Export your selected trip photos from Lightroom as high-quality JPEGs into a folder (for example `./exports/kyoto-winter`), then run:

### Option A: Test locally (before connecting R2)
```bash
npm run upload-trip -- ./exports/kyoto-winter --slug kyoto-winter --title "Kyoto in Winter" --country Japan --region "East Asia" --location "Kyoto, Japan" --dry-run
```

### Option B: Upload directly to Cloudflare R2
```bash
npm run upload-trip -- ./exports/kyoto-winter --slug kyoto-winter --title "Kyoto in Winter" --country Japan --region "East Asia" --location "Kyoto, Japan"
```

The script automatically:
1. Resizes photos to crisp WebP (default max 2000px long edge, quality 84).
2. Extracts camera, lens, focal length, aperture, shutter, ISO, date, and GPS coordinates.
3. Uploads them to Cloudflare R2 (or saves locally in `--dry-run` mode).
4. Creates `src/content/trips/<slug>/en.mdx` with `<Photo />` blocks and map stops pre-filled (`draft: true` until you're ready).

To add a **Traditional Chinese** edition, copy `en.mdx` to `zh-hant.mdx`, change `locale: zh-hant`, and translate the text.

To turn a trip into a **multi-chapter trip**, add subfolders like:
```
src/content/trips/kyoto-winter/
├── en.mdx                  # entryType: overview
├── zh-hant.mdx
├── day-1-gion/
│   ├── en.mdx              # entryType: chapter, chapterSlug: day-1-gion, chapterOrder: 1
│   └── zh-hant.mdx
└── day-2-uji/
    ├── en.mdx              # entryType: chapter, chapterSlug: day-2-uji, chapterOrder: 2
    └── zh-hant.mdx
```

---

## Setting Up Cloudflare R2 (Free Tier: 10 GB, $0 Egress)

1. Sign in to the [Cloudflare Dashboard](https://dash.cloudflare.com) and go to **R2 Object Storage**.
2. Click **Create bucket** (e.g. `trip-journal-photos`).
3. Inside your bucket → **Settings**:
   - Either connect a **Custom Domain** (recommended, e.g. `photos.yourdomain.com`), **or**
   - Enable the free **R2.dev subdomain** for public reading.
4. Go back to **R2 Object Storage** → **Manage R2 API Tokens** → **Create API Token**:
   - Permission: **Object Read & Write**
   - Scope: apply to your `trip-journal-photos` bucket only.
   - Copy your **Account ID**, **Access Key ID**, and **Secret Access Key**.
5. Copy `.env.example` to `.env` and paste your values:
   ```env
   PUBLIC_MEDIA_BASE_URL=https://photos.yourdomain.com
   R2_ACCOUNT_ID=...
   R2_ACCESS_KEY_ID=...
   R2_SECRET_ACCESS_KEY=...
   R2_BUCKET_NAME=trip-journal-photos
   R2_PUBLIC_URL=https://photos.yourdomain.com
   ```
   (Never commit `.env` — it is already in `.gitignore`.)

---

## Deploying to Cloudflare Pages

1. Push this folder to a GitHub repository.
2. In Cloudflare Dashboard → **Workers & Pages** → **Create** → **Pages** → **Connect to Git**.
3. Select your repo and configure:
   - **Build command:** `npm run build`
   - **Output directory:** `dist`
   - **Environment variable:** `PUBLIC_MEDIA_BASE_URL=https://photos.yourdomain.com`
4. Every `git push` automatically rebuilds and publishes your journal.
