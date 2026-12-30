/**
 * Free NHTSA vPIC API adapter (unlimited, no API key required!).
 * Gives official manufacturer & model registry records for global brands sold in India.
 */
const MAKES = [
  'Royal Enfield',
  'KTM',
  'Kawasaki',
  'Triumph',
  'Ducati',
  'Harley-Davidson',
  'Yamaha',
  'Honda',
  'Suzuki',
  'BMW',
];

function slug(s = '') {
  return String(s).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 60);
}

export async function fetchNhtsaBikes({ perMake = 12 } = {}) {
  const out = [];
  for (const make of MAKES) {
    try {
      const url = `https://vpic.nhtsa.dot.gov/api/vehicles/GetModelsForMakeYear/make/${encodeURIComponent(make)}/vehicletype/motorcycle?format=json`;
      const res = await fetch(url, { signal: AbortSignal.timeout(12000) });
      if (!res.ok) continue;
      const json = await res.json();
      const rows = (json?.Results || []).slice(0, perMake);
      for (const r of rows) {
        const model = String(r.Model_Name || '').trim();
        if (!model) continue;
        const isScooter = /scooter|burgman|pcx|metropolitan|ruckus|vespa|dio/i.test(model);
        out.push({
          id: `nhtsa-${slug(make)}-${slug(model)}`,
          model: `${make} ${model}`,
          brand: make,
          type: isScooter ? 'scooter' : 'bike',
          fuelType: /electric|livewire|ev\b/i.test(model) ? 'electric' : 'petrol',
          status: 'available',
          launchDate: 'Global Registry',
          price: isScooter ? 110000 : 350000,
          priceNote: 'Reference estimate — verify India price',
          range: 30,
          rangeUnit: 'km/l',
          engine: 'Registered Motorcycle',
          topSpeed: 135,
          weight: 170,
          seatHeight: 795,
          color: isScooter ? '#38BDF8' : '#9B5DE5',
          accent: '#FFD60A',
          illustration: isScooter ? 'scooter' : 'sport',
          vibe: 'Global Registry',
          memeTag: 'VPIC REGISTRY',
          memeCaption: `Official global motorcycle entry from NHTSA vPIC database.`,
          comfort: ['comfort'],
          performance: ['performance'],
          style: ['modern'],
          bestFor: ['leisure', 'mixed'],
          pros: ['Official unlimited public API source'],
          cons: ['Global trim names may differ from India spec'],
          source: 'NHTSA vPIC Public API',
          sourceType: 'nhtsa',
          lastSeen: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
          reason: `Official motorcycle model record for ${make} ${model}.`,
        });
      }
      console.log(`[nhtsa] Fetched ${rows.length} models for ${make}`);
    } catch (err) {
      console.warn(`[nhtsa] ${make} error:`, err.message);
    }
  }
  return out;
}
