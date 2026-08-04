# Architecture

## System Architecture — Three Modes

```mermaid
flowchart TB
    subgraph Browser["Browser (port 3000)"]
        UI["React + Vite SPA"]
        jsonViewer["🟢 JSON Viewer\n(offline)"]
        sdkExplorer["🟢 SDK Explorer\n(offline)"]
        fileConvert["🔵 File Convert\n(live)"]
        urlConvert["🔵 URL Convert\n(live)"]
    end

    subgraph OfflineLibs["🟢 Offline — No Server"]
        dcore["@docling/docling-core\nTypeScript types\niterateDocumentItems\nisDocling type guards"]
        dcomp["@docling/docling-components\n<docling-img>\n<docling-table>"]
    end

    subgraph API["🔵 Express API (port 3001)"]
        routes["/api/convert/file\n/api/convert/url\n/api/health"]
    end

    subgraph Docling["🔵 docling-serve (port 5001)"]
        rest["REST API v1"]
        ai["AI Pipeline\nLayout · Tables · OCR"]
        rest --> ai
    end

    jsonViewer -- "FileReader JSON" --> dcore
    dcore --> dcomp
    fileConvert --> API
    urlConvert --> API
    API --> Docling
```

---

## Offline Data Flow (JSON Viewer)

```mermaid
sequenceDiagram
    participant U as User
    participant FE as React UI
    participant DC as @docling/docling-core
    participant WC as @docling/docling-components

    U->>FE: Drop .json file onto JSON Viewer
    FE->>FE: FileReader.readAsText()
    FE->>DC: JSON.parse → DoclingDocument type
    DC->>DC: iterateDocumentItems()
    DC->>DC: isDocling.TextItem / TableItem / PictureItem
    FE->>FE: Build stats + item tree from typed document
    FE->>WC: el.src = parsedDoc (set programmatically)
    WC->>U: Render <docling-img> page overlays
    WC->>U: Render <docling-table> item table

    Note over U,WC: Zero server calls — entirely in-browser
```

---

## Live Conversion Data Flow

```mermaid
sequenceDiagram
    participant U as User
    participant FE as React UI (:3000)
    participant BE as Express API (:3001)
    participant DS as docling-serve (:5001)
    participant FS as output/ folder

    U->>FE: Drop file / enter URL
    FE->>BE: POST /api/convert/file or /api/convert/url
    BE->>DS: POST /v1/convert/file (forwarded)
    DS-->>BE: {md_content, html_content, json_content, text_content}
    BE->>FS: Write timestamped .md / .html / .json
    BE-->>FE: Full result JSON + savedFiles paths
    FE-->>U: Tabbed viewer (MD · HTML · JSON · Text)
```

---

## Package Dependency Map

```mermaid
graph LR
    subgraph This["This App"]
        server["Express Backend"]
        client["React Frontend"]
        tests["Integration Tests"]
    end

    subgraph DoclingTS["docling-ts Ecosystem (official)"]
        dcore["@docling/docling-core\nv0.x — TypeScript types"]
        dcomp["@docling/docling-components\nv0.x — Web components"]
    end

    subgraph PythonBackend["Python Backend (optional)"]
        dserve["docling-serve\nFastAPI REST"]
        dlib["docling Python library\nAI models"]
        dserve --> dlib
    end

    client -- "import types" --> dcore
    client -- "import web components" --> dcomp
    server -- "HTTP proxy" --> dserve
```

---

## Mode Decision Tree

```mermaid
flowchart TD
    Q1{Have a Docling JSON?}
    Q1 -- Yes --> A1[🟢 Drop into JSON Viewer\nNo server needed\nInstant results]
    Q1 -- No --> Q2{Have Python / pip?}
    Q2 -- Yes --> A2[Run: docling convert doc.pdf --to json\nThen use JSON Viewer]
    Q2 -- No --> Q3{Have Podman / Docker?}
    Q3 -- Yes --> A3[🔵 Start docling-serve container\nUse File Convert or URL Convert]
    Q3 -- No --> A4[pip install docling\nor use the SDK Explorer\nto learn the APIs]
```

---

## Component Table

| Layer | Technology | Server Required |
|-------|-----------|-----------------|
| JSON Viewer | React + `@docling/docling-core` + `@docling/docling-components` | ❌ No |
| SDK Explorer | React (static code examples) | ❌ No |
| File Convert | React → Express → docling-serve | ✅ Yes |
| URL Convert | React → Express → docling-serve | ✅ Yes |
| Health Check | React → Express → docling-serve ping | ❌ (works without) |
