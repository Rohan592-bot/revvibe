/**
 * Live-updatable vehicle catalog with fallback data.
 *
 * To add newly launched bikes or scooters without rebuilding the app:
 *   1. Update `public/catalog.json` (or host the JSON anywhere and set `VITE_CATALOG_URL`),
 *   2. Tag entries with `status: "new"` or `status: "upcoming"` + `launchDate`.
 *
 * `loadCatalog()` fetches the live JSON first and gracefully falls back to `fallbackVehicles`.
 */

import fallbackData from './data/catalog.json';

export const vehicles = fallbackData;

export const LIVE_CATALOG_URL = import.meta.env.VITE_CATALOG_URL || '/catalog.json';

export async function loadCatalog() {
  try {
    const res = await fetch(`${LIVE_CATALOG_URL}?t=${Date.now()}`, { cache: 'no-store' });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    if (Array.isArray(data) && data.length > 0) {
      return { vehicles: data, source: 'live', updatedAt: new Date().toISOString() };
    }
  } catch {
    // Graceful offline / dev fallback
  }
  return { vehicles: fallbackData, source: 'bundled', updatedAt: null };
}

export const formatINR = (amount) =>
  `₹${Number(amount || 0).toLocaleString('en-IN')}`;
