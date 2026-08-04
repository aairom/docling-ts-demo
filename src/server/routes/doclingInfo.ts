import { Router, Request, Response } from 'express';
import axios from 'axios';

const router = Router();

const getDoclingUrl = (): string =>
  process.env.DOCLING_SERVE_URL || 'http://localhost:5001';

// Get Docling Serve info and OpenAPI schema summary
router.get('/info', async (_req: Request, res: Response): Promise<void> => {
  const doclingUrl = getDoclingUrl();
  try {
    const [healthRes, openApiRes] = await Promise.allSettled([
      axios.get(`${doclingUrl}/health`, { timeout: 5000 }),
      axios.get(`${doclingUrl}/openapi.json`, { timeout: 5000 }),
    ]);

    const health =
      healthRes.status === 'fulfilled' ? healthRes.value.data : null;
    const openApi =
      openApiRes.status === 'fulfilled' ? openApiRes.value.data : null;

    res.json({
      url: doclingUrl,
      available: healthRes.status === 'fulfilled',
      health,
      endpoints: openApi
        ? Object.keys(openApi.paths || {}).slice(0, 20)
        : [],
    });
  } catch (err) {
    res.status(503).json({
      url: doclingUrl,
      available: false,
      error: err instanceof Error ? err.message : 'Unknown error',
    });
  }
});

export { router as doclingInfoRouter };
