/**
 * Free Wikidata SPARQL API source (no API key needed!).
 * Pulls real motorcycles & scooters across major brands sold in India, including
 * historical/discontinued models, production years, and legal Wikimedia Commons images.
 */
const SPARQL_ENDPOINT = 'https://query.wikidata.org/sparql';

const MAJOR_BRANDS = [
  'Royal Enfield',
  'Hero MotoCorp',
  'Hero Honda',
  'Bajaj Auto',
  'TVS Motor Company',
  'Honda',
  'Yamaha Motor Company',
  'Suzuki',
  'KTM',
  'Kawasaki',
  'Triumph Motorcycles',
  'Ducati',
  'BMW Motorrad',
  'Harley-Davidson',
  'Aprilia',
  'Vespa',
  'Jawa',
  'Yezdi',
  'Benelli',
  'Husqvarna',
  'Ather Energy',
  'Ola Electric',
  'Indian Motorcycle',
  'Moto Guzzi',
  'Kinetic Engineering',
];

const BRAND_DISPLAY = {
  'Hero MotoCorp': 'Hero',
  'Bajaj Auto': 'Bajaj',
  'TVS Motor Company': 'TVS',
  'Yamaha Motor Company': 'Yamaha',
  'Triumph Motorcycles': 'Triumph',
  'BMW Motorrad': 'BMW',
  'Ather Energy': 'Ather',
  'Ola Electric': 'Ola',
};

function slug(s = '') {
  return String(s).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 60);
}

export async function fetchWikidataBikes({ limit = 250 } = {}) {
  const brandFilter = MAJOR_BRANDS.map((b) => `"${b}"@en`).join(' ');
  const query = `
SELECT DISTINCT ?itemLabel ?brandLabel ?image ?inception ?endTime ?classLabel WHERE {
  VALUES ?brandName { ${brandFilter} }
  ?brand rdfs:label ?brandName .
  { ?item wdt:P31/wdt:P279* wd:Q34493 . } UNION { ?item wdt:P31/wdt:P279* wd:Q193234 . }
  ?item wdt:P176 ?brand .
  OPTIONAL { ?item wdt:P18 ?image . }
  OPTIONAL { ?item wdt:P571 ?inception . }
  OPTIONAL { ?item wdt:P585 ?inception . }
  OPTIONAL { ?item wdt:P576 ?endTime . }
  OPTIONAL { ?item wdt:P31 ?class . }
  SERVICE wikibase:label { bd:serviceParam wikibase:language "en". }
}
LIMIT ${limit}
`.trim();

  const url = `${SPARQL_ENDPOINT}?query=${encodeURIComponent(query)}&format=json`;
  const res = await fetch(url, {
    headers: {
      'User-Agent': 'RevVibeOpenPipeline/1.0 (https://github.com/Rohan592-bot/revvibe)',
      Accept: 'application/sparql-results+json',
    },
    signal: AbortSignal.timeout(20000),
  });
  if (!res.ok) throw new Error(`Wikidata HTTP ${res.status}`);
  const data = await res.json();
  const rows = data?.results?.bindings || [];

  const records = [];
  for (const row of rows) {
    const model = row.itemLabel?.value;
    const rawBrand = row.brandLabel?.value;
    if (!model || !rawBrand || /^Q\d+$/.test(model)) continue;

    const brand = BRAND_DISPLAY[rawBrand] || rawBrand;
    const classStr = String(row.classLabel?.value || '').toLowerCase();
    const isScooter = /scooter|moped/.test(classStr) || /activa|vespa|jupiter|access|burgman|aerox|chetak|rizta|s1\b|450x|dio/.test(model.toLowerCase());
    const isEV = /electric/.test(model.toLowerCase() + ' ' + classStr) || /ather|ola|chetak|iqube|vida/.test(brand.toLowerCase() + ' ' + model.toLowerCase());

    const startYear = Number(String(row.inception?.value || '').slice(0, 4)) || null;
    const endYear = Number(String(row.endTime?.value || '').slice(0, 4)) || null;
    const nowYear = new Date().getFullYear();

    let status = 'available';
    if (endYear && endYear < nowYear) status = 'discontinued';
    else if (startYear && startYear > nowYear) status = 'upcoming';
    else if (startYear && startYear >= 2025) status = 'new';

    const illustration = isScooter
      ? isEV ? 'ev-scooter' : 'scooter'
      : /ninja|panigale|cbr|r1|r15|r6|gsx|s1000|duke|rc |rs |daytona|yzf/i.test(model)
      ? 'sport'
      : /classic|bullet|meteor|cruiser|harley|fat boy|sportster|bonneville|thunderbird|scout|iron|street/i.test(model)
      ? 'cruiser'
      : /himalayan|tiger|gs\b|tenere|multistrada|v-strom|africa twin|versys|scrambler|adventure|transalp|desert/i.test(model)
      ? 'adventure'
      : 'commuter';

    const paletteMap = {
      sport: { color: '#FF5C35', accent: '#FFD60A' },
      commuter: { color: '#FFD60A', accent: '#FF5C35' },
      cruiser: { color: '#9B5DE5', accent: '#FFD60A' },
      adventure: { color: '#2DD4BF', accent: '#FF5C35' },
      scooter: { color: '#38BDF8', accent: '#FFD60A' },
      'ev-scooter': { color: '#C6FF3D', accent: '#9B5DE5' },
    };
    const palette = paletteMap[illustration];

    const imgRaw = row.image?.value || null;
    const image = imgRaw ? `${imgRaw.replace(/^http:/, 'https:')}?width=640` : null;

    records.push({
      id: `wd-${slug(brand)}-${slug(model)}`,
      model: model.startsWith(brand) ? model : `${brand} ${model}`,
      brand,
      type: isScooter ? 'scooter' : 'bike',
      fuelType: isEV ? 'electric' : 'petrol',
      status,
      launchDate: startYear ? (endYear ? `${startYear}–${endYear}` : String(startYear)) : 'Archive',
      launchYear: startYear,
      discontinuedYear: endYear,
      price: isScooter ? 95000 : illustration === 'sport' ? 320000 : illustration === 'cruiser' ? 240000 : 140000,
      priceNote: 'Estimated reference price (verify locally)',
      range: isEV ? 120 : illustration === 'commuter' ? 58 : 32,
      rangeUnit: isEV ? 'km/chg' : 'km/l',
      engine: isEV ? 'Electric Drivetrain' : isScooter ? 'Scooter Engine' : 'Motorcycle Engine',
      topSpeed: isScooter ? 85 : illustration === 'sport' ? 180 : 120,
      weight: isScooter ? 112 : 165,
      seatHeight: 790,
      image,
      color: palette.color,
      accent: palette.accent,
      illustration,
      vibe: status === 'discontinued' ? 'Hall of Fame Legend' : 'Wikidata Archive',
      memeTag: status === 'discontinued' ? 'DISCONTINUED' : 'OPEN DATA',
      memeCaption: status === 'discontinued'
        ? `Classic ${brand} icon (${startYear || '?'}${endYear ? `–${endYear}` : ''}). Gone from showrooms, alive in reels.`
        : `Pulled legally from Wikidata + Wikimedia Commons.`,
      comfort: isScooter ? ['comfort', 'storage'] : ['comfort'],
      performance: illustration === 'sport' ? ['performance'] : ['low-cost'],
      style: [status === 'discontinued' ? 'classic' : 'modern'],
      bestFor: isScooter ? ['commuting', 'campus'] : ['leisure', 'mixed'],
      pros: ['Open-source Wikidata archive record', status === 'discontinued' ? 'Historic collector / used market interest' : 'Part of global manufacturer catalog'],
      cons: ['Exact India ex-showroom price should be checked via Bike Bro AI / BikeWale'],
      source: 'Wikidata Open Knowledge Graph',
      sourceType: 'wikidata',
      lastSeen: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      reason: `Imported from Wikidata open dataset (${brand}).`,
    });
  }

  return records;
}
