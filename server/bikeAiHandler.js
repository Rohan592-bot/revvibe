import fs from 'node:fs';
import path from 'node:path';
import { resolveBikeImage } from './bikeImageHandler.js';

/**
 * Loads GEMINI_API_KEY from process.env, .env, or key.env without ever exposing it to the browser.
 */
export function loadGeminiApiKey(cwd = process.cwd()) {
  if (process.env.GEMINI_API_KEY?.trim()) return process.env.GEMINI_API_KEY.trim();

  for (const filename of ['.env', '.env.local', 'key.env']) {
    const filePath = path.join(cwd, filename);
    if (!fs.existsSync(filePath)) continue;
    try {
      const content = fs.readFileSync(filePath, 'utf8');
      for (const rawLine of content.split(/\r?\n/)) {
        const line = rawLine.trim();
        if (!line || line.startsWith('#')) continue;
        const match = line.match(/^(?:GEMINI_API_KEY|GOOGLE_API_KEY)\s*=\s*(.+)$/);
        if (match) {
          return match[1].trim().replace(/^['"]|['"]$/g, '');
        }
      }
    } catch {
      // ignore unreadable file
    }
  }
  return '';
}

const DEFAULT_MODELS = ['gemini-3.5-flash-lite', 'gemini-3.5-flash', 'gemini-flash-lite-latest'];

// If Google Search grounding returns 429 (requires billing on free tier), temporarily skip it
// so every user request stays super fast instead of waiting on a failing search retry.
let searchCooldownUntil = 0;

const COLORS_BY_ILLUSTRATION = {
  sport: { color: '#FF5C35', accent: '#FFD60A' },
  commuter: { color: '#FFD60A', accent: '#FF5C35' },
  cruiser: { color: '#9B5DE5', accent: '#FFD60A' },
  adventure: { color: '#2DD4BF', accent: '#FF5C35' },
  scooter: { color: '#38BDF8', accent: '#FFD60A' },
  'ev-scooter': { color: '#C6FF3D', accent: '#9B5DE5' },
};

function slugify(str = '') {
  return (
    String(str)
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '')
      .slice(0, 48) || `ai-ride-${Date.now()}`
  );
}

function extractSources(candidate) {
  const chunks = candidate?.groundingMetadata?.groundingChunks || [];
  const seen = new Set();
  const sources = [];
  for (const c of chunks) {
    const uri = c?.web?.uri;
    const title = c?.web?.title;
    if (uri && !seen.has(uri)) {
      seen.add(uri);
      sources.push({ title: title || uri, url: uri });
    }
    if (sources.length >= 6) break;
  }
  return sources;
}

function extractJsonObject(text = '') {
  const fenced = text.match(/```(?:json)?\s*([\s\S]*?)```/i);
  const candidate = fenced ? fenced[1].trim() : text.trim();
  const start = candidate.indexOf('{');
  const end = candidate.lastIndexOf('}');
  if (start === -1 || end === -1 || end <= start) return null;
  try {
    return JSON.parse(candidate.slice(start, end + 1));
  } catch {
    return null;
  }
}

async function callGemini({ apiKey, contents, systemInstruction, useSearch = true, temperature = 0.4 }) {
  const preferred = process.env.GEMINI_MODEL?.trim();
  const models = preferred ? [preferred, ...DEFAULT_MODELS.filter((m) => m !== preferred)] : DEFAULT_MODELS;

  let lastError = null;
  for (const model of models) {
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(apiKey)}`;
    const body = {
      contents,
      generationConfig: { temperature },
      ...(systemInstruction ? { systemInstruction: { parts: [{ text: systemInstruction }] } } : {}),
      ...(useSearch ? { tools: [{ google_search: {} }] } : {}),
    };

    try {
      const res = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });
      const json = await res.json();
      if (!res.ok) {
        lastError = json?.error?.message || `HTTP ${res.status} on ${model}`;
        // If search grounding itself isn't allowed/quota'd on this key, let caller fall back cleanly
        if (useSearch && (res.status === 429 || /tool|search|grounding|quota/i.test(lastError))) {
          searchCooldownUntil = Date.now() + 10 * 60 * 1000;
          throw new Error(`SEARCH_UNSUPPORTED:${lastError}`);
        }
        continue;
      }
      const candidate = json?.candidates?.[0];
      const text = candidate?.content?.parts?.map((p) => p.text || '').join('\n').trim() || '';
      if (!text) {
        lastError = `Empty response from ${model}`;
        continue;
      }
      return { text, sources: extractSources(candidate), model, grounded: useSearch };
    } catch (err) {
      if (String(err?.message).startsWith('SEARCH_UNSUPPORTED:')) throw err;
      lastError = err?.message || String(err);
    }
  }
  throw new Error(lastError || 'Gemini API request failed');
}

async function runWithSearchFallback(params) {
  const trySearch = Date.now() >= searchCooldownUntil;
  if (trySearch) {
    try {
      return await callGemini({ ...params, useSearch: true });
    } catch (err) {
      if (!String(err?.message).startsWith('SEARCH_UNSUPPORTED:')) {
        throw err;
      }
    }
  }
  return await callGemini({ ...params, useSearch: false });
}

export async function handleBikeAiRequest(payload = {}, cwd = process.cwd()) {
  const apiKey = loadGeminiApiKey(cwd);
  if (!apiKey) {
    return {
      status: 503,
      body: {
        error: 'GEMINI_API_KEY not found. Add GEMINI_API_KEY=your_key to .env or key.env and restart the server.',
      },
    };
  }

  const mode = payload.mode || 'chat';

  if (mode === 'status') {
    return {
      status: 200,
      body: { configured: true, provider: 'gemini', groundedSearch: true },
    };
  }

  if (mode === 'lookup' || mode === 'parse') {
    const query = String(payload.query || '').trim();
    const rawText = String(payload.rawText || '').trim();
    if (mode === 'lookup' && !query) {
      return { status: 400, body: { error: 'Please enter a bike or scooter name to look up.' } };
    }
    if (mode === 'parse' && !rawText) {
      return { status: 400, body: { error: 'Please paste brochure or spec-sheet text to parse.' } };
    }

    const systemInstruction = `You are RevVibe's live Indian two-wheeler database assistant.
Use web search results (BikeWale, BikeDekho, ZigWheels, Autocar India, official manufacturer sites) to look up accurate, real-world specifications and pricing in India (INR) for ANY new, classic, discontinued/used, or upcoming bike or scooter.
Return ONLY a single valid JSON object (no markdown commentary outside the JSON).
Follow this exact schema:
{
  "model": "Full official model name (include year/gen if relevant)",
  "brand": "Brand name",
  "type": "bike" or "scooter",
  "fuelType": "petrol" or "electric",
  "status": "new" (only if launched in 2025 or 2026) or "available" or "upcoming" or "discontinued",
  "launchDate": "Year or expected launch window (e.g. '2026', '2018–2021', 'Early 2027')",
  "price": number (approximate ex-showroom India price in INR as plain integer, or typical used-market INR price if discontinued),
  "onRoadEstimate": number (approximate on-road price in major Indian city as plain integer),
  "priceNote": "Short note e.g. 'Ex-showroom Delhi' or 'Typical used market range ₹75k–₹95k'",
  "range": number (real-world/claimed km/l mileage for petrol OR km per charge for electric, plain integer),
  "rangeUnit": "km/l" or "km/chg",
  "engine": "Short string e.g. '199.5cc Liquid-Cooled' or '3.7 kWh EV'",
  "power": "e.g. '24.5 PS @ 9750 rpm'",
  "torque": "e.g. '18.74 Nm @ 8000 rpm'",
  "transmission": "e.g. '6-speed manual' or 'CVT Automatic' or 'Direct Drive EV'",
  "brakes": "e.g. 'Dual-channel ABS, Disc/Disc'",
  "fuelTank": "e.g. '12 L' or '3.7 kWh (4.5 hrs charge)'",
  "groundClearance": "e.g. '168 mm'",
  "topSpeed": number (km/h integer),
  "weight": number (kerb weight in kg integer),
  "seatHeight": number (seat height in mm integer),
  "variants": ["Variant 1 — approx price", "Variant 2 — approx price"],
  "rivals": ["Rival 1", "Rival 2", "Rival 3"],
  "illustration": "sport" or "commuter" or "cruiser" or "adventure" or "scooter" or "ev-scooter",
  "vibe": "Fun 2–3 word persona label",
  "memeTag": "UPPERCASE 2–3 WORD TAG",
  "memeCaption": "Funny relatable 1-line Indian biker meme caption about this exact model",
  "summary": "Crisp 2-sentence buyer verdict",
  "pros": ["Real pro 1", "Real pro 2", "Real pro 3"],
  "cons": ["Real con 1", "Real con 2"],
  "bestFor": subset of ["commuting", "campus", "leisure", "delivery", "mixed"]
}`;

    const userPrompt =
      mode === 'parse'
        ? `Extract structured Indian two-wheeler specs strictly from this pasted brochure/press-release text (estimate missing fields conservatively in INR and note approximations):\n\n${rawText.slice(0, 12000)}`
        : `Look up real Indian specs, pricing, variants, rivals, pros/cons for: "${query}". Verify current prices/status on the web (BikeWale / BikeDekho / official site).`;

    const result = await (mode === 'parse'
      ? callGemini({
          apiKey,
          systemInstruction,
          contents: [{ role: 'user', parts: [{ text: userPrompt }] }],
          useSearch: false,
          temperature: 0.15,
        })
      : runWithSearchFallback({
          apiKey,
          systemInstruction,
          contents: [{ role: 'user', parts: [{ text: userPrompt }] }],
          temperature: 0.25,
        }));

    const parsed = extractJsonObject(result.text);
    if (!parsed || !parsed.model) {
      return {
        status: 502,
        body: {
          error: 'Could not parse structured specs for that model. Try typing the brand + model name (e.g. "KTM Duke 250").',
          raw: result.text.slice(0, 600),
        },
      };
    }

    const ill = COLORS_BY_ILLUSTRATION[parsed.illustration] ? parsed.illustration : parsed.type === 'scooter' ? (parsed.fuelType === 'electric' ? 'ev-scooter' : 'scooter') : 'sport';
    const palette = COLORS_BY_ILLUSTRATION[ill];
    const searchSlug = encodeURIComponent(parsed.model);

    const ride = {
      id: `ai-${slugify(parsed.model)}`,
      model: String(parsed.model),
      brand: String(parsed.brand || 'Custom'),
      type: parsed.type === 'scooter' ? 'scooter' : 'bike',
      fuelType: parsed.fuelType === 'electric' ? 'electric' : 'petrol',
      status: ['new', 'upcoming', 'discontinued'].includes(parsed.status) ? parsed.status : 'available',
      launchDate: String(parsed.launchDate || 'Available'),
      price: Math.max(20000, Number(parsed.price) || 100000),
      onRoadEstimate: Number(parsed.onRoadEstimate) || null,
      priceNote: parsed.priceNote || 'Estimated India price',
      range: Math.max(10, Number(parsed.range) || 45),
      rangeUnit: parsed.fuelType === 'electric' ? 'km/chg' : 'km/l',
      engine: String(parsed.engine || 'Spec TBD'),
      power: parsed.power || null,
      torque: parsed.torque || null,
      transmission: parsed.transmission || null,
      brakes: parsed.brakes || null,
      fuelTank: parsed.fuelTank || null,
      groundClearance: parsed.groundClearance || null,
      topSpeed: Math.max(40, Number(parsed.topSpeed) || 95),
      weight: Math.max(70, Number(parsed.weight) || 130),
      seatHeight: Math.max(650, Number(parsed.seatHeight) || 785),
      variants: Array.isArray(parsed.variants) ? parsed.variants.slice(0, 5) : [],
      rivals: Array.isArray(parsed.rivals) ? parsed.rivals.slice(0, 4) : [],
      illustration: ill,
      color: palette.color,
      accent: palette.accent,
      vibe: String(parsed.vibe || 'Live AI Lookup'),
      memeTag: String(parsed.memeTag || 'LIVE SPEC'),
      memeCaption: String(parsed.memeCaption || 'Fresh off the internet—no dealership uncle required.'),
      reason: String(parsed.summary || 'Fetched live via Gemini AI.'),
      comfort: parsed.type === 'scooter' ? ['comfort', 'storage'] : ['comfort'],
      performance: (Number(parsed.topSpeed) || 0) >= 115 ? ['performance'] : ['low-cost'],
      style: ['modern'],
      bestFor: Array.isArray(parsed.bestFor) && parsed.bestFor.length ? parsed.bestFor : ['commuting', 'mixed'],
      pros: Array.isArray(parsed.pros) ? parsed.pros.slice(0, 4) : [],
      cons: Array.isArray(parsed.cons) ? parsed.cons.slice(0, 3) : [],
      source: result.grounded ? `Live via ${result.model} + Google Search` : `Via ${result.model}`,
      aiGenerated: true,
      grounded: result.grounded,
      sources: result.sources,
      externalLinks: {
        bikewale: `https://www.bikewale.com/search/?q=${searchSlug}`,
        bikedekho: `https://www.bikedekho.com/search?q=${searchSlug}`,
      },
    };

    // Auto-resolve a real photo for any newly looked-up or newly launched bike!
    const autoImg = await resolveBikeImage(
      { model: ride.model, brand: ride.brand, id: ride.id },
      { persist: true, cwd }
    );
    if (autoImg.url) {
      ride.image = autoImg.url;
      ride.imageSource = autoImg.source;
    }

    return {
      status: 200,
      body: { ride, model: result.model, grounded: result.grounded, sources: result.sources },
    };
  }

  if (mode === 'chat') {
    const messages = Array.isArray(payload.messages) ? payload.messages : [];
    const lastText = String(payload.message || '').trim();
    const history = messages
      .slice(-8)
      .filter((m) => m && (m.role === 'user' || m.role === 'assistant') && m.text)
      .map((m) => ({
        role: m.role === 'assistant' ? 'model' : 'user',
        parts: [{ text: String(m.text) }],
      }));

    if (lastText) {
      history.push({ role: 'user', parts: [{ text: lastText }] });
    }
    if (history.length === 0) {
      return { status: 400, body: { error: 'Ask me something about bikes or scootys first!' } };
    }

    const systemInstruction = `You are "Bike Bro AI" inside RevVibe — a super knowledgeable, witty, Gen-Z friendly Indian two-wheeler expert.
Use Google Search to give accurate, up-to-date Indian prices (INR), specs, mileage/range, real-world ownership pros/cons, used-bike tips, and newly launched/upcoming 2026–2027 bikes & scooters.
Keep replies punchy, scannable (bullet points / mini tables when comparing), lightly funny with relatable Indian biker humor, and ALWAYS honest if a price/spec is approximate or city-dependent. Never invent fake launch dates.`;

    const result = await runWithSearchFallback({
      apiKey,
      systemInstruction,
      contents: history,
      temperature: 0.55,
    });

    return {
      status: 200,
      body: {
        reply: result.text,
        sources: result.sources,
        model: result.model,
        grounded: result.grounded,
      },
    };
  }

  return { status: 400, body: { error: `Unknown mode: ${mode}` } };
}
