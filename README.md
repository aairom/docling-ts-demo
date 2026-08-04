# Docling TS Demo

> **Full-stack demonstration of the Docling TypeScript ecosystem — three independent modes, docling-serve is optional.**

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)

---

## Three Modes — No Server Required for the Core

| Mode | Server? | What it uses |
|------|---------|-------------|
| 🟢 **JSON Viewer** | ❌ None | `@docling/docling-core` + `@docling/docling-components` — pure browser TypeScript |
| 🟢 **SDK Explorer** | ❌ None | Copy-ready code for all Docling TS packages |
| 🔵 **Live Conversion** | ✅ docling-serve | Express proxy → Python AI backend |

> **docling-ts** (the official IBM library) provides TypeScript types and web components for *consuming* pre-converted Docling JSON. It does **not** convert documents itself — that is done by the Python engine. You can produce JSON once with the CLI and then work entirely offline in TypeScript.

## Architecture

```mermaid
flowchart LR
    subgraph offline ["🟢 Offline Mode (No Server)"]
        FE["React UI"]
        core["@docling/docling-core\nTypeScript types + utilities"]
        comp["@docling/docling-components\ndocling-img · docling-table"]
        FE -- "FileReader(json)" --> core
        core --> comp
    end

    subgraph live ["🔵 Live Conversion Mode"]
        FE2["React UI"]
        API["Express API :3001"]
        DS["docling-serve :5001\n(Python AI)"]
        FE2 -- "POST /api/convert/file" --> API
        API --> DS
        DS -- "md/html/json/text" --> API
        API --> FE2
    end
```

## Workflow

```mermaid
sequenceDiagram
    participant U as User
    participant FE as React UI
    participant BE as Express API
    participant DS as docling-serve

    Note over U,FE: Offline path — no server
    U->>FE: Drop Docling JSON file
    FE->>FE: FileReader → JSON.parse
    FE->>FE: @docling/docling-core type-safe parse
    FE->>FE: <docling-img> / <docling-table> render

    Note over U,DS: Live conversion path
    U->>FE: Upload PDF / DOCX / URL
    FE->>BE: POST /api/convert/file (multipart)
    BE->>DS: POST /v1/convert/file
    DS-->>BE: md_content · html_content · json_content
    BE-->>FE: Conversion result + saved file paths
```

## Prerequisites

| Tool | Notes |
|------|-------|
| Node.js ≥ 18 | Always required |
| Podman | Only for Live Conversion mode |
| docling-serve | Only for Live Conversion mode |

## Quick Start

```bash
# 1. Configure
cp .env.example .env

# 2. Start the app (offline features work immediately)
./scripts/start.sh
# → http://localhost:3000

# 3. (Optional) Start docling-serve for live conversion
podman run -p 5001:5001 \
  -e DOCLING_SERVE_ENABLE_UI=1 \
  quay.io/docling-project/docling-serve
```

## JSON Viewer — Offline Demo

No server needed. Produce a Docling JSON with the Python CLI:

```bash
pip install docling
docling convert document.pdf --to json
# → docling_output/document.json
```

Then drop `document.json` onto the **JSON Viewer** page. Or use the included sample:
`input/sample-docling.json`

## Project Structure

```
docling-ts-test/
├── src/
│   ├── server/                   # Express API (optional proxy)
│   │   └── routes/               convert · health · doclingInfo
│   ├── client/
│   │   └── src/
│   │       ├── pages/
│   │       │   ├── JsonViewerPage.tsx  ← NEW: offline docling-ts demo
│   │       │   ├── HomePage.tsx        ← updated: 3-mode overview
│   │       │   ├── ConvertPage.tsx     ← live file upload
│   │       │   ├── UrlConvertPage.tsx  ← live URL convert
│   │       │   ├── ComponentsPage.tsx  ← SDK code explorer
│   │       │   └── HealthPage.tsx      ← system status
│   │       ├── components/
│   │       │   └── ResultViewer.tsx
│   │       └── types/
│   │           └── docling.d.ts        ← JSX types for web components
│   └── tests/test.ts             # 11 tests (offline + live suites)
├── input/
│   ├── sample-document.md        # For live conversion testing
│   └── sample-docling.json       ← drop in JSON Viewer (offline demo)
├── scripts/start.sh · stop.sh
├── Docs/Quickstart.md · Architecture.md
└── README.md
```

## NPM Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Backend + frontend watch mode (concurrently) |
| `npm test` | 11 tests — Suites 1–3 always run offline; Suite 4 auto-skips if no docling-serve |
| `npm run build` | Production build (server + client) |
| `npm run dev:server` | Backend only (`tsx watch`) |
| `npm run dev:client` | Frontend only (Vite HMR) |

## Key Dependencies

| Package | Version | Role |
|---------|---------|------|
| `@docling/docling-core` | `^0.0.7` | TypeScript types + `iterateDocumentItems` / `isDocling` utilities |
| `@docling/docling-components` | `^0.0.7` | `<docling-img>` / `<docling-table>` web components |
| `react` + `vite` | 18 / 5 | Frontend SPA |
| `express` | 4 | Backend API proxy |
| `multer` + `axios` | — | File upload + HTTP forwarding |
| `react-dropzone` | 14 | Drag-and-drop file zones |

## License

MIT — see [LICENSE](LICENSE).
Built on [Docling](https://github.com/docling-project/docling) by IBM Research, licensed under MIT.
