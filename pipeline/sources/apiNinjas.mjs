/**
 * Free API Ninjas Motorcycles API adapter (runs when API_NINJAS_KEY is set in env / key.env).
 * Get a free key at: https://api-ninjas.com/api/motorcycles
 */
import fs from 'node:fs';
import path from 'node:path';

function loadApiNinjasKey(cwd = process.cwd()) {
  if (process.env.API_NINJAS_KEY?.trim()) return process.env.API_NINJAS_KEY.trim();
  for (const filename of ['.env', '.env.local', 'key.env']) {
    const filePath = path.join(cwd, filename);
    if (!fs.existsSync(filePath)) continue;
    try {
      const content = fs.readFileSync(filePath, 'utf8');
      for (const rawLine of content.split(/\r?\n/)) {
        const m = rawLine.trim().match(/^API_NINJAS_KEY\s*=\s*(.+)$/);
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

const TARGET_MAKES = ['Royal Enfield', 'Honda', 'Yamaha', 'Kawasaki', 'KTM', 'Suzuki', 'Triumph', 'Ducati', 'BMW', 'Harley-Davidson'];

export async function fetchApiNinjasBikes(cwd = process.cwd()) {
  const apiKey = loadApiNinjasKey(cwd);
  if (!apiKey) {
    console.log('[api-ninjas] Skipped (add API_NINJAS_KEY to key.env / .env to enable)');
    return [];
  }

  const out = [];
  for (const make of TARGET_MAKES) {
    try {
      const url = `https://api.api-ninjas.com/v1/motorcycles?make=${encodeURIComponent(make)}`;
      const res = await fetch(url, {
        headers: { 'X-Api-Key': apiKey },
        signal: AbortSignal.timeout(12000),
      });
      if (!res.ok) {
        console.warn(`[api-ninjas] ${make}: HTTP ${res.status}`);
        continue;
      }
      const list = await res.json();
      for (const b of list.slice(0, 15)) {
        const modelName = `${b.make} ${b.model}`.trim();
        const yearNum = Number(b.year) || 0;
        const isScooter = /scooter/i.test(b.type || '');
        const weightKg = Number(String(b.total_weight || b.dry_weight || '').match(/([\d.]+)/)?.[1] || 0);
        const seatMm = Number(String(b.seat_height || '').match(/([\d.]+)/)?.[1] || 0);
        const topSpeed = Number(String(b.top_speed || '').match(/([\d.]+)/)?.[1] || 0);

        out.push({
          id: `an-${slug(b.make)}-${slug(b.model)}`,
          model: modelName,
          brand: b.make,
          type: isScooter ? 'scooter' : 'bike',
          fuelType: /electric/i.test(b.engine || '') ? 'electric' : 'petrol',
          status: yearNum >= 2025 ? 'new' : yearNum && yearNum < 2021 ? 'discontinued' : 'available',
          launchDate: yearNum ? String(yearNum) : 'Available',
          launchYear: yearNum || null,
          price: isScooter ? 105000 : 280000,
          priceNote: 'Estimated India reference price (verify locally)',
          range: 32,
          rangeUnit: 'km/l',
          engine: b.displacement || b.engine || 'Spec TBD',
          power: b.power || null,
          torque: b.torque || null,
          transmission: b.gearbox || null,
          brakes: b.front_brakes || null,
          fuelTank: b.fuel_capacity || null,
          topSpeed: topSpeed > 0 ? Math.round(topSpeed) : 130,
          weight: weightKg > 40 ? Math.round(weightKg) : 165,
          seatHeight: seatMm > 500 ? Math.round(seatMm) : 790,
          color: isScooter ? '#38BDF8' : '#FF5C35',
          accent: '#FFD60A',
          illustration: isScooter ? 'scooter' : 'sport',
          vibe: 'Global Spec Sheet',
          memeTag: 'API NINJAS',
          memeCaption: `Real spec sheet synced straight from API Ninjas (${yearNum || 'global'}).`,
          comfort: ['comfort'],
          performance: ['performance'],
          style: ['modern'],
          bestFor: ['leisure', 'mixed'],
          pros: [b.power ? `Power: ${b.power}` : 'Detailed factory specs', b.torque ? `Torque: ${b.torque}` : 'Global model coverage'],
          cons: ['Verify India availability & ex-showroom pricing'],
          source: 'API Ninjas Motorcycles API',
          sourceType: 'api_ninjas',
          lastSeen: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
          reason: `Synced from API Ninjas (${modelName}).`,
        });
      }
      console.log(`[api-ninjas] Fetched ${make}`);
    } catch (err) {
      console.warn(`[api-ninjas] ${make} error:`, err.message);
    }
  }
  return out;
}
