import express from 'express';
import cors from 'cors';
import path from 'path';
import fs from 'fs';
import dotenv from 'dotenv';
import { convertRouter } from './routes/convert';
import { healthRouter } from './routes/health';
import { doclingInfoRouter } from './routes/doclingInfo';

dotenv.config();

const app = express();
const PORT = parseInt(process.env.PORT || '3001', 10);
const OUTPUT_DIR = process.env.OUTPUT_DIR || path.join(process.cwd(), 'output');

// Ensure output directory exists
if (!fs.existsSync(OUTPUT_DIR)) {
  fs.mkdirSync(OUTPUT_DIR, { recursive: true });
}

// Middleware
app.use(cors());
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: true, limit: '50mb' }));

// Serve static output files
app.use('/output', express.static(OUTPUT_DIR));

// API Routes
app.use('/api/health', healthRouter);
app.use('/api/convert', convertRouter);
app.use('/api/docling', doclingInfoRouter);

// Serve React frontend in production
const clientBuildPath = path.join(process.cwd(), 'dist', 'client');
if (fs.existsSync(clientBuildPath)) {
  app.use(express.static(clientBuildPath));
  app.get('*', (_req, res) => {
    res.sendFile(path.join(clientBuildPath, 'index.html'));
  });
}

app.listen(PORT, () => {
  console.log(`\n🚀 Docling TS Demo — Backend API`);
  console.log(`   Server   : http://localhost:${PORT}`);
  console.log(`   API docs : http://localhost:${PORT}/api/health`);
  console.log(`   Docling  : ${process.env.DOCLING_SERVE_URL || 'http://localhost:5001'}`);
  console.log();
});

export default app;
