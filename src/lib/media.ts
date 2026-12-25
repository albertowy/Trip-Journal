import { SITE } from '../config/site';

/**
 * Resolves a photo path to either:
 * - Cloudflare R2 public URL (when PUBLIC_MEDIA_BASE_URL is configured and src isn't a local sample)
 * - Local /public path (for sample previews or relative assets)
 */
export function resolveMediaUrl(src: string): string {
  if (!src) return '';
  if (/^https?:\/\//i.test(src)) return src;
  if (src.startsWith('/sample-photos/')) return src;

  const clean = src.replace(/^\/+/, '');
  if (SITE.mediaBaseUrl) {
    return `${SITE.mediaBaseUrl}/${clean}`;
  }
  return `/${clean}`;
}

/**
 * Formats EXIF object into a quiet, print-magazine metadata string.
 * Example: "Fujifilm X-T5 · 23mm f/2 · f/4 · 1/250s · ISO 400"
 */
export interface ExifData {
  camera?: string;
  lens?: string;
  focalLength?: string;
  aperture?: string;
  shutter?: string;
  iso?: number | string;
}

export function formatExifLine(exif?: ExifData): string {
  if (!exif) return '';
  const parts: string[] = [];
  if (exif.camera) parts.push(exif.camera);
  if (exif.lens) parts.push(exif.lens);
  if (exif.focalLength && (!exif.lens || !exif.lens.includes(exif.focalLength))) {
    parts.push(exif.focalLength);
  }
  if (exif.aperture) parts.push(exif.aperture);
  if (exif.shutter) parts.push(exif.shutter);
  if (exif.iso !== undefined && exif.iso !== '') parts.push(`ISO ${exif.iso}`);
  return parts.join('  ·  ');
}
