import { FileText, Globe, Zap, Database, Layers, Package } from 'lucide-react'
import { Link } from 'react-router-dom'

export default function HomePage() {
  return (
    <div className="page">
      <div className="page-header">
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 8 }}>
          <span style={{ fontSize: 40 }}>⚡</span>
          <div>
            <h1 className="page-title">Docling TS — Document Intelligence Demo</h1>
            <p className="page-desc">
              A full-stack demonstration of the Docling TypeScript ecosystem.
              The core libraries work entirely offline — docling-serve is an optional live-conversion feature.
            </p>
          </div>
        </div>
      </div>

      {/* Three modes */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 14, marginBottom: 24 }}>
        {/* Mode 1 */}
        <div className="mode-card mode-offline">
          <div className="mode-badge">🟢 No Server Needed</div>
          <div className="mode-title">JSON Viewer</div>
          <div className="mode-desc">
            Load a pre-converted Docling <code>.json</code> file directly in the browser.
            Uses <strong>@docling/docling-core</strong> TypeScript types to parse the
            <code>DoclingDocument</code> structure and <strong>@docling/docling-components</strong>
            web components to render it visually.
          </div>
          <Link to="/json-viewer" className="btn btn-mode-offline">Open JSON Viewer →</Link>
        </div>

        {/* Mode 2 */}
        <div className="mode-card mode-sdk">
          <div className="mode-badge">🟢 No Server Needed</div>
          <div className="mode-title">SDK Explorer</div>
          <div className="mode-desc">
            Browse copy-ready code examples for all three Docling TS packages:
            <code>@docling/docling-core</code>, <code>@docling/docling-components</code>,
            and the community <code>docling-sdk</code> API/CLI/Web clients.
          </div>
          <Link to="/components" className="btn btn-mode-sdk">Open SDK Explorer →</Link>
        </div>

        {/* Mode 3 */}
        <div className="mode-card mode-live">
          <div className="mode-badge">🔵 Requires docling-serve</div>
          <div className="mode-title">Live Conversion</div>
          <div className="mode-desc">
            Upload a PDF, DOCX, PPTX, XLSX, HTML, or image — or paste a URL — and convert
            it in real-time using a running <strong>docling-serve</strong> instance. Results
            are saved to <code>output/</code> as timestamped files.
          </div>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            <Link to="/convert"     className="btn btn-mode-live">File Upload →</Link>
            <Link to="/url-convert" className="btn btn-mode-live">URL →</Link>
          </div>
        </div>
      </div>

      {/* Architecture */}
      <div className="card">
        <div className="card-title">🏗️ Architecture — Three Modes</div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 12, padding: '4px 0' }}>
          {[
            { label: 'React Frontend', sub: 'Vite + TypeScript', icon: <Layers size={22}/>, color: '#58a6ff' },
            { label: 'Express API', sub: 'Node.js proxy (optional for live mode)', icon: <Database size={22}/>, color: '#7c5cd8' },
            { label: 'docling-serve', sub: 'Python AI backend (optional)', icon: <Zap size={22}/>, color: '#3fb950', optional: true },
          ].map((a) => (
            <div key={a.label} style={{ background: 'var(--surface2)', border: `1px solid ${a.optional ? 'rgba(63,185,80,0.3)' : 'var(--border)'}`, borderRadius: 10, padding: 16, position: 'relative' }}>
              {a.optional && <span className="badge badge-success" style={{ position: 'absolute', top: 8, right: 8, fontSize: 10 }}>optional</span>}
              <div style={{ color: a.color, marginBottom: 6 }}>{a.icon}</div>
              <div style={{ fontWeight: 600, fontSize: 13 }}>{a.label}</div>
              <div style={{ fontSize: 11, color: 'var(--muted)', marginTop: 2 }}>{a.sub}</div>
            </div>
          ))}
        </div>
        <div style={{ marginTop: 12, fontSize: 12, color: 'var(--muted)' }}>
          <strong>Offline path:</strong> Browser → @docling/docling-core + @docling/docling-components (pure TypeScript, no server)<br/>
          <strong>Live path:</strong> Browser → Express (port 3001) → docling-serve (port 5001)
        </div>
      </div>

      {/* What is docling-ts */}
      <div className="card">
        <div className="card-title"><Package size={15}/> What is docling-ts?</div>
        <p style={{ fontSize: 13, color: 'var(--muted)', lineHeight: 1.7, marginBottom: 12 }}>
          <strong style={{ color: 'var(--text)' }}>docling-ts</strong> is the official IBM TypeScript/JavaScript ecosystem for working
          with Docling's document output format. It does <em>not</em> convert documents itself —
          it provides the TypeScript layer to <em>consume</em> pre-converted Docling JSON.
        </p>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
          {[
            { pkg: '@docling/docling-core', desc: 'TypeScript type definitions + utility functions (iterateDocumentItems, isDocling type guards) mirroring the Python docling-core library.', badge: 'Types + Utils' },
            { pkg: '@docling/docling-components', desc: 'Web components for rendering Docling JSON in the browser: <docling-img> for page overlays, <docling-table> for item tables.', badge: 'Web Components' },
          ].map(p => (
            <div key={p.pkg} style={{ background: 'var(--surface2)', border: '1px solid var(--border)', borderRadius: 8, padding: 12 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 6 }}>
                <code style={{ color: 'var(--accent)', fontSize: 12 }}>{p.pkg}</code>
                <span className="badge badge-info" style={{ fontSize: 10 }}>{p.badge}</span>
              </div>
              <div style={{ fontSize: 12, color: 'var(--muted)' }}>{p.desc}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Quick nav */}
      <div className="card">
        <div className="card-title"><FileText size={15}/> Quick Start</div>
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          <Link to="/json-viewer"  className="btn btn-primary"><Package size={14}/> Load JSON (offline)</Link>
          <Link to="/convert"      className="btn btn-secondary"><FileText size={14}/> Upload File</Link>
          <Link to="/url-convert"  className="btn btn-secondary"><Globe size={14}/> Convert URL</Link>
          <Link to="/health"       className="btn btn-secondary">❤️ Health Check</Link>
        </div>
      </div>

      <div className="card">
        <div className="card-title">🔗 Resources</div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          {[
            { label: 'docling-ts — official TypeScript library', url: 'https://github.com/docling-project/docling-ts' },
            { label: '@docling/docling-core on npm', url: 'https://www.npmjs.com/package/@docling/docling-core' },
            { label: '@docling/docling-components on npm', url: 'https://www.npmjs.com/package/@docling/docling-components' },
            { label: 'docling-serve — REST API server (optional)', url: 'https://github.com/docling-project/docling-serve' },
            { label: 'Docling Documentation', url: 'https://docling-project.github.io/docling/' },
          ].map(r => (
            <a key={r.url} href={r.url} target="_blank" rel="noreferrer" style={{ fontSize: 13 }}>↗ {r.label}</a>
          ))}
        </div>
      </div>
    </div>
  )
}
