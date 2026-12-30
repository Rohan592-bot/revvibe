/**
 * RevVibe Multi-Source Data Pipeline
 *
 * Combines:
 *  1. Existing curated catalog (preserved with highest priority)
 *  2. Open CSV/JSON datasets dropped into `data/raw/` (Kaggle, GitHub, HuggingFace, OEM feeds)
 *  3. Wikidata SPARQL open knowledge graph (free, no key — real models + Wikimedia images + end years)
 *  4. NHTSA vPIC public API (free, unlimited, no key)
 *  5. API Ninjas Motorcycles API (free tier — auto-enabled when API_NINJAS_KEY is set)
 *
 * Deduplicates across all sources:
 *  - Replaces stale entries when a newer/higher-priority record arrives
 *  - Preserves local studio images, memes & price history
 *  - Automatically marks retired/unseen bikes as `status: "discontinued"`
 *
 * Usage:
 *  npm run sync         -> runs all sources (online + local raw files)
 *  npm run sync:local   -> runs only local catalog + data/raw/ files (offline-safe)
 */
import fs from 'node:fs';
import path from 'node:path';
import { deduplicateCatalog } from './dedupe.mjs';
import { loadRawDatasets } from './sources/rawFiles.mjs';
import { fetchWikidataBikes } from './sources/wikidata.mjs';
import { fetchNhtsaBikes } from './sources/nhtsa.mjs';
import { fetchApiNinjasBikes } from './sources/apiNinjas.mjs';
import { fetchRapidApiBikes } from './sources/rapidApi.mjs';

const ROOT = process.cwd();
const PUBLIC_CATALOG = path.join(ROOT, 'public', 'catalog.json');
const SRC_CATALOG = path.join(ROOT, 'src', 'data', 'catalog.json');
const RAW_DIR = path.join(ROOT, 'data', 'raw');
const REPORT_FILE = path.join(ROOT, 'pipeline', 'last-report.json');

const LOCAL_ONLY = process.argv.includes('--local');

function readExisting() {
  if (!fs.existsSync(PUBLIC_CATALOG)) return [];
  const data = JSON.parse(fs.readFileSync(PUBLIC_CATALOG, 'utf8'));
  return data.map((item) => ({
    ...item,
    sourceType: item.sourceType || (String(item.image || '').startsWith('/images/') ? 'curated' : 'raw_file'),
    lastSeen: item.lastSeen || new Date().toISOString(),
    updatedAt: item.updatedAt || new Date().toISOString(),
  }));
}

async function main() {
  console.log('=== RevVibe Multi-Source Sync Pipeline ===');
  const existing = readExisting();
  console.log(`[curated/existing] ${existing.length} records loaded`);

  const sourceCounts = { existing: existing.length };
  const all = [...existing];

  // 1. Open CSV/JSON datasets in data/raw/
  const rawRows = loadRawDatasets(RAW_DIR);
  sourceCounts.rawFiles = rawRows.length;
  all.push(...rawRows);
  console.log(`[data/raw] ${rawRows.length} records`);

  if (!LOCAL_ONLY) {
    // 2. Wikidata SPARQL (free, no key)
    try {
      const wd = await fetchWikidataBikes({ limit: 450 });
      sourceCounts.wikidata = wd.length;
      all.push(...wd);
      console.log(`[wikidata] ${wd.length} records`);
    } catch (err) {
      sourceCounts.wikidata = 0;
      console.warn('[wikidata] skipped:', err.message);
    }

    // 3. NHTSA vPIC (free, unlimited, no key)
    try {
      const nhtsa = await fetchNhtsaBikes({ perMake: 25 });
      sourceCounts.nhtsa = nhtsa.length;
      all.push(...nhtsa);
      console.log(`[nhtsa] ${nhtsa.length} records`);
    } catch (err) {
      sourceCounts.nhtsa = 0;
      console.warn('[nhtsa] skipped:', err.message);
    }

    // 4. API Ninjas (free key via API_NINJAS_KEY)
    try {
      const an = await fetchApiNinjasBikes(ROOT);
      sourceCounts.apiNinjas = an.length;
      all.push(...an);
    } catch (err) {
      sourceCounts.apiNinjas = 0;
      console.warn('[api-ninjas] skipped:', err.message);
    }

    // 5. RapidAPI Motorcycle Specs DB (optional key via RAPIDAPI_KEY)
    try {
      const rapi = await fetchRapidApiBikes(ROOT);
      sourceCounts.rapidApi = rapi.length;
      all.push(...rapi);
    } catch (err) {
      sourceCounts.rapidApi = 0;
      console.warn('[rapidapi] skipped:', err.message);
    }
  } else {
    console.log('[mode] --local (skipping remote APIs)');
  }

  // Deduplicate, replace stale with newer, track discontinued
  const { records, stats } = deduplicateCatalog(all);

  // Save clean output to both public/catalog.json & src/data/catalog.json
  const json = JSON.stringify(records, null, 2) + '\n';
  fs.writeFileSync(PUBLIC_CATALOG, json, 'utf8');
  fs.mkdirSync(path.dirname(SRC_CATALOG), { recursive: true });
  fs.writeFileSync(SRC_CATALOG, json, 'utf8');

  const statusBreakdown = records.reduce((acc, r) => {
    acc[r.status || 'available'] = (acc[r.status || 'available'] || 0) + 1;
    return acc;
  }, {});

  const report = {
    ranAt: new Date().toISOString(),
    mode: LOCAL_ONLY ? 'local' : 'full',
    sources: sourceCounts,
    stats,
    statusBreakdown,
  };
  fs.writeFileSync(REPORT_FILE, JSON.stringify(report, null, 2) + '\n', 'utf8');

  console.log('\n--- Sync Report ---');
  console.log(`Total ingested:      ${stats.inputCount}`);
  console.log(`Duplicates removed:  ${stats.duplicatesRemoved}`);
  console.log(`Replaced w/ newer:   ${stats.updatedReplaced}`);
  console.log(`Discontinued tagged: ${stats.discontinuedCount}`);
  console.log(`Final clean catalog: ${stats.outputCount}`);
  console.log(`Status breakdown:    ${JSON.stringify(statusBreakdown)}`);
  console.log(`Report saved:        pipeline/last-report.json`);
}

main().catch((err) => {
  console.error('[pipeline] fatal error:', err);
  process.exit(1);
});
