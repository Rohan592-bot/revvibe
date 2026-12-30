/**
 * Open Dataset Importer (Kaggle, GitHub, Hugging Face CSV / JSON files).
 * Drop any `.csv` or `.json` file into `data/raw/` and run `npm run sync`.
 * Auto-maps rich Indian bike CSV columns (price, displacement, power, torque,
 * mileage, top speed, brakes, cooling, ground clearance, fuel tank, seat height, year).
 */
import fs from 'node:fs';
import path from 'node:path';

function parseCsvLine(line) {
  const out = [];
  let cur = '';
  let inQuotes = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (ch === '"') {
      if (inQuotes && line[i + 1] === '"') {
        cur += '"';
        i++;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (ch === ',' && !inQuotes) {
      out.push(cur.trim());
      cur = '';
    } else {
      cur += ch;
    }
  }
  out.push(cur.trim());
  return out;
}

function parseCsv(text) {
  const lines = text.split(/\r?\n/).filter((l) => l.trim());
  if (lines.length < 2) return [];
  const headers = parseCsvLine(lines[0]).map((h) => h.toLowerCase().trim());
  return lines.slice(1).map((line) => {
    const vals = parseCsvLine(line);
    const obj = {};
    headers.forEach((h, i) => {
      obj[h] = vals[i] ?? '';
    });
    return obj;
  });
}

function pick(obj, keys, fallback = '') {
  for (const k of keys) {
    const found = Object.keys(obj).find((ok) => ok.toLowerCase().trim() === k.toLowerCase().trim());
    if (found && obj[found] !== '' && obj[found] != null && !/^(nan|null|n\/a|-)$/i.test(String(obj[found]).trim())) {
      return obj[found];
    }
  }
  return fallback;
}

function toNum(v, fallback = 0) {
  const cleaned = String(v || '')
    .replace(/,/g, '')
    .replace(/inr|rs\.?|₹/gi, '')
    .trim();
  const m = cleaned.match(/(\d+(?:\.\d+)?)/);
  if (!m) return fallback;
  const n = Number(m[1]);
  return Number.isFinite(n) && n > 0 ? Math.round(n) : fallback;
}

function slug(s = '') {
  return String(s).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 60);
}

const PALETTE = {
  sport: { color: '#FF5C35', accent: '#FFD60A' },
  commuter: { color: '#FFD60A', accent: '#FF5C35' },
  cruiser: { color: '#9B5DE5', accent: '#FFD60A' },
  adventure: { color: '#2DD4BF', accent: '#FF5C35' },
  scooter: { color: '#38BDF8', accent: '#FFD60A' },
  'ev-scooter': { color: '#C6FF3D', accent: '#9B5DE5' },
};

export function normalizeRawRow(row, filename = 'dataset') {
  const isUsedFile = /used/i.test(filename);
  const rawModel = String(pick(row, ['model', 'bike_name', 'name', 'vehicle_name', 'title'])).trim();
  if (!rawModel) return null;

  let brand = String(pick(row, ['brand', 'make', 'manufacturer', 'company'])).trim();
  if (!brand) {
    brand = rawModel.split(/\s+/)[0] || 'Unknown';
  }
  // Clean display model name (avoid "Aprilia Aprilia RS 660", keep "Aprilia RS 660")
  const model = rawModel.toLowerCase().startsWith(brand.toLowerCase())
    ? rawModel
    : `${brand} ${rawModel}`;

  const rawType = String(pick(row, ['type', 'category', 'body type', 'body_type', 'vehicle_type', 'looks'])).toLowerCase();
  const lower = model.toLowerCase();
  const isScooter =
    /scooter|scooty|moped|maxi/.test(rawType) ||
    /\b(activa|jupiter|access|ntorq|rizta|iqube|chetak|burgman|fascino|rayzr|dio|pleasure|destini|xoom|aerox|vespa|s1|450x|450s|grazia|aviator|wego|pept|sr 125|sr 160|sxr|avenis|maestro)\b/.test(lower);
  const rawFuel = String(pick(row, ['fuel', 'fueltype', 'fuel_type', 'powertrain', 'engine type'])).toLowerCase();
  const isEV =
    /electric|ev|battery/.test(rawFuel) ||
    /\b(electric|ev|activa e:|iqube|ather|ola s1|chetak|vida|revolt|oben|ultraviolette|simple one|river indie|f77|tesseract|shockwave|orbiter|komaki|okinawa)\b/.test(lower);

  let illustration = isScooter ? (isEV ? 'ev-scooter' : 'scooter') : 'commuter';
  if (!isScooter) {
    if (/cruiser|retro|chopper|bobber|touring|bagger|gold ?wing|glide|road ?king|fat ?boy|heritage|softail|classic|bullet|meteor|hunter|harley|x440|thunderbird|avenger|jawa|yezdi|bonneville|speed 400|super meteor|diavel|sportster|chief|chieftain|roadmaster|scout|ronin|cb350|imperiale|rocket 3|iron 883|forty-eight/.test(`${lower} ${rawType}`)) {
      illustration = 'cruiser';
    } else if (/adv|adventure|off-road|dual|trail|himalayan|xpulse|v-strom|tiger|gs\b|scrambler|versys|enduro|shockwave|multistrada|transalp|africa twin|desert|klx|tuareg/.test(`${lower} ${rawType}`)) {
      illustration = 'adventure';
    } else if (/sport|superbike|naked|street|ninja|panigale|rc |r15|rr |gsx|cbr|r3|rs |yzf|duke|mt-|pulsar|apache|raider|fzs|fz-|hayabusa|s1000|z900|z650|tuono|streetfighter|monster/.test(`${lower} ${rawType}`)) {
      illustration = 'sport';
    }
  }

  const yearRaw = pick(row, ['launchyear', 'launch_year', 'year', 'model_year', 'launchdate', 'launch_date']);
  const yearNum = Number(String(yearRaw).match(/\b(19\d{2}|20\d{2})\b/)?.[1] || 0);
  const discYear = Number(String(pick(row, ['discontinuedyear', 'discontinued_year', 'end_year'])).match(/\b(19\d{2}|20\d{2})\b/)?.[1] || 0);
  const rawStatus = String(pick(row, ['status'])).toLowerCase();
  const nowYear = new Date().getFullYear();

  let status = 'available';
  if (rawStatus === 'discontinued' || (discYear > 0 && discYear < nowYear)) {
    status = 'discontinued';
  } else if (rawStatus === 'upcoming' || yearNum > nowYear) {
    status = 'upcoming';
  } else if (rawStatus === 'new' || yearNum >= 2025) {
    status = 'new';
  }

  const palette = PALETTE[illustration];
  const rawPrice = pick(row, ['price (in inr)', 'price', 'ex_showroom_price', 'exshowroom', 'ex_showroom', 'avg_price', 'selling_price']);
  const price = toNum(rawPrice, isScooter ? 95000 : 180000);

  const ccNum = toNum(
    pick(row, isUsedFile ? ['displacement', 'number of cc', 'engine_capacity', 'cc', 'power'] : ['displacement', 'number of cc', 'engine_capacity', 'cc']),
    0
  );
  const cooling = String(pick(row, ['cooling system', 'cooling'])).trim();
  const engineType = String(pick(row, ['engine type', 'engine'])).trim();
  let engine = isEV ? 'Electric Motor' : 'Petrol Engine';
  if (ccNum > 0) {
    engine = `${ccNum}cc${engineType ? ` ${engineType}` : cooling ? ` ${cooling}` : ''}`;
  } else if (engineType) {
    engine = engineType;
  }

  const rawPower = isUsedFile ? '' : String(pick(row, ['max power', 'horsepower', 'power', 'bhp', 'hp'])).trim();
  const power = rawPower ? (/bhp|ps|hp|kw/i.test(rawPower) ? rawPower : `${rawPower} bhp`) : null;

  const rawTorque = String(pick(row, ['max torque', 'torque'])).trim();
  const torque = rawTorque ? (/nm/i.test(rawTorque) ? rawTorque : `${rawTorque} Nm`) : null;

  const rawTransmission = String(pick(row, ['transmission', 'transmission type', 'gearbox'])).trim() || null;
  const rawBrakes = String(pick(row, ['braking system', 'brakes', 'front brake type'])).trim() || null;
  const rawTank = String(pick(row, ['fuel tank capacity', 'fuel_capacity'])).trim();
  const fuelTank = rawTank ? (/l/i.test(rawTank) ? rawTank : `${rawTank} L`) : null;
  const rawGC = String(pick(row, ['ground clearance', 'ground_clearance'])).trim();
  const groundClearance = rawGC ? (/mm/i.test(rawGC) ? rawGC : `${rawGC} mm`) : null;

  const mileageOwner = toNum(pick(row, ['mileage - owner reported', 'owner_mileage']), 0);
  const mileageArai = toNum(pick(row, ['mileage - arai', 'range', 'mileage', 'fuel_economy', 'kmpl', 'claimed_range']), 0);
  const range = mileageOwner || mileageArai || (isEV ? 120 : ccNum >= 500 ? 22 : ccNum >= 250 ? 32 : ccNum >= 150 ? 45 : 58);

  const topSpeed = toNum(pick(row, ['top speed', 'topspeed', 'top_speed', 'max_speed']), isScooter ? 85 : ccNum >= 500 ? 210 : ccNum >= 250 ? 145 : ccNum >= 150 ? 118 : 95);
  const weight = toNum(pick(row, ['kerb weight', 'weight', 'kerb_weight', 'curb_weight', 'dry_weight']), isScooter ? 112 : ccNum >= 500 ? 200 : 148);
  const seatHeight = toNum(pick(row, ['seat height', 'seatheight', 'seat_height']), 790);
  const image = String(pick(row, ['image', 'image_url', 'photo', 'thumbnail'], '')).trim() || null;

  // Infer smarter tags
  const comfort = ['comfort'];
  if (isScooter) comfort.push('storage');
  if (range >= 55 || isEV) comfort.push('eco');
  if (price <= 115000) comfort.push('low-cost');

  const performance = [];
  if (topSpeed >= 120 || ccNum >= 190) performance.push('performance');
  if (price <= 115000 && ccNum <= 150) performance.push('low-cost');

  const style = [];
  if (illustration === 'sport') style.push('sporty', 'modern');
  else if (illustration === 'cruiser') style.push('classic', 'premium');
  else if (illustration === 'adventure') style.push('aggressive', 'modern');
  else style.push('practical');

  return {
    id: `${slug(brand)}-${slug(rawModel)}`.slice(0, 64),
    model,
    brand,
    type: isScooter ? 'scooter' : 'bike',
    fuelType: isEV ? 'electric' : 'petrol',
    status,
    launchDate: yearNum ? String(yearNum) : (String(yearRaw) || 'Available'),
    launchYear: yearNum || null,
    discontinuedYear: discYear || null,
    price,
    range,
    rangeUnit: isEV ? 'km/chg' : 'km/l',
    engine,
    power,
    torque,
    transmission: rawTransmission,
    brakes: rawBrakes,
    fuelTank,
    groundClearance,
    topSpeed,
    weight,
    seatHeight,
    image,
    color: palette.color,
    accent: palette.accent,
    illustration,
    vibe:
      status === 'discontinued'
        ? 'Retired Legend'
        : isEV
        ? 'Silent EV'
        : ccNum >= 600
        ? 'Superbike Rocket'
        : illustration === 'cruiser'
        ? 'Thump & Chill'
        : illustration === 'adventure'
        ? 'Trail Blazer'
        : isScooter
        ? 'City Zipper'
        : 'Daily Street',
    memeTag:
      status === 'discontinued'
        ? 'HALL OF FAME'
        : ccNum >= 600
        ? 'SPEED DEMON'
        : range >= 60
        ? 'MILEAGE FLEX'
        : isEV
        ? 'ELECTRIC VIBES'
        : 'REAL SPECS',
    memeCaption:
      status === 'discontinued'
        ? `Discontinued${discYear ? ` in ${discYear}` : ''}—but legends never leave the group chat.`
        : ccNum >= 600
        ? `${ccNum}cc of pure adrenaline. Neighbors hear you before Google Maps updates.`
        : range >= 60
        ? `~${range} km/l efficiency—dad approves before you even show the price.`
        : `${brand} spec sheet loaded straight from ${filename}.`,
    comfort,
    performance: performance.length ? performance : ['low-cost'],
    style,
    bestFor:
      isScooter
        ? ['commuting', 'campus', 'mixed']
        : ccNum >= 350 || illustration === 'adventure'
        ? ['leisure', 'mixed']
        : illustration === 'sport'
        ? ['campus', 'leisure', 'mixed']
        : ['commuting', 'mixed'],
    pros: [
      isEV ? `Zero-petrol EV (~${range} km/chg)` : `Approx. ${range} km/l mileage`,
      power ? `Makes ${power}${torque ? ` & ${torque}` : ''}` : `Powered by ${engine}`,
      rawBrakes ? `Brakes: ${rawBrakes}` : rawTransmission ? `Gearbox: ${rawTransmission}` : `${weight} kg kerb weight`,
    ],
    cons: [
      status === 'discontinued'
        ? 'Discontinued — look for verified used listings'
        : 'Verify live city on-road price via BikeWale / BikeDekho',
    ],
    source: `Open dataset (${filename})`,
    sourceType: isUsedFile ? 'used_dataset' : 'raw_file',
    priceNote: isUsedFile ? 'Typical used resale price (India)' : undefined,
    lastSeen: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    reason: `Real spec entry for ${model} (${engine}) imported via open dataset pipeline.`,
  };
}

export function loadRawDatasets(rawDir) {
  if (!fs.existsSync(rawDir)) return [];
  const entries = fs.readdirSync(rawDir).filter((f) => /\.(csv|json)$/i.test(f));
  const results = [];

  for (const file of entries) {
    const full = path.join(rawDir, file);
    try {
      const content = fs.readFileSync(full, 'utf8');
      let count = 0;
      if (file.toLowerCase().endsWith('.json')) {
        const parsed = JSON.parse(content);
        const rows = Array.isArray(parsed) ? parsed : parsed?.vehicles || parsed?.data || [];
        for (const row of rows) {
          const norm = normalizeRawRow(row, file);
          if (norm) {
            results.push(norm);
            count++;
          }
        }
      } else {
        const rows = parseCsv(content);
        if (/used/i.test(file)) {
          // Pre-aggregate thousands of city-level used listings into 1 clean record per model with median price
          const grouped = new Map();
          for (const row of rows) {
            const name = String(pick(row, ['bike_name', 'model', 'name'])).trim();
            if (!name) continue;
            const key = name.toLowerCase().replace(/\s+/g, ' ');
            const p = toNum(pick(row, ['price']), 0);
            if (!grouped.has(key)) grouped.set(key, { sample: row, prices: [] });
            if (p > 5000) grouped.get(key).prices.push(p);
          }
          for (const { sample, prices } of grouped.values()) {
            const sorted = prices.sort((a, b) => a - b);
            const median = sorted.length ? sorted[Math.floor(sorted.length / 2)] : 50000;
            const norm = normalizeRawRow({ ...sample, price: median }, file);
            if (norm) {
              norm.usedListings = sorted.length;
              results.push(norm);
              count++;
            }
          }
        } else {
          for (const row of rows) {
            const norm = normalizeRawRow(row, file);
            if (norm) {
              results.push(norm);
              count++;
            }
          }
        }
      }
      console.log(`[raw] Loaded ${count} valid rows from ${file}`);
    } catch (err) {
      console.warn(`[raw] Failed reading ${file}:`, err.message);
    }
  }
  return results;
}
