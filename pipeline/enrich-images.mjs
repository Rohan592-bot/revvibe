/**
 * Automated Batch Image Enricher for RevVibe.
 * Resolves free, legal Creative Commons photos via Wikipedia + Wikimedia Commons
 * (and optional Serper/Brave Image Search if keys are configured in key.env / .env),
 * caches hits & misses in `pipeline/image-cache.json`, and updates both catalog JSON files.
 *
 * Usage:
 *   npm run enrich-images               -> processes up to 120 missing models (polite rate limit)
 *   npm run enrich-images -- --limit 300 -> processes up to 300 missing models
 */
import fs from 'node:fs';
import path from 'node:path';
import { loadImageCache, saveImageCache, resolveBikeImage } from '../server/bikeImageHandler.js';

const ROOT = process.cwd();
const PUB_CATALOG = path.join(ROOT, 'public', 'catalog.json');
const SRC_CATALOG = path.join(ROOT, 'src', 'data', 'catalog.json');

const limitIdx = process.argv.indexOf('--limit');
const LIMIT = limitIdx !== -1 ? Math.max(1, Number(process.argv[limitIdx + 1]) || 120) : 120;
const DELAY_MS = 350;

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function main() {
  const catalog = JSON.parse(fs.readFileSync(PUB_CATALOG, 'utf8'));
  const cache = loadImageCache();

  // Prioritize flagship/expensive/new/popular models first
  const missing = catalog
    .filter((v) => !v.image)
    .sort((a, b) => (b.price || 0) - (a.price || 0))
    .slice(0, LIMIT);

  console.log(`=== RevVibe Automated Image Enricher ===`);
  console.log(`Catalog total: ${catalog.length} | Missing before: ${catalog.filter((v) => !v.image).length} | Batch: ${missing.length}`);

  let added = 0;
  let misses = 0;
  let cacheHits = 0;

  for (let i = 0; i < missing.length; i++) {
    const ride = missing[i];
    const res = await resolveBikeImage(
      { model: ride.model, brand: ride.brand, id: ride.id },
      { cache, persist: false, cwd: ROOT }
    );
    if (res.cached) cacheHits++;
    if (res.url) {
      ride.image = res.url;
      ride.imageSource = res.source;
      added++;
      if (added <= 15 || added % 15 === 0) {
        console.log(`[+${added}] ${ride.model} -> ${res.source}`);
      }
    } else {
      misses++;
    }
    if (!res.cached) await sleep(DELAY_MS);
    if ((i + 1) % 25 === 0) saveImageCache(cache);
  }

  saveImageCache(cache);

  const json = JSON.stringify(catalog, null, 2) + '\n';
  fs.writeFileSync(PUB_CATALOG, json, 'utf8');
  fs.writeFileSync(SRC_CATALOG, json, 'utf8');

  const withImg = catalog.filter((v) => v.image).length;
  console.log('\n--- Image Enrichment Report ---');
  console.log(`New photos found: ${added}`);
  console.log(`Cache hits:       ${cacheHits}`);
  console.log(`Not found yet:    ${misses}`);
  console.log(`Total w/ images:  ${withImg} / ${catalog.length}`);
}

main().catch((err) => {
  console.error('[enrich-images] failed:', err);
  process.exit(1);
});
