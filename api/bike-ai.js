import { handleBikeAiRequest } from '../server/bikeAiHandler.js';

/**
 * Serverless endpoint for Vercel / Netlify / Node deployments.
 * Set GEMINI_API_KEY in your hosting platform's environment variables.
 */
export default async function handler(req, res) {
  if (req.method === 'GET') {
    const out = await handleBikeAiRequest({ mode: 'status' });
    return res.status(out.status).json(out.body);
  }
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }
  try {
    const out = await handleBikeAiRequest(req.body || {});
    return res.status(out.status).json(out.body);
  } catch (err) {
    return res.status(500).json({ error: err?.message || 'Internal AI server error' });
  }
}
