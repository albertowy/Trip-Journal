#!/usr/bin/env node
/**
 * One-command trip photo ingestion & Cloudflare R2 uploader.
 *
 * Usage:
 *   npm run upload-trip -- ./exports/2026-kyoto --slug kyoto-winter --title "Kyoto in Winter" --country Japan --region "East Asia"
 *
 * What it does:
 *   1. Reads all JPEG/PNG/HEIC/WebP photos in the input folder.
 *   2. Extracts EXIF metadata (camera, lens, focal length, aperture, shutter, ISO, GPS, capture date).
 *   3. Resizes & converts each photo to crisp web-optimized WebP (max 2000px long edge, quality 84).
 *   4. Uploads WebPs to Cloudflare R2 (unless --dry-run is passed, in which case it writes locally to public/sample-photos/<slug>/).
 *   5. Generates a ready-to-edit bilingual-friendly MDX trip draft at src/content/trips/<slug>/en.mdx
 *      with Photo blocks, subtle EXIF metadata, and GPS stops pre-filled!
 */

import fs from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';
import exifr from 'exifr';
import dotenv from 'dotenv';
import { S3Client, PutObjectCommand } from '@aws-sdk/client-s3';

dotenv.config();

const SUPPORTED_EXT = new Set(['.jpg', '.jpeg', '.png', '.webp', '.tif', '.tiff']);

function parseArgs(argv) {
  const args = { _: [] };
  for (let i = 0; i < argv.length; i++) {
    const token = argv[i];
    if (token.startsWith('--')) {
      const key = token.slice(2);
      const next = argv[i + 1];
      if (!next || next.startsWith('--')) {
        args[key] = true;
      } else {
        args[key] = next;
        i++;
      }
    } else {
      args._.push(token);
    }
  }
  return args;
}

function slugify(str) {
  return String(str)
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

function formatShutter(exposureTime) {
  if (!exposureTime) return undefined;
  if (exposureTime >= 1) return `${Number(exposureTime.toFixed(1))}s`;
  const denom = Math.round(1 / exposureTime);
  return `1/${denom}s`;
}

function roundCoord(val) {
  return Math.round(val * 10000) / 10000;
}

async function main() {
  const args = parseArgs(process.argv.slice(2));
  const inputDir = args._[0];

  if (!inputDir) {
    console.error(
      [
        'Usage:',
        '  npm run upload-trip -- <photo-folder> --slug <trip-slug> [--title "Trip Title"] [--country Japan] [--region "East Asia"] [--location "Kyoto, Japan"] [--dry-run]',
        '',
        'Options:',
        '  --dry-run   Save resized WebPs locally under public/trips/<slug>/ and skip R2 upload',
        '  --max-size  Max long edge in pixels (default: 2000)',
        '  --quality   WebP quality 1-100 (default: 84)',
      ].join('\n')
    );
    process.exit(1);
  }

  const resolvedInput = path.resolve(inputDir);
  const stat = await fs.stat(resolvedInput).catch(() => null);
  if (!stat?.isDirectory()) {
    console.error(`Error: folder not found: ${resolvedInput}`);
    process.exit(1);
  }

  const tripSlug = slugify(args.slug || path.basename(resolvedInput));
  const title = args.title || path.basename(resolvedInput).replace(/[-_]+/g, ' ');
  const country = args.country || 'Country';
  const region = args.region || 'Region';
  const location = args.location || country;
  const maxSize = Number(args['max-size'] || 2000);
  const quality = Number(args.quality || 84);
  const dryRun = Boolean(args['dry-run']);

  const { R2_ACCOUNT_ID, R2_ACCESS_KEY_ID, R2_SECRET_ACCESS_KEY, R2_BUCKET_NAME, R2_PUBLIC_URL } =
    process.env;

  const hasR2 = Boolean(R2_ACCOUNT_ID && R2_ACCESS_KEY_ID && R2_SECRET_ACCESS_KEY && R2_BUCKET_NAME);
  if (!dryRun && !hasR2) {
    console.error(
      'Missing R2 credentials in .env. Copy .env.example to .env and fill in R2_* values, or pass --dry-run to test locally.'
    );
    process.exit(1);
  }

  const s3 = dryRun
    ? null
    : new S3Client({
        region: 'auto',
        endpoint: `https://${R2_ACCOUNT_ID}.r2.cloudflarestorage.com`,
        credentials: {
          accessKeyId: R2_ACCESS_KEY_ID,
          secretAccessKey: R2_SECRET_ACCESS_KEY,
        },
      });

  const dirEntries = await fs.readdir(resolvedInput);
  const files = dirEntries
    .filter((f) => SUPPORTED_EXT.has(path.extname(f).toLowerCase()))
    .sort((a, b) => a.localeCompare(b));

  if (files.length === 0) {
    console.error(`No supported images found in ${resolvedInput}`);
    process.exit(1);
  }

  console.log(`\nProcessing ${files.length} photo(s) for trip "${tripSlug}" (${dryRun ? 'local dry-run' : 'Cloudflare R2'})...\n`);

  const localOutDir = path.resolve('public', 'trips', tripSlug);
  if (dryRun) {
    await fs.mkdir(localOutDir, { recursive: true });
  }

  const processed = [];

  for (let i = 0; i < files.length; i++) {
    const file = files[i];
    const fullPath = path.join(resolvedInput, file);
    const baseName = slugify(path.parse(file).name) || `photo-${i + 1}`;
    const outFile = `${String(i + 1).padStart(2, '0')}-${baseName}.webp`;
    const objectKey = `trips/${tripSlug}/${outFile}`;

    // Parse EXIF & GPS safely
    let meta = {};
    try {
      meta = (await exifr.parse(fullPath, {
        gps: true,
        pick: [
          'Make',
          'Model',
          'LensModel',
          'FocalLength',
          'FNumber',
          'ExposureTime',
          'ISO',
          'DateTimeOriginal',
          'latitude',
          'longitude',
        ],
      })) || {};
    } catch {
      meta = {};
    }

    // Resize & convert to clean WebP (auto-rotates via EXIF Orientation, strips sensitive tags)
    const buffer = await sharp(fullPath)
      .rotate()
      .resize({
        width: maxSize,
        height: maxSize,
        fit: 'inside',
        withoutEnlargement: true,
      })
      .webp({ quality, effort: 4 })
      .toBuffer();

    const imgInfo = await sharp(buffer).metadata();
    const isPortrait = (imgInfo.height || 0) > (imgInfo.width || 0);

    if (dryRun) {
      await fs.writeFile(path.join(localOutDir, outFile), buffer);
      console.log(`  [saved] public/${objectKey} (${Math.round(buffer.length / 1024)} KB)`);
    } else {
      await s3.send(
        new PutObjectCommand({
          Bucket: R2_BUCKET_NAME,
          Key: objectKey,
          Body: buffer,
          ContentType: 'image/webp',
          CacheControl: 'public, max-age=31536000, immutable',
        })
      );
      console.log(`  [uploaded] ${objectKey} (${Math.round(buffer.length / 1024)} KB)`);
    }

    const exif = {};
    if (meta.Model) exif.camera = String(meta.Model).trim();
    if (meta.LensModel) exif.lens = String(meta.LensModel).trim();
    if (meta.FocalLength) exif.focalLength = `${Math.round(meta.FocalLength)}mm`;
    if (meta.FNumber) exif.aperture = `f/${Number(meta.FNumber).toFixed(meta.FNumber % 1 === 0 ? 0 : 1)}`;
    const shutter = formatShutter(meta.ExposureTime);
    if (shutter) exif.shutter = shutter;
    if (meta.ISO) exif.iso = meta.ISO;

    const src = dryRun
      ? `/${objectKey}`
      : R2_PUBLIC_URL
        ? `${R2_PUBLIC_URL.replace(/\/+$/, '')}/${objectKey}`
        : objectKey;

    processed.push({
      file,
      src,
      isPortrait,
      exif,
      date: meta.DateTimeOriginal ? new Date(meta.DateTimeOriginal) : null,
      lat: typeof meta.latitude === 'number' ? roundCoord(meta.latitude) : null,
      lng: typeof meta.longitude === 'number' ? roundCoord(meta.longitude) : null,
    });
  }

  // Pick trip date from earliest EXIF timestamp or today
  const earliestDate =
    processed
      .map((p) => p.date)
      .filter((d) => d && !Number.isNaN(d.getTime()))
      .sort((a, b) => a.getTime() - b.getTime())[0] || new Date();
  const dateStr = earliestDate.toISOString().slice(0, 10);

  // Build deduplicated rough stops from photo GPS metadata
  const stops = [];
  for (const item of processed) {
    if (item.lat === null || item.lng === null) continue;
    const tooClose = stops.some(
      (s) => Math.abs(s.lat - item.lat) < 0.002 && Math.abs(s.lng - item.lng) < 0.002
    );
    if (!tooClose) {
      stops.push({
        name: `Stop ${stops.length + 1}`,
        lat: item.lat,
        lng: item.lng,
        note: 'Edit stop name & note in frontmatter.',
      });
    }
  }

  const stopsYaml =
    stops.length > 0
      ? stops
          .map(
            (s) =>
              `  - name: ${s.name}\n    lat: ${s.lat}\n    lng: ${s.lng}\n    note: "${s.note}"`
          )
          .join('\n')
      : '  []';

  const photoBlocks = processed
    .map((p, idx) => {
      const exifEntries = Object.entries(p.exif);
      const exifProp =
        exifEntries.length > 0
          ? `\n  exif={{\n${exifEntries.map(([k, v]) => `    ${k}: ${typeof v === 'number' ? v : `'${String(v).replace(/'/g, "\\'")}'`},`).join('\n')}\n  }}`
          : '';
      return `<Photo
  src="${p.src}"
  alt="Describe photo ${idx + 1}"
  caption=""
  size="${p.isPortrait ? 'standard' : 'wide'}"${exifProp}
/>`;
    })
    .join('\n\nWrite a short reflection here.\n\n');

  const mdxContent = `---
tripSlug: ${tripSlug}
entryType: overview
locale: en
title: "${title}"
subtitle: ""
excerpt: "Write a one-sentence summary of this trip."
date: ${dateStr}
country: ${country}
region: ${region}
location: ${location}
tags:
  - travel
coverImage: ${processed[0].src}
coverAlt: "${title} cover photograph"
coverCaption: ""
photoCount: ${processed.length}
stops:
${stopsYaml}
draft: true
---

Write your opening paragraph here.

${photoBlocks}
`;

  const draftDir = path.resolve('src', 'content', 'trips', tripSlug);
  await fs.mkdir(draftDir, { recursive: true });
  const draftPath = path.join(draftDir, 'en.mdx');

  const exists = await fs.access(draftPath).then(() => true).catch(() => false);
  if (exists) {
    const fallbackPath = path.join(draftDir, 'en.generated.mdx');
    await fs.writeFile(fallbackPath, mdxContent, 'utf8');
    console.log(`\nExisting en.mdx preserved. Generated draft written to:\n  ${fallbackPath}`);
  } else {
    await fs.writeFile(draftPath, mdxContent, 'utf8');
    console.log(`\nDraft article created at:\n  ${draftPath}`);
  }

  console.log('\nNext steps:');
  console.log('  1. Open the generated .mdx file, write your journal text, and fill in captions & stop names.');
  console.log('  2. Optionally copy it to zh-hant.mdx for the Traditional Chinese edition.');
  console.log('  3. Change `draft: true` to `draft: false` when ready to publish.\n');
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
