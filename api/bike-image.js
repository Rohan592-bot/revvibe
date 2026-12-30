import { handleBikeImageRequest } from '../server/bikeImageHandler.js';

/**
 * Serverless endpoint for automatic on-demand bike/scooty photo resolution.
 * GET /api/bike-image?model=Royal%20Enfield%20Hunter%20350&brand=Royal%20Enfield
 */
export default async function handler(req, res) {
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' });
  }
  try {
    const out = await handleBikeImageRequest(req.query || {});
    res.setHeader('Cache-Control', 'public, max-age=86400, stale-while-revalidate=604800');
    return res.status(out.status).json(out.body);
  } catch (err) {
    return res.status(500).json({ error: err?.message || 'Image lookup failed' });
  }
}
