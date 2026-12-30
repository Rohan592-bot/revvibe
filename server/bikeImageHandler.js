import fs from 'node:fs';
import path from 'node:path';

/**
 * Automated, cached legal image resolver for RevVibe.
 *
 * Resolution order:
 *  1. Persistent cache (`pipeline/image-cache.json`)
 *  2. Wikipedia `pageimages` API (free, no key, high precision Creative Commons thumbnails)
 *  3. Wikimedia Commons file search API (free, no key, great for rarer/newer models)
 *  4. Optional Serper.dev Google Image Search (auto-enabled if `SERPER_API_KEY` is in env / key.env)
 *  5. Optional Brave Image Search (auto-enabled if `BRAVE_SEARCH_API_KEY` is in env / key.env)
 */

const CACHE_FILE = path.join(process.cwd(), 'pipeline', 'image-cache.json');
const UA = 'RevVibeAutoImageBot/1.0 (https://github.com/Rohan592-bot/revvibe)';

// Skip obvious junk/non-bike images (logos, icons, maps, charts, svg, flags)
const BAD_TITLE_RE = /\b(logo|icon|flag|map|badge|emblem|diagram|chart|signature|wordmark|coat of arms|silhouette|stamp|mount |river |lake |city |building|factory|dealership|showroom sign|poster|screenshot|plaque|engraving|drawing|cartoon)\b/i;
const BAD_URL_RE = /\.(svg|gif|pdf|tif|tiff)(\?|$)/i;

// Cache misses for 7 days so newly launched models get re-checked automatically!
const MISS_TTL_MS = 7 * 24 * 60 * 60 * 1000;

function loadEnvKey(name, cwd = process.cwd()) {
  if (process.env[name]?.trim()) return process.env[name].trim();
  for (const filename of ['.env', '.env.local', 'key.env']) {
    const filePath = path.join(cwd, filename);
    if (!fs.existsSync(filePath)) continue;
    try {
      const content = fs.readFileSync(filePath, 'utf8');
      for (const rawLine of content.split(/\r?\n/)) {
        const m = rawLine.trim().match(new RegExp(`^${name}\\s*=\\s*(.+)$`));
        if (m) return m[1].trim().replace(/^['"]|['"]$/g, '');
      }
    } catch {
      // ignore
    }
  }
  return '';
}

function normalizeCacheKey(model = '') {
  return String(model)
    .toLowerCase()
    .replace(/\b(bs6|bs4|abs|std|standard|special|edition|india|20\d{2}|19\d{2})\b/g, ' ')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}

function cleanQuery(model = '') {
  return String(model)
    .replace(/\b(bs6|bs4|obd2|std|standard|dual channel|single channel|disc|drum|20\d{2})\b/gi, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function loadImageCache() {
  try {
    if (fs.existsSync(CACHE_FILE)) {
      return JSON.parse(fs.readFileSync(CACHE_FILE, 'utf8'));
    }
  } catch {
    // ignore corrupt cache
  }
  return {};
}

export function saveImageCache(cache) {
  try {
    fs.mkdirSync(path.dirname(CACHE_FILE), { recursive: true });
    fs.writeFileSync(CACHE_FILE, JSON.stringify(cache, null, 2) + '\n', 'utf8');
  } catch {
    // Read-only filesystem in serverless deployments is fine
  }
}

function isGoodImage(url = '', title = '') {
  if (!url || BAD_URL_RE.test(url)) return false;
  if (title && BAD_TITLE_RE.test(title)) return false;
  return /^https?:\/\//i.test(url);
}

async function fetchWikipediaThumbnail(query) {
  const candidates = [
    query,
    query.replace(/\b(special|deluxe|classic|plus|pro|xtec|fi|v[234])\b/gi, '').replace(/\s+/g, ' ').trim(),
  ].filter((v, i, a) => v && a.indexOf(v) === i);

  for (const q of candidates) {
    try {
      const searchUrl = `https://en.wikipedia.org/w/api.php?action=query&generator=search&gsrsearch=${encodeURIComponent(q + ' motorcycle OR scooter')}&gsrlimit=3&prop=pageimages|extracts&exintro=1&exchars=120&piprop=thumbnail&pithumbsize=720&format=json`;
      const res = await fetch(searchUrl, {
        headers: { 'User-Agent': UA },
        signal: AbortSignal.timeout(9000),
      });
      if (!res.ok) continue;
      const json = await res.json();
      const pages = Object.values(json?.query?.pages || {}).sort((a, b) => (a.index || 99) - (b.index || 99));

      // Require key model tokens to appear in title so we don't return a wrong bike
      const qTokens = q
        .toLowerCase()
        .split(/\s+/)
        .filter((t) => t.length >= 2 && !['the', 'and', 'for'].includes(t));

      for (const p of pages) {
        const thumb = p?.thumbnail?.source;
        const title = String(p?.title || '');
        const extract = String(p?.extract || '').toLowerCase();
        if (!isGoodImage(thumb, title)) continue;
        if (!/(motorcycle|scooter|motorbike|moped|cruiser|superbike|two-wheeler|enduro|bike)/.test(extract + ' ' + title.toLowerCase())) {
          continue;
        }
        const tLower = title.toLowerCase();
        // Exclude trikes/sidecars unless explicitly queried
        if (!/trike|tri glide|sidecar/i.test(q) && /trike|tri glide|sidecar/i.test(tLower)) continue;
        // Require brand + main model tokens to match tightly
        const hits = qTokens.filter((t) => tLower.includes(t)).length;
        const needed = qTokens.length >= 3 ? qTokens.length - 1 : qTokens.length;
        if (hits >= Math.max(2, needed)) {
          return { url: thumb, source: `Wikipedia (${title})` };
        }
      }
    } catch {
      // swallow and fall through
    }
  }
  return null;
}

async function fetchWikimediaCommonsImage(query) {
  try {
    const url = `https://commons.wikimedia.org/w/api.php?action=query&generator=search&gsrnamespace=6&gsrlimit=6&gsrsearch=${encodeURIComponent(query)}&prop=imageinfo&iiprop=url|mime|size&iiurlwidth=720&format=json`;
    const res = await fetch(url, {
      headers: { 'User-Agent': UA },
      signal: AbortSignal.timeout(9000),
    });
    if (!res.ok) return null;
    const json = await res.json();
    const pages = Object.values(json?.query?.pages || {}).sort((a, b) => (a.index || 99) - (b.index || 99));

    const qTokens = query
      .toLowerCase()
      .split(/\s+/)
      .filter((t) => t.length >= 2);

    for (const p of pages) {
      const info = p?.imageinfo?.[0];
      const title = String(p?.title || '');
      if (!info || !/^image\/(jpeg|png|webp)$/i.test(info.mime || '')) continue;
      if ((info.width || 0) < 400) continue;
      const imgUrl = info.thumburl || info.url;
      if (!isGoodImage(imgUrl, title)) continue;
      const tLower = title.toLowerCase();
      if (!/trike|tri glide|sidecar/i.test(query) && /trike|tri glide|sidecar/i.test(tLower)) continue;
      const hits = qTokens.filter((t) => tLower.includes(t)).length;
      const needed = qTokens.length >= 3 ? qTokens.length - 1 : qTokens.length;
      if (hits >= Math.max(2, needed)) {
        return { url: imgUrl, source: `Wikimedia Commons` };
      }
    }
  } catch {
    // ignore
  }
  return null;
}

async function fetchSerperImage(query, cwd) {
  const key = loadEnvKey('SERPER_API_KEY', cwd);
  if (!key) return null;
  try {
    const res = await fetch('https://google.serper.dev/images', {
      method: 'POST',
      headers: { 'X-API-KEY': key, 'Content-Type': 'application/json' },
      body: JSON.stringify({ q: `${query} India side view`, num: 5 }),
      signal: AbortSignal.timeout(9000),
    });
    if (!res.ok) return null;
    const json = await res.json();
    for (const img of json?.images || []) {
      if (isGoodImage(img?.imageUrl, img?.title) && !/watermark|shutterstock|getty|alamy/i.test(img.imageUrl)) {
        return { url: img.imageUrl, source: 'Google Images (Serper)' };
      }
    }
  } catch {
    // ignore
  }
  return null;
}

async function fetchBraveImage(query, cwd) {
  const key = loadEnvKey('BRAVE_SEARCH_API_KEY', cwd);
  if (!key) return null;
  try {
    const res = await fetch(`https://api.search.brave.com/res/v1/images/search?q=${encodeURIComponent(query + ' motorcycle india')}&count=5`, {
      headers: { 'X-Subscription-Token': key, Accept: 'application/json' },
      signal: AbortSignal.timeout(9000),
    });
    if (!res.ok) return null;
    const json = await res.json();
    for (const img of json?.results || []) {
      const u = img?.properties?.url || img?.thumbnail?.src;
      if (isGoodImage(u, img?.title)) {
        return { url: u, source: 'Brave Image Search' };
      }
    }
  } catch {
    // ignore
  }
  return null;
}

export async function resolveBikeImage({ model, brand = '', id = '' }, { cache = null, persist = true, cwd = process.cwd() } = {}) {
  const clean = cleanQuery(model || `${brand} motorcycle`);
  const cacheKey = normalizeCacheKey(clean || id);
  if (!cacheKey) return { url: null, source: null, cached: false };

  const store = cache || loadImageCache();
  const existing = store[cacheKey];
  if (existing) {
    if (existing.url) {
      return { url: existing.url, source: existing.source, cached: true };
    }
    // Re-check misses after TTL (so newly launched bikes automatically pick up photos later!)
    if (existing.checkedAt && Date.now() - existing.checkedAt < MISS_TTL_MS) {
      return { url: null, source: null, cached: true };
    }
  }

  let found = await fetchSerperImage(clean, cwd);
  if (!found) found = await fetchBraveImage(clean, cwd);
  if (!found) found = await fetchWikipediaThumbnail(clean);
  if (!found) found = await fetchWikimediaCommonsImage(clean);

  store[cacheKey] = found
    ? { url: found.url, source: found.source, checkedAt: Date.now() }
    : { url: null, source: null, checkedAt: Date.now() };

  if (persist) saveImageCache(store);
  return { url: found?.url || null, source: found?.source || null, cached: false };
}

export async function handleBikeImageRequest(params = {}, cwd = process.cwd()) {
  const model = String(params.model || '').trim();
  const brand = String(params.brand || '').trim();
  const id = String(params.id || '').trim();
  if (!model) {
    return { status: 400, body: { error: 'Missing model query param' } };
  }
  const result = await resolveBikeImage({ model, brand, id }, { persist: true, cwd });
  return {
    status: 200,
    body: {
      id,
      model,
      imageUrl: result.url,
      source: result.source,
      cached: result.cached,
    },
  };
}
