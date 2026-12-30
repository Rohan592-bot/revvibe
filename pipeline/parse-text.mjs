/**
 * AI Brochure / Press-Release Spec Parser CLI.
 * Uses GEMINI_API_KEY from .env / key.env to convert messy raw text into a clean
 * deduplicated catalog entry and merges it into public/catalog.json + src/data/catalog.json.
 *
 * Usage:
 *   npm run parse-spec -- path/to/brochure.txt
 */
import fs from 'node:fs';
import path from 'node:path';
import { handleBikeAiRequest } from '../server/bikeAiHandler.js';
import { deduplicateCatalog } from './dedupe.mjs';

const fileArg = process.argv[2];
if (!fileArg || !fs.existsSync(fileArg)) {
  console.error('Usage: npm run parse-spec -- <path-to-text-file>');
  process.exit(1);
}

const rawText = fs.readFileSync(fileArg, 'utf8').trim();
if (!rawText) {
  console.error('Input file is empty.');
  process.exit(1);
}

const out = await handleBikeAiRequest({ mode: 'parse', rawText });
if (out.status !== 200 || !out.body?.ride) {
  console.error('Failed to parse spec:', out.body?.error || out.status);
  process.exit(1);
}

const parsedRide = {
  ...out.body.ride,
  sourceType: 'ai_parse',
  lastSeen: new Date().toISOString(),
  updatedAt: new Date().toISOString(),
};

const pubPath = path.join(process.cwd(), 'public', 'catalog.json');
const srcPath = path.join(process.cwd(), 'src', 'data', 'catalog.json');
const existing = fs.existsSync(pubPath) ? JSON.parse(fs.readFileSync(pubPath, 'utf8')) : [];
const { records, stats } = deduplicateCatalog([...existing, parsedRide]);

const json = JSON.stringify(records, null, 2) + '\n';
fs.writeFileSync(pubPath, json, 'utf8');
fs.writeFileSync(srcPath, json, 'utf8');

console.log(`Parsed & merged: ${parsedRide.model}`);
console.log(`Duplicates removed: ${stats.duplicatesRemoved}, Replaced older: ${stats.updatedReplaced}, Total: ${stats.outputCount}`);
