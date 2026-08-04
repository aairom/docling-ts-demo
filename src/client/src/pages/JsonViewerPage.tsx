/**
 * JsonViewerPage — pure offline Docling-TS demonstration.
 *
 * NO docling-serve required.
 * Uses @docling/docling-core to parse a DoclingDocument JSON file,
 * and @docling/docling-components web components to render it visually.
 */
import { useState, useCallback, useEffect, useRef } from 'react'
import { useDropzone } from 'react-dropzone'
import { Package } from 'lucide-react'

// Real imports from @docling/docling-core
import {
  type DoclingDocument,
  type SectionHeaderItem,
  type TextItem,
  type TableItem,
  type PageItem,
  iterateDocumentItems,
  isDocling,
} from '@docling/docling-core'

// ─── Analyse helpers ─────────────────────────────────────────────────────────

interface DocStats {
  pages: PageItem[]
  headers: SectionHeaderItem[]
  textItems: TextItem[]
  tables: TableItem[]
  pictureCount: number
  totalItems: number
}

function analyseDocument(doc: DoclingDocument): DocStats {
  const pages = doc.pages ? Object.values(doc.pages) : []
  const headers: SectionHeaderItem[] = []
  const textItems: TextItem[] = []
  const tables: TableItem[] = []
  let pictureCount = 0
  let totalItems = 0

  for (const [item] of iterateDocumentItems(doc)) {
    totalItems++
    if (isDocling.SectionHeaderItem(item)) headers.push(item)
    else if (isDocling.TextItem(item))     textItems.push(item)
    else if (isDocling.TableItem(item))    tables.push(item)
    else if (isDocling.PictureItem(item))  pictureCount++
  }

  return { pages, headers, textItems, tables, pictureCount, totalItems }
}

// ─── docling-img web component wrapper ───────────────────────────────────────

function DoclingImgViewer({ doc }: { doc: DoclingDocument }) {
  const ref = useRef<HTMLElement>(null)

  useEffect(() => {
    if (ref.current) {
      // The web component accepts a parsed DoclingDocument object on `.src`
      ;(ref.current as unknown as { src: unknown }).src = doc
    }
  }, [doc])

  return (
    <div style={{ minHeight: 120, background: 'var(--bg)', borderRadius: 8, overflow: 'auto', padding: 8 }}>
      <docling-img ref={ref} pagenumbers="" style={{ display: 'block', width: '100%' }} />
    </div>
  )
}

// ─── docling-table web component wrapper ─────────────────────────────────────

function DoclingTableViewer({ doc }: { doc: DoclingDocument }) {
  const ref = useRef<HTMLElement>(null)

  useEffect(() => {
    if (ref.current) {
      ;(ref.current as unknown as { src: unknown }).src = doc
    }
  }, [doc])

  return (
    <div style={{ minHeight: 80, background: 'var(--bg)', borderRadius: 8, overflow: 'auto', padding: 8 }}>
      <docling-table ref={ref} style={{ display: 'block', width: '100%' }} />
    </div>
  )
}

// ─── Page ─────────────────────────────────────────────────────────────────────

type ViewTab = 'stats' | 'tree' | 'docling-img' | 'docling-table' | 'raw-json'

export default function JsonViewerPage() {
  const [doc, setDoc] = useState<DoclingDocument | null>(null)
  const [filename, setFilename] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [activeTab, setActiveTab] = useState<ViewTab>('stats')
  const [componentsLoaded, setComponentsLoaded] = useState(false)

  // Lazy-load @docling/docling-components — registers custom elements globally
  useEffect(() => {
    import('@docling/docling-components')
      .then(() => setComponentsLoaded(true))
      .catch(() => setComponentsLoaded(false))
  }, [])

  const onDrop = useCallback((accepted: File[]) => {
    const file = accepted[0]
    if (!file) return
    setError(null)
    const reader = new FileReader()
    reader.onload = (e) => {
      try {
        const parsed = JSON.parse(e.target?.result as string) as DoclingDocument
        if (typeof parsed !== 'object' || parsed === null) throw new Error('Not a JSON object')
        setDoc(parsed)
        setFilename(file.name)
        setActiveTab('stats')
      } catch {
        setError('Could not parse file as a Docling JSON document. Make sure it was produced by docling or docling-serve.')
      }
    }
    reader.readAsText(file)
  }, [])

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { 'application/json': ['.json'] },
    multiple: false,
  })

  const stats: DocStats | null = doc ? analyseDocument(doc) : null

  const TABS: { key: ViewTab; label: string }[] = [
    { key: 'stats',         label: '📊 Document Stats'  },
    { key: 'tree',          label: '🌳 Item Tree'        },
    { key: 'docling-img',   label: '🖼 docling-img'     },
    { key: 'docling-table', label: '📋 docling-table'   },
    { key: 'raw-json',      label: '{ } Raw JSON'        },
  ]

  return (
    <div className="page">
      {/* Header */}
      <div className="page-header">
        <span className="badge badge-success" style={{ fontSize: 12, padding: '3px 10px' }}>
          🟢 No Server Required
        </span>
        <h1 className="page-title" style={{ marginTop: 8 }}>
          <Package size={20} style={{ verticalAlign: 'middle', marginRight: 8 }} />
          Docling JSON Viewer
        </h1>
        <p className="page-desc">
          Load a pre-converted Docling <code>.json</code> file directly in the browser.
          Uses <strong>@docling/docling-core</strong> type utilities and{' '}
          <strong>@docling/docling-components</strong> web components — no server, no conversion.
        </p>
      </div>

      {/* Offline callout */}
      <div className="alert alert-success">
        <span>✅</span>
        <span>
          This page works <strong>completely offline</strong> — no docling-serve required.
          Produce JSON once with the Python CLI:{' '}
          <code style={{ fontSize: 11, background: 'rgba(0,0,0,0.3)', padding: '1px 6px', borderRadius: 4 }}>
            pip install docling &amp;&amp; docling convert my.pdf --to json
          </code>
          {' '}or use the included sample at{' '}
          <code style={{ fontSize: 11, background: 'rgba(0,0,0,0.3)', padding: '1px 6px', borderRadius: 4 }}>
            input/sample-docling.json
          </code>.
        </span>
      </div>

      {/* Drop zone */}
      <div className="card">
        <div className="card-title">Load a Docling JSON file</div>
        <div {...getRootProps()} className={`dropzone${isDragActive ? ' active' : ''}`}>
          <input {...getInputProps()} />
          <div className="dropzone-icon">📂</div>
          {doc ? (
            <div>
              <div className="file-chip"><Package size={13} /> {filename}</div>
              <div className="dropzone-hint" style={{ marginTop: 8 }}>Drop another file to replace</div>
            </div>
          ) : (
            <>
              <div className="dropzone-text">
                <strong>Drop a Docling JSON file here</strong> or click to browse
              </div>
              <div className="dropzone-hint">Only <code>.json</code> files produced by Docling · Fully client-side</div>
            </>
          )}
        </div>
        {error && (
          <div className="alert alert-danger" style={{ marginTop: 12 }}>
            <span>❌</span> {error}
          </div>
        )}
      </div>

      {/* How to get JSON — shown only before a file is loaded */}
      {!doc && (
        <div className="card">
          <div className="card-title">How to get a Docling JSON</div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <div>
              <div style={{ fontWeight: 600, fontSize: 13, marginBottom: 8, color: 'var(--accent)' }}>
                Option 1 — Python CLI (offline)
              </div>
              <pre className="code-block">{`pip install docling

# Convert any document to JSON
docling convert document.pdf --to json

# Output: docling_output/document.json`}</pre>
            </div>
            <div>
              <div style={{ fontWeight: 600, fontSize: 13, marginBottom: 8, color: '#7c5cd8' }}>
                Option 2 — Use the sample file
              </div>
              <pre className="code-block">{`# A sample is included in the project:
input/sample-docling.json

# Drop it directly on the zone above.
# No Python or server needed.`}</pre>
            </div>
          </div>
        </div>
      )}

      {/* Results — tabbed viewer */}
      {doc && stats && (
        <>
          <div className="tabs" style={{ marginBottom: 0 }}>
            {TABS.map(t => (
              <div
                key={t.key}
                className={`tab${activeTab === t.key ? ' active' : ''}`}
                onClick={() => setActiveTab(t.key)}
              >
                {t.label}
              </div>
            ))}
          </div>

          <div style={{
            background: 'var(--surface)',
            border: '1px solid var(--border)',
            borderTop: 'none',
            borderRadius: '0 0 12px 12px',
            padding: 20,
            marginBottom: 20,
          }}>

            {/* ── STATS TAB ── */}
            {activeTab === 'stats' && (
              <>
                <div className="stat-row">
                  <div className="stat-box">
                    <div className="stat-label">Document Name</div>
                    <div style={{ fontSize: 13, color: 'var(--muted)', marginTop: 4, wordBreak: 'break-all' }}>
                      {doc.name ?? filename}
                    </div>
                  </div>
                  <div className="stat-box">
                    <div className="stat-label">Version</div>
                    <div style={{ fontSize: 13, color: 'var(--muted)', marginTop: 4 }}>{doc.version ?? '—'}</div>
                  </div>
                  <div className="stat-box">
                    <div className="stat-label">Pages</div>
                    <div className="stat-value">{stats.pages.length}</div>
                  </div>
                </div>
                <div className="stat-row">
                  <div className="stat-box">
                    <div className="stat-label">Total Items</div>
                    <div className="stat-value">{stats.totalItems}</div>
                  </div>
                  <div className="stat-box">
                    <div className="stat-label">Section Headers</div>
                    <div className="stat-value">{stats.headers.length}</div>
                  </div>
                  <div className="stat-box">
                    <div className="stat-label">Text Items</div>
                    <div className="stat-value">{stats.textItems.length}</div>
                  </div>
                  <div className="stat-box">
                    <div className="stat-label">Tables</div>
                    <div className="stat-value">{stats.tables.length}</div>
                  </div>
                  <div className="stat-box">
                    <div className="stat-label">Pictures</div>
                    <div className="stat-value">{stats.pictureCount}</div>
                  </div>
                </div>

                {stats.pages.length > 0 && (
                  <div>
                    <div style={{ fontWeight: 600, fontSize: 13, marginBottom: 10, marginTop: 8 }}>Pages</div>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                      {stats.pages.map(p => (
                        <div key={p.page_no} style={{
                          background: 'var(--surface2)', border: '1px solid var(--border)',
                          borderRadius: 6, padding: '6px 12px', fontSize: 12,
                        }}>
                          <span style={{ color: 'var(--accent)', fontWeight: 600 }}>p.{p.page_no}</span>
                          {p.size?.width && p.size?.height && (
                            <span style={{ color: 'var(--muted)', marginLeft: 6 }}>
                              {p.size.width}×{p.size.height}
                            </span>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </>
            )}

            {/* ── ITEM TREE TAB ── */}
            {activeTab === 'tree' && (
              <div>
                <p style={{ fontSize: 12, color: 'var(--muted)', marginBottom: 12 }}>
                  Items iterated via <code>iterateDocumentItems(doc)</code> from{' '}
                  <code>@docling/docling-core</code>, discriminated with <code>isDocling</code> type guards.
                </p>
                <div style={{ maxHeight: 500, overflowY: 'auto' }}>
                  {stats.headers.length > 0 && (
                    <div style={{ marginBottom: 12 }}>
                      <div style={{ color: 'var(--accent)', fontWeight: 600, marginBottom: 6, fontSize: 12, textTransform: 'uppercase' }}>
                        Section Headers
                      </div>
                      {stats.headers.map((h, i) => (
                        <div key={i} style={{
                          display: 'flex', gap: 10, padding: '4px 8px', borderRadius: 4,
                          background: 'rgba(88,166,255,0.06)', marginBottom: 3,
                        }}>
                          <span style={{ color: 'var(--muted)', fontSize: 11, minWidth: 80, fontFamily: 'var(--mono)' }}>
                            {h.self_ref}
                          </span>
                          <span style={{ fontSize: 13, color: 'var(--text)', fontWeight: 600 }}>{h.text}</span>
                        </div>
                      ))}
                    </div>
                  )}

                  {stats.textItems.slice(0, 30).map((t, i) => (
                    <div key={i} style={{
                      display: 'flex', gap: 10, padding: '3px 8px', borderRadius: 4, marginBottom: 2,
                    }}>
                      <span style={{ color: 'var(--muted)', fontSize: 11, minWidth: 80, fontFamily: 'var(--mono)', flexShrink: 0 }}>
                        {t.self_ref}
                      </span>
                      <span style={{ fontSize: 12, color: 'var(--muted)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        {t.text}
                      </span>
                    </div>
                  ))}
                  {stats.textItems.length > 30 && (
                    <div style={{ fontSize: 12, color: 'var(--muted)', padding: '4px 8px' }}>
                      … and {stats.textItems.length - 30} more text items
                    </div>
                  )}

                  {stats.tables.map((tbl, i) => (
                    <div key={i} style={{
                      display: 'flex', gap: 10, padding: '4px 8px', borderRadius: 4,
                      background: 'rgba(124,92,216,0.06)', marginBottom: 3,
                    }}>
                      <span style={{ color: 'var(--muted)', fontSize: 11, minWidth: 80, fontFamily: 'var(--mono)' }}>
                        {tbl.self_ref}
                      </span>
                      <span style={{ fontSize: 12, color: '#a37af0', fontWeight: 600 }}>
                        TABLE — {tbl.data.grid.length} rows × {tbl.data.grid[0]?.length ?? 0} cols
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* ── DOCLING-IMG TAB ── */}
            {activeTab === 'docling-img' && (
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 12 }}>
                  <code style={{ color: 'var(--accent)', fontSize: 13 }}>&lt;docling-img&gt;</code>
                  <span style={{ fontSize: 12, color: 'var(--muted)' }}>@docling/docling-components web component</span>
                  <span className={`badge badge-${componentsLoaded ? 'success' : 'warning'}`}>
                    {componentsLoaded ? 'loaded' : 'loading…'}
                  </span>
                </div>
                <p style={{ fontSize: 12, color: 'var(--muted)', marginBottom: 12 }}>
                  Renders document pages as images with bounding boxes overlaid on each item.
                  Requires page images embedded in the JSON (produced by full PDF conversion).
                  The sample JSON has no embedded images — the component renders an empty state here.
                </p>
                {componentsLoaded
                  ? <DoclingImgViewer doc={doc} />
                  : <div className="alert alert-warning"><span>⚠️</span> Loading @docling/docling-components…</div>
                }
              </div>
            )}

            {/* ── DOCLING-TABLE TAB ── */}
            {activeTab === 'docling-table' && (
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 12 }}>
                  <code style={{ color: 'var(--accent)', fontSize: 13 }}>&lt;docling-table&gt;</code>
                  <span style={{ fontSize: 12, color: 'var(--muted)' }}>@docling/docling-components web component</span>
                  <span className={`badge badge-${componentsLoaded ? 'success' : 'warning'}`}>
                    {componentsLoaded ? 'loaded' : 'loading…'}
                  </span>
                </div>
                <p style={{ fontSize: 12, color: 'var(--muted)', marginBottom: 12 }}>
                  Renders document items as a structured table with content and provenance columns.
                </p>
                {componentsLoaded
                  ? <DoclingTableViewer doc={doc} />
                  : <div className="alert alert-warning"><span>⚠️</span> Loading @docling/docling-components…</div>
                }
              </div>
            )}

            {/* ── RAW JSON TAB ── */}
            {activeTab === 'raw-json' && (
              <div>
                <p style={{ fontSize: 12, color: 'var(--muted)', marginBottom: 10 }}>
                  Full <code>DoclingDocument</code> — typed via <code>@docling/docling-core</code>
                </p>
                <pre className="code-block">{JSON.stringify(doc, null, 2)}</pre>
              </div>
            )}
          </div>
        </>
      )}

      {/* How it works */}
      <div className="card">
        <div className="card-title">⚙️ How This Works (No Server)</div>
        <pre className="code-block">{`// 1. Import real types from @docling/docling-core
import {
  type DoclingDocument,
  iterateDocumentItems,
  isDocling,
} from '@docling/docling-core'

// 2. Parse JSON from a FileReader — no fetch, no server call
const doc = JSON.parse(fileContent) as DoclingDocument

// 3. Iterate all items with type-safe discrimination
for (const [item] of iterateDocumentItems(doc)) {
  if (isDocling.SectionHeaderItem(item)) console.log('HEADER:', item.text)
  if (isDocling.TextItem(item))          console.log('TEXT:',   item.text)
  if (isDocling.TableItem(item))         console.log('TABLE:',  item.data.grid.length, 'rows')
  if (isDocling.PictureItem(item))       console.log('PICTURE at page', item.prov?.[0]?.page_no)
}

// 4. Render with @docling/docling-components (web components)
import '@docling/docling-components'   // registers custom elements globally
const el = document.querySelector('docling-img')
el.src = doc   // set parsed object directly — zero network calls`}</pre>
      </div>
    </div>
  )
}
