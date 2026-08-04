import { Router, Request, Response } from 'express';
import multer from 'multer';
import axios from 'axios';
import FormData from 'form-data';
import fs from 'fs';
import path from 'path';

const router = Router();

// Store uploads in memory for forwarding to Docling
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 50 * 1024 * 1024 }, // 50 MB
});

const getDoclingUrl = (): string =>
  process.env.DOCLING_SERVE_URL || 'http://localhost:5001';

const getOutputDir = (): string =>
  process.env.OUTPUT_DIR || path.join(process.cwd(), 'output');

// ─── POST /api/convert/file ──────────────────────────────────────────────────
// Upload a file, forward it to docling-serve, and return all output formats
router.post(
  '/file',
  upload.single('file'),
  async (req: Request, res: Response): Promise<void> => {
    if (!req.file) {
      res.status(400).json({ error: 'No file uploaded' });
      return;
    }

    const doclingUrl = getDoclingUrl();
    const outputFormats: string[] = req.body.formats
      ? JSON.parse(req.body.formats)
      : ['md', 'json', 'html', 'text'];

    try {
      // Build multipart form data for docling-serve
      const form = new FormData();
      form.append('files', req.file.buffer, {
        filename: req.file.originalname,
        contentType: req.file.mimetype,
      });
      outputFormats.forEach((fmt) => form.append('to_formats', fmt));
      form.append('do_table_structure', 'true');

      const apiKey = process.env.DOCLING_API_KEY;
      const headers: Record<string, string> = {
        ...form.getHeaders(),
        ...(apiKey ? { 'X-Api-Key': apiKey } : {}),
      };

      const response = await axios.post(
        `${doclingUrl}/v1/convert/file`,
        form,
        { headers, timeout: 300000 } // 5 min timeout for large docs
      );

      const docData = response.data;

      // Persist outputs to the output folder with timestamp
      const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
      const baseName = path.basename(
        req.file.originalname,
        path.extname(req.file.originalname)
      );
      const savedFiles: Record<string, string> = {};

      const outputDir = getOutputDir();
      if (!fs.existsSync(outputDir)) {
        fs.mkdirSync(outputDir, { recursive: true });
      }

      if (docData.document?.md_content) {
        const outPath = path.join(outputDir, `${baseName}_${timestamp}.md`);
        fs.writeFileSync(outPath, docData.document.md_content, 'utf-8');
        savedFiles.markdown = `/output/${path.basename(outPath)}`;
      }
      if (docData.document?.html_content) {
        const outPath = path.join(outputDir, `${baseName}_${timestamp}.html`);
        fs.writeFileSync(outPath, docData.document.html_content, 'utf-8');
        savedFiles.html = `/output/${path.basename(outPath)}`;
      }
      if (docData.document?.json_content) {
        const outPath = path.join(outputDir, `${baseName}_${timestamp}.json`);
        fs.writeFileSync(
          outPath,
          JSON.stringify(docData.document.json_content, null, 2),
          'utf-8'
        );
        savedFiles.json = `/output/${path.basename(outPath)}`;
      }

      res.json({
        success: true,
        filename: req.file.originalname,
        status: docData.status,
        processing_time: docData.processing_time,
        document: {
          filename: docData.document?.filename,
          md_content: docData.document?.md_content,
          html_content: docData.document?.html_content,
          text_content: docData.document?.text_content,
          json_content: docData.document?.json_content,
        },
        savedFiles,
      });
    } catch (err) {
      if (axios.isAxiosError(err)) {
        const status = err.response?.status ?? 503;
        const message =
          err.response?.data?.detail ||
          err.message ||
          'Docling Serve request failed';
        res.status(status).json({ error: message });
      } else {
        res.status(500).json({
          error: err instanceof Error ? err.message : 'Unknown server error',
        });
      }
    }
  }
);

// ─── POST /api/convert/url ───────────────────────────────────────────────────
// Convert a document from a URL
router.post('/url', async (req: Request, res: Response): Promise<void> => {
  const { url, formats } = req.body as {
    url?: string;
    formats?: string[];
  };

  if (!url) {
    res.status(400).json({ error: 'url is required in request body' });
    return;
  }

  const doclingUrl = getDoclingUrl();
  const toFormats = formats && formats.length > 0 ? formats : ['md', 'json'];

  try {
    const apiKey = process.env.DOCLING_API_KEY;
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      ...(apiKey ? { 'X-Api-Key': apiKey } : {}),
    };

    const response = await axios.post(
      `${doclingUrl}/v1/convert/source`,
      {
        http_sources: [{ url }],
        options: { to_formats: toFormats, do_table_structure: true },
      },
      { headers, timeout: 300000 }
    );

    const docData = response.data;
    const firstDoc =
      docData.documents?.[0] || docData.document || docData;

    res.json({
      success: true,
      url,
      status: docData.status || firstDoc?.status,
      processing_time: docData.processing_time || firstDoc?.processing_time,
      document: {
        filename: firstDoc?.document?.filename || path.basename(url),
        md_content: firstDoc?.document?.md_content,
        html_content: firstDoc?.document?.html_content,
        text_content: firstDoc?.document?.text_content,
        json_content: firstDoc?.document?.json_content,
      },
    });
  } catch (err) {
    if (axios.isAxiosError(err)) {
      const status = err.response?.status ?? 503;
      const message =
        err.response?.data?.detail ||
        err.message ||
        'Docling Serve request failed';
      res.status(status).json({ error: message });
    } else {
      res.status(500).json({
        error: err instanceof Error ? err.message : 'Unknown server error',
      });
    }
  }
});

export { router as convertRouter };
