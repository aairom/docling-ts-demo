import { useState } from 'react'
import { Zap } from 'lucide-react'

type Demo = 'docling-img' | 'docling-table' | 'docling-core' | 'sdk'

const COMPONENT_DEMOS: Record<Demo, { title: string; desc: string; code: string; live?: boolean }> = {
  'docling-img': {
    title: 'docling-img',
    desc: 'Displays a Docling JSON document as page images with bounding boxes overlaid on each document item.',
    code: `<!-- Install -->
npm i @docling/docling-components

<!-- Import at app root -->
import '@docling/docling-components'

<!-- Basic usage: point to a JSON file -->
<docling-img src="conversion.json"></docling-img>

<!-- With page numbers -->
<docling-img src="conversion.json" pagenumbers></docling-img>

<!-- Filter to show only pictures -->
<docling-img src="conversion.json" items="#/pictures"></docling-img>

<!-- Tooltip on hover -->
<docling-img src="conversion.json">
  <docling-tooltip></docling-tooltip>
</docling-img>

<!-- Overlay content directly on items -->
<docling-img src="conversion.json">
  <docling-overlay></docling-overlay>
</docling-img>

<!-- Trim pages with no selection + dimmed backdrop -->
<docling-img
  src="conversion.json"
  items="#/tables"
  trim="pages"
  backdrop
></docling-img>`,
  },
  'docling-table': {
    title: 'docling-table',
    desc: 'Renders Docling output as a structured table with columns for item content, type, and provenance image.',
    code: `<!-- Basic usage -->
<docling-table src="conversion.json"></docling-table>

<!-- Custom columns: text + provenance image -->
<docling-table src="conversion.json">
  <docling-column>
    <docling-item-text></docling-item-text>
    <docling-item-table></docling-item-table>
  </docling-column>
  <docling-column>
    <docling-item-provenance></docling-item-provenance>
  </docling-column>
</docling-table>

<!-- Crop and show a single table element -->
<docling-table src="conversion.json" items="#/tables/2">
  <docling-column>
    <docling-item-provenance></docling-item-provenance>
  </docling-column>
</docling-table>`,
  },
  'docling-core': {
    title: '@docling/docling-core (TypeScript)',
    desc: 'Type definitions and utility functions that mirror the Python Docling Core library — use to iterate, discriminate, and process DoclingDocument objects.',
    code: `// Install
npm i @docling/docling-core

// Fetch a pre-converted JSON
import { type DoclingDocument } from '@docling/docling-core'

async function fetchDoc(url: string): Promise<DoclingDocument> {
  const res = await fetch(url)
  return (await res.json()) as DoclingDocument
}

// Iterate all items with type discrimination
import { iterateDocumentItems, isDocling } from '@docling/docling-core'

const doc = await fetchDoc('https://your-host/conversion.json')

for (const [item, level] of iterateDocumentItems(doc)) {
  if (isDocling.TextItem(item)) {
    console.log('TEXT:', item.text)
  } else if (isDocling.TableItem(item)) {
    console.log('TABLE cells:', item.data.grid.length)
  } else if (isDocling.PictureItem(item)) {
    console.log('PICTURE at page:', item.prov?.[0]?.page_no)
  } else if (isDocling.SectionHeaderItem(item)) {
    console.log('HEADER (level', level, '):', item.text)
  }
}`,
  },
  sdk: {
    title: 'docling-sdk (API Client)',
    desc: 'The community-built docling-sdk wraps docling-serve with a type-safe TypeScript/JavaScript API client supporting sync, async, streaming, chunking, and S3.',
    code: `// Install
npm i docling-sdk

// ─── API Client (requires docling-serve) ───────────────────────────
import { readFile } from 'node:fs/promises'
import { Docling } from 'docling-sdk'

const client = new Docling({
  api: {
    baseUrl: process.env.DOCLING_SERVE_URL ?? 'http://localhost:5001',
    timeout: 180000,
    retries: 3,
  },
})

// Health check
const health = await client.health()
console.log('Status:', health.status)

// Convert to Markdown
const buf = await readFile('./document.pdf')
const md = await client.toMarkdown(buf, 'document.pdf')
console.log(md.document.md_content)

// Convert to HTML + JSON in one call
const result = await client.convert(buf, 'document.pdf', {
  to_formats: ['html', 'json'],
  do_table_structure: true,
})
console.log(result.document.html_content)

// Safe result pattern (no throws)
const safe = await client.safeConvert(buf, 'document.pdf')
if (safe.success) {
  console.log(safe.data.document.md_content)
} else {
  console.error(safe.error.message)
}

// Async with progress + ZIP download
const task = await client.convertFileAsync({
  files: buf,
  filename: 'document.pdf',
  to_formats: ['md', 'json'],
})
task.on('progress', s => console.log(s.task_status, s.task_position))
await task.waitForCompletion()
const zip = await client.getTaskResultFile(task.taskId)

// Document chunking (for RAG pipelines)
const chunks = await client.chunkHybridSync(buf, 'document.pdf', {
  chunking_max_tokens: 200,
})
chunks.forEach(c => console.log(c.text))`,
  },
}

export default function ComponentsPage() {
  const [active, setActive] = useState<Demo>('docling-img')
  const demo = COMPONENT_DEMOS[active]

  return (
    <div className="page">
      <div className="page-header">
        <h1 className="page-title">
          <Zap size={20} style={{ verticalAlign: 'middle', marginRight: 8 }} />
          Docling TS Components & SDK
        </h1>
        <p className="page-desc">
          Explore the TypeScript/JavaScript libraries: web components for rendering Docling output and the type-safe API SDK.
        </p>
      </div>

      <div className="tabs" style={{ borderBottom: '1px solid var(--border)', marginBottom: 20 }}>
        {(Object.keys(COMPONENT_DEMOS) as Demo[]).map(key => (
          <div
            key={key}
            className={`tab${active === key ? ' active' : ''}`}
            onClick={() => setActive(key)}
          >
            {COMPONENT_DEMOS[key].title.split(' ')[0]}
          </div>
        ))}
      </div>

      <div className="card">
        <div className="card-title">{demo.title}</div>
        <p style={{ fontSize: 13, color: 'var(--muted)', marginBottom: 16 }}>{demo.desc}</p>
        <pre className="code-block">{demo.code}</pre>
      </div>

      <div className="card">
        <div className="card-title">📦 NPM Packages</div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {[
            { pkg: '@docling/docling-components', desc: 'Web components for displaying Docling JSON output (docling-img, docling-table)', url: 'https://www.npmjs.com/package/@docling/docling-components' },
            { pkg: '@docling/docling-core', desc: 'TypeScript type definitions and utility functions mirroring docling-core Python library', url: 'https://github.com/docling-project/docling-ts/tree/main/docling-core' },
            { pkg: 'docling-sdk', desc: 'Community TypeScript SDK — API, CLI, and Web clients for docling-serve', url: 'https://github.com/btwld/docling-sdk' },
          ].map(p => (
            <div key={p.pkg} style={{ padding: '12px', background: 'var(--surface2)', border: '1px solid var(--border)', borderRadius: 8 }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <code style={{ color: 'var(--accent)', fontSize: 13 }}>{p.pkg}</code>
                <a href={p.url} target="_blank" rel="noreferrer" style={{ fontSize: 12 }}>↗ View</a>
              </div>
              <div style={{ fontSize: 12, color: 'var(--muted)', marginTop: 4 }}>{p.desc}</div>
            </div>
          ))}
        </div>
      </div>

      <div className="card">
        <div className="card-title">🚀 docling-serve Container</div>
        <p style={{ fontSize: 13, color: 'var(--muted)', marginBottom: 12 }}>
          All API-based features require a running docling-serve instance. Start it with Podman (as configured on this machine):
        </p>
        <pre className="code-block">{`# CPU (arm64/amd64) — includes built-in Gradio UI at /ui
podman run -p 5001:5001 \\
  -e DOCLING_SERVE_ENABLE_UI=1 \\
  quay.io/docling-project/docling-serve

# With API key protection
podman run -p 5001:5001 \\
  -e DOCLING_SERVE_ENABLE_UI=1 \\
  -e DOCLING_SERVE_API_KEY=mysecret \\
  quay.io/docling-project/docling-serve

# Verify it's running
curl http://localhost:5001/health
# → {"status":"ok"}`}</pre>
      </div>
    </div>
  )
}
