/**
 * Canonical normalization, fuzzy matching, deduplication, and replace-newer engine.
 *
 * Rules requested:
 *  - Detect duplicate bikes across all sources (CSV, JSON, Wikidata, NHTSA, API Ninjas, OEM, AI).
 *  - If an updated/newer record arrives for an existing bike, REPLACE the old entry with the new one
 *    (removing the stale duplicate while keeping visual assets/memes/history intact).
 *  - If an incoming duplicate is older or lower-priority, drop the duplicate and keep the newer entry.
 */

export const SOURCE_PRIORITY = {
  curated: 100,    // Our hand-verified RevVibe showcase entries
  oem: 90,         // Official manufacturer spec feeds
  ai_parse: 85,    // User-verified AI brochure/spec parses
  api_ninjas: 75,
  raw_file: 65,    // Local Kaggle / GitHub / HuggingFace new-bike spec CSV & JSON files
  wikidata: 55,
  used_dataset: 50,// Historical / used resale datasets (adds missing old/discontinued models without overwriting new prices)
  nhtsa: 45,
};

const BRAND_ALIASES = {
  're': 'royal-enfield',
  'royal enfield': 'royal-enfield',
  'enfield': 'royal-enfield',
  'hero honda': 'hero',
  'hero motocorp': 'hero',
  'bajaj auto': 'bajaj',
  'tvs motor': 'tvs',
  'tvs motors': 'tvs',
  'honda motorcycle': 'honda',
  'honda motorcycles': 'honda',
  'yamaha motor': 'yamaha',
  'suzuki motorcycle': 'suzuki',
  'harley davidson': 'harley-davidson',
  'harley-davidson': 'harley-davidson',
  'harley': 'harley-davidson',
  'bmw motorrad': 'bmw',
  'ktm ag': 'ktm',
  'triumph motorcycles': 'triumph',
  'piaggio': 'aprilia',
  'classic legends': 'jawa',
  'ather energy': 'ather',
  'ola electric': 'ola',
  'ultraviolette automotive': 'ultraviolette',
  'oben electric': 'oben',
  'revolt motors': 'revolt',
  'simple energy': 'simple',
  'greaves electric': 'ampere',
};

const NOISE_WORDS = /\b(bs6|bs4|bs3|bs2|bs-vi|bs-iv|obd2|obd-2|obd2b|e20|abs|dual[- ]channel|single[- ]channel|disc|drum|std|standard|edition|india|model|motorcycle|motorbike|scooter|scooty|electric|ev|fi|i3s|het|dts-?i|pgfi|4v|2v|cc|20\d{2}|19\d{2})\b/gi;

export function normalizeBrand(rawBrand = '') {
  const clean = String(rawBrand || '')
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  return BRAND_ALIASES[clean] || clean.replace(/\s+/g, '-');
}

export function normalizeModelCore(model = '', brand = '') {
  const normBrand = normalizeBrand(brand).replace(/-/g, ' ');
  let s = String(model || '')
    .toLowerCase()
    .replace(/['’`:]/g, '')
    .replace(/[()[\]{},/]/g, ' ')
    .replace(/\+/g, ' plus ')
    .replace(/-/g, ' ');

  if (normBrand) {
    s = s.replace(new RegExp(`\\b${normBrand}\\b`, 'g'), ' ');
    // Also strip common short alias like "re "
    if (normBrand === 'royal enfield') s = s.replace(/\bre\b/g, ' ');
  }

  s = s.replace(NOISE_WORDS, ' ');
  s = s.replace(/[^a-z0-9\s]/g, ' ').replace(/\s+/g, ' ').trim();
  return s;
}

export function canonicalKey(record) {
  const brandSlug = normalizeBrand(record.brand);
  const core = normalizeModelCore(record.model, record.brand);
  const coreSlug = core.replace(/\s+/g, '-');
  if (brandSlug && coreSlug && !coreSlug.startsWith(brandSlug)) {
    return `${brandSlug}-${coreSlug}`.slice(0, 80);
  }
  return (coreSlug || brandSlug || 'unknown').slice(0, 80);
}

/**
 * Simple fast Dice coefficient on character bigrams (0..1) for fuzzy duplicate matching.
 */
export function similarity(a = '', b = '') {
  if (a === b) return 1;
  if (a.length < 2 || b.length < 2) return 0;
  const bigrams = new Map();
  for (let i = 0; i < a.length - 1; i++) {
    const bg = a.slice(i, i + 2);
    bigrams.set(bg, (bigrams.get(bg) || 0) + 1);
  }
  let matches = 0;
  for (let i = 0; i < b.length - 1; i++) {
    const bg = b.slice(i, i + 2);
    const count = bigrams.get(bg) || 0;
    if (count > 0) {
      bigrams.set(bg, count - 1);
      matches++;
    }
  }
  return (2 * matches) / (a.length + b.length - 2);
}

function parseYear(val) {
  if (typeof val === 'number' && val >= 1900 && val <= 2035) return val;
  const m = String(val || '').match(/\b(19\d{2}|20\d{2})\b/);
  return m ? Number(m[1]) : 0;
}

function priorityOf(record) {
  return SOURCE_PRIORITY[record.sourceType] ?? 50;
}

function isNewerOrBetter(incoming, existing) {
  const inYear = parseYear(incoming.launchYear || incoming.launchDate);
  const exYear = parseYear(existing.launchYear || existing.launchDate);
  const inTime = Date.parse(incoming.updatedAt || incoming.lastSeen || 0) || 0;
  const exTime = Date.parse(existing.updatedAt || existing.lastSeen || 0) || 0;
  const inPrio = priorityOf(incoming);
  const exPrio = priorityOf(existing);

  // Explicit newer model year wins when source priority is comparable or better
  if (inYear > exYear && inPrio >= exPrio - 15) return true;
  if (exYear > inYear && exPrio >= inPrio - 15) return false;

  // Higher source priority wins on same year
  if (inPrio !== exPrio) return inPrio > exPrio;

  // Otherwise newer updatedAt timestamp wins
  return inTime > exTime;
}

/**
 * Replaces the stale entry with the newer/better entry while preserving
 * non-empty fields that the newer source omitted (like local images, memes, pros/cons).
 */
export function mergeReplace(existing, incoming) {
  const incomingWins = isNewerOrBetter(incoming, existing);
  const primary = incomingWins ? incoming : existing;
  const secondary = incomingWins ? existing : incoming;

  const merged = { ...secondary, ...primary };

  // Keep existing stable ID if curated, otherwise prefer primary
  merged.id = existing.sourceType === 'curated' ? existing.id : primary.id || existing.id;

  // Preserve visual assets & fun copy if newer source doesn't provide them
  for (const field of ['image', 'memeTag', 'memeCaption', 'vibe', 'pros', 'cons', 'variants', 'rivals']) {
    const pVal = primary[field];
    const sVal = secondary[field];
    const pEmpty = pVal == null || pVal === '' || (Array.isArray(pVal) && pVal.length === 0);
    const sEmpty = sVal == null || sVal === '' || (Array.isArray(sVal) && sVal.length === 0);
    if (pEmpty && !sEmpty) {
      merged[field] = sVal;
    }
  }

  // Track price history whenever the price actually changes
  const history = Array.isArray(existing.priceHistory) ? [...existing.priceHistory] : [];
  if (existing.price && incoming.price && existing.price !== incoming.price && incomingWins) {
    history.push({
      price: existing.price,
      recordedAt: existing.updatedAt || existing.lastSeen || new Date().toISOString(),
      source: existing.source || existing.sourceType || 'previous',
    });
  }
  if (history.length > 0) {
    merged.priceHistory = history.slice(-10);
  }

  // Always preserve the freshest heartbeat
  const lastSeenA = Date.parse(existing.lastSeen || 0) || 0;
  const lastSeenB = Date.parse(incoming.lastSeen || 0) || 0;
  merged.lastSeen = new Date(Math.max(lastSeenA, lastSeenB, Date.now())).toISOString();
  merged.updatedAt = incomingWins
    ? incoming.updatedAt || new Date().toISOString()
    : existing.updatedAt || new Date().toISOString();

  // Keep sources list clean
  const srcs = new Set([...(existing.sourcesMerged || [existing.sourceType || 'curated']), incoming.sourceType || 'raw_file']);
  merged.sourcesMerged = [...srcs].filter(Boolean);

  return { merged, replaced: incomingWins };
}

/**
 * Deduplicates an array of vehicle records using canonical key + fuzzy similarity (>= 0.90 within same brand).
 */
export function deduplicateCatalog(records, { fuzzyThreshold = 0.9, staleDays = 60 } = {}) {
  const byKey = new Map();
  const brandBuckets = new Map();
  const stats = {
    inputCount: records.length,
    duplicatesRemoved: 0,
    updatedReplaced: 0,
    discontinuedCount: 0,
    fuzzyMatches: [],
  };

  for (const raw of records) {
    if (!raw || !raw.model) continue;
    const key = canonicalKey(raw);
    const brand = normalizeBrand(raw.brand);
    const entry = {
      ...raw,
      canonicalKey: key,
    };

    // 1. Exact canonical key match
    if (byKey.has(key)) {
      const existing = byKey.get(key);
      const { merged, replaced } = mergeReplace(existing, entry);
      byKey.set(key, merged);
      stats.duplicatesRemoved++;
      if (replaced) stats.updatedReplaced++;
      continue;
    }

    // 2. Fuzzy match within the same brand bucket
    const bucket = brandBuckets.get(brand) || [];
    let matchedKey = null;
    for (const candidateKey of bucket) {
      if (similarity(key, candidateKey) >= fuzzyThreshold) {
        matchedKey = candidateKey;
        break;
      }
    }

    if (matchedKey) {
      const existing = byKey.get(matchedKey);
      const { merged, replaced } = mergeReplace(existing, entry);
      byKey.set(matchedKey, merged);
      stats.duplicatesRemoved++;
      if (replaced) stats.updatedReplaced++;
      stats.fuzzyMatches.push(`${entry.model} ↔ ${existing.model}`);
      continue;
    }

    byKey.set(key, entry);
    bucket.push(key);
    brandBuckets.set(brand, bucket);
  }

  // 3. Discontinued lifecycle check (heartbeat)
  const now = Date.now();
  const staleMs = staleDays * 24 * 60 * 60 * 1000;
  const finalRecords = [];

  for (const item of byKey.values()) {
    const endYear = parseYear(item.discontinuedYear);
    const lastSeenMs = Date.parse(item.lastSeen || 0) || now;
    const isStale = item.sourceType === 'oem' && now - lastSeenMs > staleMs;

    if (item.status === 'discontinued' || (endYear > 0 && endYear < new Date().getFullYear()) || isStale) {
      item.status = 'discontinued';
      stats.discontinuedCount++;
    }
    finalRecords.push(item);
  }

  // Sort: curated/new first, then upcoming, then available, then discontinued
  const order = { new: 0, upcoming: 1, available: 2, discontinued: 3 };
  finalRecords.sort((a, b) => {
    const pDiff = (b.sourceType === 'curated' ? 1 : 0) - (a.sourceType === 'curated' ? 1 : 0);
    if (pDiff !== 0) return pDiff;
    const sDiff = (order[a.status] ?? 2) - (order[b.status] ?? 2);
    if (sDiff !== 0) return sDiff;
    return a.model.localeCompare(b.model);
  });

  stats.outputCount = finalRecords.length;
  return { records: finalRecords, stats };
}
