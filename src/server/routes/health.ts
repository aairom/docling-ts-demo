import { Router, Request, Response } from 'express';
import axios from 'axios';

const router = Router();

const getDoclingUrl = (): string =>
  process.env.DOCLING_SERVE_URL || 'http://localhost:5001';

router.get('/', async (_req: Request, res: Response): Promise<void> => {
  const doclingUrl = getDoclingUrl();
  try {
    const response = await axios.get(`${doclingUrl}/health`, { timeout: 5000 });
    res.json({
      server: 'ok',
      docling: {
        url: doclingUrl,
        status: response.data?.status || 'ok',
        raw: response.data,
      },
    });
  } catch {
    res.json({
      server: 'ok',
      docling: {
        url: doclingUrl,
        status: 'unreachable',
        message:
          'Docling Serve is not reachable. Start it with: podman run -p 5001:5001 -e DOCLING_SERVE_ENABLE_UI=1 quay.io/docling-project/docling-serve',
      },
    });
  }
});

export { router as healthRouter };
