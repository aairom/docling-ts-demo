import { useState, useCallback } from 'react'
import { useDropzone } from 'react-dropzone'
import axios from 'axios'
import { FileText, Upload } from 'lucide-react'
import ResultViewer from '../components/ResultViewer'

interface ConversionResult {
  success: boolean
  filename: string
  status: string
  processing_time: number
  document: {
    filename: string
    md_content?: string
    html_content?: string
    text_content?: string
    json_content?: unknown
  }
  savedFiles?: Record<string, string>
}

const FORMAT_OPTIONS = ['md', 'html', 'json', 'text']

const ACCEPTED_TYPES: Record<string, string[]> = {
  'application/pdf': ['.pdf'],
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document': ['.docx'],
  'application/vnd.openxmlformats-officedocument.presentationml.presentation': ['.pptx'],
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet': ['.xlsx'],
  'text/html': ['.html', '.htm'],
  'text/plain': ['.txt', '.md'],
  'image/png': ['.png'],
  'image/jpeg': ['.jpg', '.jpeg'],
  'image/tiff': ['.tiff', '.tif'],
}

export default function ConvertPage() {
  const [file, setFile] = useState<File | null>(null)
  const [formats, setFormats] = useState<string[]>(['md', 'json'])
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState<ConversionResult | null>(null)
  const [error, setError] = useState<string | null>(null)

  const onDrop = useCallback((accepted: File[]) => {
    if (accepted.length > 0) {
      setFile(accepted[0])
      setResult(null)
      setError(null)
    }
  }, [])

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: ACCEPTED_TYPES,
    maxSize: 50 * 1024 * 1024,
    multiple: false,
  })

  const toggleFormat = (f: string) => {
    setFormats(prev => prev.includes(f) ? prev.filter(x => x !== f) : [...prev, f])
  }

  const convert = async () => {
    if (!file) return
    setLoading(true)
    setResult(null)
    setError(null)

    const formData = new FormData()
    formData.append('file', file)
    formData.append('formats', JSON.stringify(formats))

    try {
      const res = await axios.post<ConversionResult>('/api/convert/file', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
        timeout: 300000,
      })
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
        <h1 className="page-title">
          <FileText size={20} style={{ verticalAlign: 'middle', marginRight: 8 }} />
          File Conversion
        </h1>
        <p className="page-desc">
          Upload a document — PDF, DOCX, PPTX, XLSX, HTML, or image — and Docling converts it into
          structured output formats.
        </p>
      </div>

      <div className="card">
        <div className="card-title">1. Upload Document</div>
        <div {...getRootProps()} className={`dropzone${isDragActive ? ' active' : ''}`}>
          <input {...getInputProps()} />
          <div className="dropzone-icon">📁</div>
          {file ? (
            <div>
              <div className="file-chip">
                <FileText size={13} /> {file.name} ({(file.size / 1024).toFixed(1)} KB)
              </div>
              <div className="dropzone-hint" style={{ marginTop: 8 }}>Drop another file to replace</div>
            </div>
          ) : (
            <>
              <div className="dropzone-text">
                <strong>Drop your file here</strong> or click to browse
              </div>
              <div className="dropzone-hint">PDF, DOCX, PPTX, XLSX, HTML, PNG, JPEG · Max 50 MB</div>
            </>
          )}
        </div>
      </div>

      <div className="card">
        <div className="card-title">2. Choose Output Formats</div>
        <div className="checkbox-group">
          {FORMAT_OPTIONS.map(f => (
            <label key={f} className="checkbox-label">
              <input type="checkbox" checked={formats.includes(f)} onChange={() => toggleFormat(f)} />
              {f === 'md' ? 'Markdown' : f === 'html' ? 'HTML' : f === 'json' ? 'JSON' : 'Plain Text'}
            </label>
          ))}
        </div>
      </div>

      <div className="card">
        <div className="card-title">3. Convert</div>
        <button
          className="btn btn-primary"
          onClick={convert}
          disabled={loading || !file || formats.length === 0}
          style={{ minWidth: 140 }}
        >
          {loading
            ? <><span className="spinner" style={{ width: 14, height: 14 }} /> Converting…</>
            : <><Upload size={14} /> Start Conversion</>
          }
        </button>
        {!file && <span style={{ marginLeft: 12, fontSize: 12, color: 'var(--muted)' }}>Upload a file first</span>}
      </div>

      {loading && (
        <div className="card" style={{ textAlign: 'center', padding: 32 }}>
          <div className="spinner" style={{ width: 32, height: 32, margin: '0 auto 12px' }} />
          <div style={{ color: 'var(--muted)' }}>Sending to Docling Serve for processing…</div>
          <div style={{ fontSize: 12, color: 'var(--muted)', marginTop: 6 }}>
            First run may take longer as AI models load. Grab a coffee ☕
          </div>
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
            Make sure docling-serve is running. Check the <a href="/health">Health page</a> for status.
          </div>
        </div>
      )}

      {result && !loading && (
        <>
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
              <div className="stat-label">Input File</div>
              <div style={{ fontSize: 12, marginTop: 4, fontFamily: 'var(--mono)', color: 'var(--muted)', wordBreak: 'break-all' }}>
                {result.filename}
              </div>
            </div>
          </div>
          <ResultViewer document={result.document} savedFiles={result.savedFiles} />
        </>
      )}
    </div>
  )
}
