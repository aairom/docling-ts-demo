import { useState } from 'react'
import axios from 'axios'
import { Globe } from 'lucide-react'
import ResultViewer from '../components/ResultViewer'

interface ConversionResult {
  success: boolean
  url: string
  status: string
  processing_time: number
  document: {
    filename: string
    md_content?: string
    html_content?: string
    text_content?: string
    json_content?: unknown
  }
}

const SAMPLE_URLS = [
  { label: 'ArXiv Paper (PDF)', url: 'https://arxiv.org/pdf/2501.17887' },
  { label: 'IBM Research Paper', url: 'https://arxiv.org/pdf/2408.09869' },
]

const FORMAT_OPTIONS = ['md', 'html', 'json', 'text']

export default function UrlConvertPage() {
  const [url, setUrl] = useState('')
  const [formats, setFormats] = useState<string[]>(['md', 'json'])
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState<ConversionResult | null>(null)
  const [error, setError] = useState<string | null>(null)

  const toggleFormat = (f: string) => {
    setFormats(prev => prev.includes(f) ? prev.filter(x => x !== f) : [...prev, f])
  }

  const convert = async () => {
    if (!url.trim()) return
    setLoading(true)
    setResult(null)
    setError(null)
    try {
      const res = await axios.post<ConversionResult>('/api/convert/url', { url, formats })
      setResult(res.data)
    } catch (err) {
      if (axios.isAxiosError(err)) {
        setError(err.response?.data?.error || err.message)
      } else {
        setError('An unexpected error occurred')
      }
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="page">
      <div className="page-header">
        <h1 className="page-title"><Globe size={20} style={{ verticalAlign: 'middle', marginRight: 8 }} />URL Conversion</h1>
        <p className="page-desc">Convert a remotely hosted document by URL — Docling fetches and processes it directly.</p>
      </div>

      <div className="card">
        <div className="card-title">Document URL</div>
        <div className="form-group">
          <label className="form-label">URL</label>
          <div style={{ display: 'flex', gap: 8 }}>
            <input
              className="form-input"
              type="url"
              placeholder="https://example.com/document.pdf"
              value={url}
              onChange={e => setUrl(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && convert()}
            />
            <button className="btn btn-primary" onClick={convert} disabled={loading || !url.trim()}>
              {loading ? <span className="spinner" style={{ width: 14, height: 14 }} /> : <Globe size={14} />}
              Convert
            </button>
          </div>
        </div>

        <div className="form-group">
          <label className="form-label">Sample URLs</label>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            {SAMPLE_URLS.map(s => (
              <button key={s.url} className="btn btn-secondary" style={{ fontSize: 12 }} onClick={() => setUrl(s.url)}>
                {s.label}
              </button>
            ))}
          </div>
        </div>

        <div className="form-group">
          <label className="form-label">Output Formats</label>
          <div className="checkbox-group">
            {FORMAT_OPTIONS.map(f => (
              <label key={f} className="checkbox-label">
                <input type="checkbox" checked={formats.includes(f)} onChange={() => toggleFormat(f)} />
                {f.toUpperCase()}
              </label>
            ))}
          </div>
        </div>
      </div>

      {loading && (
        <div className="card" style={{ textAlign: 'center', padding: 32 }}>
          <div className="spinner" style={{ width: 32, height: 32, margin: '0 auto 12px' }} />
          <div style={{ color: 'var(--muted)' }}>Fetching and converting document…</div>
          <div style={{ fontSize: 12, color: 'var(--muted)', marginTop: 6 }}>Large documents may take up to a minute.</div>
          <div className="progress-bar-container" style={{ marginTop: 16, maxWidth: 300, margin: '16px auto 0' }}>
            <div className="progress-bar" />
          </div>
        </div>
      )}

      {error && (
        <div className="alert alert-danger">
          <span>❌</span>
          <div>
            <strong>Conversion failed:</strong> {error}
            <br /><br />
            Make sure docling-serve is running and the URL is publicly accessible.
          </div>
        </div>
      )}

      {result && (
        <div className="card">
          <div className="stat-row">
            <div className="stat-box">
              <div className="stat-label">Status</div>
              <div style={{ marginTop: 4 }}>
                <span className={`badge badge-${result.status === 'success' ? 'success' : 'warning'}`}>
                  {result.status}
                </span>
              </div>
            </div>
            <div className="stat-box">
              <div className="stat-label">Processing Time</div>
              <div className="stat-value">{result.processing_time?.toFixed(2) ?? '—'}s</div>
            </div>
            <div className="stat-box">
              <div className="stat-label">Filename</div>
              <div style={{ fontSize: 12, marginTop: 4, fontFamily: 'var(--mono)', color: 'var(--muted)', wordBreak: 'break-all' }}>
                {result.document?.filename || '—'}
              </div>
            </div>
          </div>
          <ResultViewer document={result.document} />
        </div>
      )}
    </div>
  )
}
