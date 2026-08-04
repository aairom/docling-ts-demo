import { useEffect, useState } from 'react'
import axios from 'axios'
import { RefreshCw } from 'lucide-react'

interface HealthData {
  server: string
  docling: {
    url: string
    status: string
    message?: string
    raw?: unknown
  }
}

export default function HealthPage() {
  const [data, setData] = useState<HealthData | null>(null)
  const [loading, setLoading] = useState(true)
  const [lastChecked, setLastChecked] = useState<Date | null>(null)

  const check = async () => {
    setLoading(true)
    try {
      const res = await axios.get<HealthData>('/api/health')
      setData(res.data)
    } catch {
      setData({ server: 'error', docling: { url: '', status: 'error' } })
    } finally {
      setLoading(false)
      setLastChecked(new Date())
    }
  }

  useEffect(() => { check() }, [])

  const doclingOk = data?.docling?.status === 'ok'

  return (
    <div className="page">
      <div className="page-header">
        <h1 className="page-title">System Health</h1>
        <p className="page-desc">Live status of the demo backend and docling-serve instance.</p>
      </div>

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
        {lastChecked && (
          <span style={{ fontSize: 12, color: 'var(--muted)' }}>
            Last checked: {lastChecked.toLocaleTimeString()}
          </span>
        )}
        <button className="btn btn-secondary" onClick={check} disabled={loading}>
          <RefreshCw size={13} className={loading ? 'spin' : ''} /> Refresh
        </button>
      </div>

      {loading ? (
        <div style={{ padding: 40, textAlign: 'center' }}><div className="spinner" /></div>
      ) : (
        <>
          <div className="stat-row">
            <div className="stat-box">
              <div className="stat-label">Express API</div>
              <div className="stat-value" style={{ color: 'var(--success)', fontSize: 16 }}>
                {data?.server === 'ok' ? '✓ Online' : '✗ Error'}
              </div>
            </div>
            <div className="stat-box">
              <div className="stat-label">Docling Serve</div>
              <div className="stat-value" style={{ color: doclingOk ? 'var(--success)' : 'var(--danger)', fontSize: 16 }}>
                {doclingOk ? '✓ Online' : '✗ Offline'}
              </div>
            </div>
            <div className="stat-box">
              <div className="stat-label">Docling URL</div>
              <div style={{ fontSize: 12, marginTop: 4, fontFamily: 'var(--mono)', color: 'var(--muted)' }}>
                {data?.docling?.url || '—'}
              </div>
            </div>
          </div>

          {!doclingOk && (
            <div className="alert alert-warning">
              <span>⚠️</span>
              <div>
                <strong>Docling Serve is not reachable.</strong>
                <br />
                {data?.docling?.message}
                <br /><br />
                <strong>Quick start (Podman):</strong>
                <pre className="code-block" style={{ marginTop: 8 }}>
{`podman run -p 5001:5001 \\
  -e DOCLING_SERVE_ENABLE_UI=1 \\
  quay.io/docling-project/docling-serve`}
                </pre>
              </div>
            </div>
          )}

          {doclingOk && (
            <div className="alert alert-success">
              ✅ All systems operational. You can use the <strong>File Convert</strong> and <strong>URL Convert</strong> pages.
            </div>
          )}

          <div className="card">
            <div className="card-title">Raw API Response</div>
            <pre className="code-block">{JSON.stringify(data, null, 2)}</pre>
          </div>
        </>
      )}
    </div>
  )
}
