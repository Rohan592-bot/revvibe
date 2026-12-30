// Use global fetch (Node 18+ built-in), no external deps needed

// Read current catalog
import fs from 'node:fs';
let catalog = JSON.parse(fs.readFileSync('src/data/catalog.json', 'utf8'));

// Known Indian bike/scooter models to fetch (beyond the 51 already in catalog)
const modelsToFetch = [
  // Add more models as needed - these are popular models not yet in catalog
  'hero-hf-deluxe',
  'honda-shine',
  'suzuki-access-125',
  'tv-sprint',
  'tv-jupiter',
  'yamaha-fzs',
  'bajaj-dominar',
  'royal-enfield-interceptor',
  'activa-e',
  'activa-6g',
  'ather-450s',
  'ola-s1-air',
  'ultraviolette-fighter',
  'harley-x440',
  'triumph-speed-t40',
  'ktm-duke-390',
  'honda-hornet',
  'yamaha-mt-15',
  'honda-cb300r',
  'bmw-g310r',
  'yamaha-activate',
  'suzuki-access-125-2025'
];

async function lookupBike(modelName) {
  try {
    const res = await fetch(`http://localhost:5173/api/bike-ai`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ mode: 'lookup', query: modelName })
    });

    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();

    if (data.status === 200 && data.body.ride) {
      return data.body.ride;
    }
    console.log(`⚠️ No data for "${modelName}":`, data.status, data.body?.error || data.body);
    return null;
  } catch (err) {
    console.log(`❌ Error fetching "${modelName}":`, err.message);
    return null;
  }
}

async function main() {
  let added = 0;
  let skipped = 0;

  for (const model of modelsToFetch) {
    const existing = catalog.find(v => v.id === model || v.model.toLowerCase().includes(model));
    if (existing) {
      console.log(`⏭️ "${model}" already in catalog — skipping`);
      skipped++;
      continue;
    }

    console.log(`🔍 Fetching "${model}"...`);
    const result = await lookupBike(model);

    if (result) {
      catalog.push(result);
      added++;
      console.log(`✅ Added: ${result.model} (${result.type}) - ${result.fuelType}`);
    } else {
      console.log(`❌ Failed: "${model}"`);
    }
  }

  // Sort by brand then model
  catalog.sort((a, b) => {
    const aKey = [a.brand, a.model].join('|').toLowerCase();
    const bKey = [b.brand, b.model].join('|').toLowerCase();
    return aKey.localeCompare(bKey);
  });

  // Write updated catalog
  fs.writeFileSync('src/data/catalog.json', JSON.stringify(catalog, null, 2));
  console.log(`\n📊 Complete: ${added} added, ${skipped} skipped, ${catalog.length} total vehicles`);
}

main();
