import type { Locale } from '../config/site';
import { DEFAULT_LOCALE, UI } from './ui';

export function getTranslations(locale: Locale) {
  return UI[locale] ?? UI[DEFAULT_LOCALE];
}

export function localePath(locale: Locale, path = '/'): string {
  const normalized = path.startsWith('/') ? path : `/${path}`;
  if (locale === DEFAULT_LOCALE) {
    return normalized;
  }
  return normalized === '/' ? `/${locale}/` : `/${locale}${normalized}`;
}

export function switchLocalePath(currentPathname: string, targetLocale: Locale): string {
  // Strip existing /zh-hant prefix if present
  const stripped = currentPathname.replace(/^\/zh-hant(?=\/|$)/, '') || '/';
  return localePath(targetLocale, stripped);
}

export function formatDate(date: Date, locale: Locale, options?: Intl.DateTimeFormatOptions): string {
  const fmtLocale = locale === 'zh-hant' ? 'zh-Hant-TW' : 'en-US';
  return new Intl.DateTimeFormat(
    fmtLocale,
    options ?? {
      year: 'numeric',
      month: locale === 'zh-hant' ? 'long' : 'short',
      day: 'numeric',
    }
  ).format(date);
}

export function formatMonthYear(date: Date, locale: Locale): string {
  const fmtLocale = locale === 'zh-hant' ? 'zh-Hant-TW' : 'en-US';
  return new Intl.DateTimeFormat(fmtLocale, {
    year: 'numeric',
    month: 'long',
  }).format(date);
}

export function formatTemplate(template: string, vars: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (_, key) => String(vars[key] ?? ''));
}
