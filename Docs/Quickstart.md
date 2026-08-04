# Quickstart Guide

## Prerequisites

- **Node.js ≥ 18** — [nodejs.org](https://nodejs.org)
- **Podman** — installed on this machine (only needed for Live Conversion mode)

---

## Step 1 — Configure environment

```bash
cd /Users/alainairom/Devs/docling-ts-test
cp .env.example .env
```

The defaults work as-is.

---

## Step 2 — Start the demo

```bash
./scripts/start.sh
```

This installs dependencies (first run only) and starts both servers:

```
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
 ✅  Docling TS Demo is running!

   🌐  Frontend  : http://localhost:3000
   🔧  API       : http://localhost:3001
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
```

Open **http://localhost:3000** — the JSON Viewer and SDK Explorer work immediately.

---

## 🟢 Mode 1: JSON Viewer (No Server)

This is the core **docling-ts** demonstration — entirely offline.

### Use the bundled sample

1. Click **JSON Viewer** in the sidebar
2. Drop `input/sample-docling.json` onto the drop zone
3. Explore the tabs:
   - **📊 Document Stats** — page count, text/table/picture item counts (from `@docling/docling-core` parsing)
   - **🌳 Item Tree** — all document items iterated with `iterateDocumentItems()` and `isDocling` type guards
   - **🖼 docling-img** — `<docling-img>` web component rendering (requires `@docling/docling-components`)
   - **📋 docling-table** — `<docling-table>` web component rendering
   - **{ } Raw JSON** — full `DoclingDocument` structure

### Produce your own JSON (Python CLI)

```bash
pip install docling
docling convert your-document.pdf --to json
# → docling_output/your-document.json
```

Drop the output JSON directly into the viewer.

---

## 🟢 Mode 2: SDK Explorer (No Server)

Click **SDK Explorer** to browse copy-ready TypeScript code for:

- `@docling/docling-core` — type definitions and `iterateDocumentItems` / `isDocling` utilities
- `@docling/docling-components` — `<docling-img>`, `<docling-table>` web component usage
- `docling-sdk` — API client, CLI client, and Web client patterns

---

## 🔵 Mode 3: Live Conversion (Requires docling-serve)

### Start docling-serve

```bash
podman run -d \
  --name docling-serve \
  -p 5001:5001 \
  -e DOCLING_SERVE_ENABLE_UI=1 \
  quay.io/docling-project/docling-serve
```

> **First run** downloads ~4 GB of AI models. Verify readiness:
> ```bash
> curl http://localhost:5001/health
> # → {"status":"ok"}
> ```

### Use File Convert

1. Click **File Convert**
2. Drop a PDF, DOCX, PPTX, XLSX, HTML, or image file
3. Choose output formats (Markdown, HTML, JSON, Text)
4. Click **Start Conversion**
5. Browse the output tabs and download saved files from `output/`

### Use URL Convert

1. Click **URL Convert**
2. Paste a public document URL (e.g. an ArXiv PDF)
3. Click **Convert**

---

## Stopping

```bash
./scripts/stop.sh
podman stop docling-serve   # optional
```

---

## Development Mode

```bash
# Install all dependencies
npm install
npm install --prefix src/client   # installs @docling/docling-core, @docling/docling-components, etc.

npm run dev    # starts both servers with hot-reload (Vite HMR + tsx watch)
```

---

## Running Tests

```bash
# Start the server first (in another terminal)
npm run dev:server

# Run all tests
npm test
```

Test suites (11 tests total):
- **Suite 1** (4 tests): Express API health — always runs
- **Suite 2** (2 tests): Input validation — always runs
- **Suite 3** (5 tests): Offline JSON parsing — validates `input/sample-docling.json` structure using `@docling/docling-core` types — **always runs, no server needed**
- **Suite 4** (2 tests): Live Docling Serve conversion — auto-skipped when docling-serve is not running

---

## Installed npm Packages

The following Docling TS packages are installed in `src/client/`:

| Package | Version | What it provides |
|---------|---------|-----------------|
| `@docling/docling-core` | `0.0.7` | `DoclingDocument` TypeScript types, `iterateDocumentItems()`, `isDocling` type guards |
| `@docling/docling-components` | `0.0.7` | `<docling-img>` and `<docling-table>` custom HTML elements |

---

## Troubleshooting

| Problem | Solution |
|---------|----------|
| Frontend won't start | Run `npm install --prefix src/client` to ensure all packages are installed |
| `docling-serve not reachable` on Health page | Normal — Modes 1 & 2 (JSON Viewer + SDK Explorer) work without it |
| `<docling-img>` shows empty state | Expected for the sample JSON — it has no embedded page images. Full PDF conversions include them. |
| First live conversion takes 3+ min | docling-serve loads AI models on first use — wait and retry |
| Port 3000/3001 in use | Edit `PORT` in `.env` and `CLIENT_PORT` in `scripts/start.sh` |
