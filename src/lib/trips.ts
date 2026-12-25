import { getCollection, type CollectionEntry } from 'astro:content';
import type { Locale } from '../config/site';
import { DEFAULT_LOCALE } from '../i18n/ui';

export type TripEntry = CollectionEntry<'trips'>;

export interface MapStop {
  name: string;
  lat: number;
  lng: number;
  note?: string;
  day?: number;
  tripSlug: string;
  tripTitle: string;
  chapterSlug?: string;
  href: string;
  location: string;
}

export interface ResolvedTrip {
  tripSlug: string;
  entry: TripEntry;
  isFallback: boolean;
  chapters: Array<{
    chapterSlug: string;
    order: number;
    entry: TripEntry;
    isFallback: boolean;
  }>;
  allStops: MapStop[];
  year: number;
}

function pickLocalizedEntry(entries: TripEntry[], locale: Locale): { entry: TripEntry; isFallback: boolean } | null {
  if (entries.length === 0) return null;
  const exact = entries.find((e) => e.data.locale === locale);
  if (exact) return { entry: exact, isFallback: false };
  const fallback = entries.find((e) => e.data.locale === DEFAULT_LOCALE) ?? entries[0];
  return { entry: fallback, isFallback: fallback.data.locale !== locale };
}

function buildEntryHref(locale: Locale, tripSlug: string, chapterSlug?: string): string {
  const prefix = locale === DEFAULT_LOCALE ? '' : `/${locale}`;
  return chapterSlug ? `${prefix}/trips/${tripSlug}/${chapterSlug}/` : `${prefix}/trips/${tripSlug}/`;
}

export async function getAllRawTrips(): Promise<TripEntry[]> {
  const all = await getCollection('trips');
  return all.filter((entry) => (import.meta.env.PROD ? !entry.data.draft : true));
}

/**
 * Returns every trip grouped with its chapters, resolved for the requested locale
 * with graceful fallback to English when a zh-Hant translation hasn't been written yet.
 */
export async function getResolvedTrips(locale: Locale): Promise<ResolvedTrip[]> {
  const raw = await getAllRawTrips();
  const byTrip = new Map<string, TripEntry[]>();

  for (const item of raw) {
    const list = byTrip.get(item.data.tripSlug) ?? [];
    list.push(item);
    byTrip.set(item.data.tripSlug, list);
  }

  const trips: ResolvedTrip[] = [];

  for (const [tripSlug, entries] of byTrip.entries()) {
    const overviews = entries.filter((e) => e.data.entryType === 'overview');
    const pickedOverview = pickLocalizedEntry(overviews, locale);
    if (!pickedOverview) continue;

    // Group chapters by chapterSlug
    const chapterMap = new Map<string, TripEntry[]>();
    for (const e of entries) {
      if (e.data.entryType === 'chapter' && e.data.chapterSlug) {
        const list = chapterMap.get(e.data.chapterSlug) ?? [];
        list.push(e);
        chapterMap.set(e.data.chapterSlug, list);
      }
    }

    const chapters: ResolvedTrip['chapters'] = [];
    for (const [chapterSlug, chEntries] of chapterMap.entries()) {
      const picked = pickLocalizedEntry(chEntries, locale);
      if (picked) {
        chapters.push({
          chapterSlug,
          order: picked.entry.data.chapterOrder ?? 99,
          entry: picked.entry,
          isFallback: picked.isFallback,
        });
      }
    }
    chapters.sort((a, b) => a.order - b.order);

    // Collect route stops: overview stops + chapter stops (ordered)
    const allStops: MapStop[] = [];
    const overviewHref = buildEntryHref(locale, tripSlug);

    for (const stop of pickedOverview.entry.data.stops) {
      allStops.push({
        ...stop,
        tripSlug,
        tripTitle: pickedOverview.entry.data.title,
        href: overviewHref,
        location: pickedOverview.entry.data.location,
      });
    }

    for (const ch of chapters) {
      const chHref = buildEntryHref(locale, tripSlug, ch.chapterSlug);
      for (const stop of ch.entry.data.stops) {
        allStops.push({
          ...stop,
          tripSlug,
          tripTitle: pickedOverview.entry.data.title,
          chapterSlug: ch.chapterSlug,
          href: chHref,
          location: ch.entry.data.location,
        });
      }
    }

    trips.push({
      tripSlug,
      entry: pickedOverview.entry,
      isFallback: pickedOverview.isFallback,
      chapters,
      allStops,
      year: pickedOverview.entry.data.date.getFullYear(),
    });
  }

  trips.sort((a, b) => b.entry.data.date.getTime() - a.entry.data.date.getTime());
  return trips;
}

export async function getFilterOptions(trips: ResolvedTrip[]) {
  const years = Array.from(new Set(trips.map((t) => t.year))).sort((a, b) => b - a);
  const regions = Array.from(new Set(trips.map((t) => t.entry.data.region))).sort();
  const tags = Array.from(new Set(trips.flatMap((t) => t.entry.data.tags))).sort();
  return { years, regions, tags };
}
