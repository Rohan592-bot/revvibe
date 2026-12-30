/**
 * Free RapidAPI Motorcycle Specs Database adapter (auto-enabled when RAPIDAPI_KEY is set).
 * Optional provider: https://rapidapi.com/ (set RAPIDAPI_KEY and optionally RAPIDAPI_HOST in key.env / .env).
 */
import fs from 'node:fs';
import path from 'node:path';

function loadEnv(name, cwd = process.cwd()) {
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

function slug(s = '') {
  return String(s).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 60);
}

const TARGET_MAKES = ['Royal Enfield', 'Honda', 'Yamaha', 'KTM', 'Kawasaki', 'Bajaj', 'TVS', 'Hero', 'Suzuki', 'Triumph'];

export async function fetchRapidApiBikes(cwd = process.cwd()) {
  const apiKey = loadEnv('RAPIDAPI_KEY', cwd);
  const host = loadEnv('RAPIDAPI_HOST', cwd) || 'motorcycle-specs-database.p.rapidapi.com';
  if (!apiKey) {
    console.log('[rapidapi] Skipped (add RAPIDAPI_KEY to key.env / .env to enable)');
    return [];
  }

  const out = [];
  for (const make of TARGET_MAKES) {
    try {
      const url = `https://${host}/make/${encodeURIComponent(make.toLowerCase())}/models`;
      const res = await fetch(url, {
        headers: { 'X-RapidAPI-Key': apiKey, 'X-RapidAPI-Host': host },
        signal: AbortSignal.timeout(12000),
      });
      if (!res.ok) {
        console.warn(`[rapidapi] ${make}: HTTP ${res.status}`);
        continue;
      }
      const list = await res.json();
      const rows = Array.isArray(list) ? list : list?.data || [];
      for (const item of rows.slice(0, 20)) {
        const model = String(item.name || item.model || '').trim();
        if (!model) continue;
        const isScooter = /scooter|activa|jupiter|access|burgman|vespa/i.test(model);
        out.push({
          id: `rapi-${slug(make)}-${slug(model)}`,
          model: model.toLowerCase().startsWith(make.toLowerCase()) ? model : `${make} ${model}`,
          brand: make,
          type: isScooter ? 'scooter' : 'bike',
          fuelType: /electric|ev\b/i.test(model) ? 'electric' : 'petrol',
          status: 'available',
          launchDate: 'Available',
          price: isScooter ? 100000 : 220000,
          priceNote: 'Estimated India reference price',
          range: 35,
          rangeUnit: 'km/l',
          engine: item.engine || 'Spec TBD',
          topSpeed: 125,
          weight: 155,
          seatHeight: 790,
          color: isScooter ? '#38BDF8' : '#FF5C35',
          accent: '#FFD60A',
          illustration: isScooter ? 'scooter' : 'sport',
          vibe: 'RapidAPI Spec',
          memeTag: 'API SYNCED',
          memeCaption: `Synced from RapidAPI Motorcycle Specs Database.`,
          comfort: ['comfort'],
          performance: ['performance'],
          style: ['modern'],
          bestFor: ['leisure', 'mixed'],
          pros: ['Structured global database entry'],
          cons: ['Verify live India pricing before booking'],
          source: 'RapidAPI Motorcycle Specs DB',
          sourceType: 'api_ninjas',
          lastSeen: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
          reason: `Fetched from RapidAPI (${make} ${model}).`,
        });
      }
      console.log(`[rapidapi] Fetched ${rows.length} for ${make}`);
    } catch (err) {
      console.warn(`[rapidapi] ${make} error:`, err.message);
    }
  }
  return out;
}
