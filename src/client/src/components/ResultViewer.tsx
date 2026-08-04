import { useState } from 'react'
import { Copy, Check } from 'lucide-react'

interface DocResult {
  filename?: string
  md_content?: string | null
  html_content?: string | null
  text_content?: string | null
  json_content?: unknown | null
}

interface Props {
  document: DocResult
  savedFiles?: Record<string, string>
}

type Tab = 'markdown' | 'html' | 'text' | 'json'

export default function ResultViewer({ document: doc, savedFiles }: Props) {
  const [activeTab, setActiveTab] = useState<Tab>('markdown')
  const [copied, setCopied] = useState(false)

  const tabs: { key: Tab; label: string; available: boolean }[] = [
    { key: 'markdown', label: 'Markdown', available: !!doc.md_content },
    { key: 'html',     label: 'HTML',     available: !!doc.html_content },
    { key: 'text',     label: 'Text',     available: !!doc.text_content },
    { key: 'json',     label: 'JSON',     available: !!doc.json_content },
  ]

  const activeContent = (() => {
    switch (activeTab) {
      case 'markdown': return doc.md_content || ''
      case 'html':     return doc.html_content || ''
      case 'text':     return doc.text_content || ''
      case 'json':     return JSON.stringify(doc.json_content, null, 2) || ''
    }
  })()

  const copy = async () => {
    await navigator.clipboard.writeText(activeContent)
    setCopied(true)
    setTimeout(() => setCopied(false), 1500)
  }

  return (
    <div className="result-panel">
      <div className="result-header">
        <div className="result-header-left">
          <span style={{ fontSize: 13, fontWeight: 600, color: 'var(--text)' }}>
            Conversion Output
          </span>
          {doc.filename && (
            <span className="badge badge-info">{doc.filename}</span>
          )}
        </div>
        <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
          {savedFiles && Object.entries(savedFiles).map(([fmt, path]) => (
            <a key={fmt} href={path} download className="btn btn-secondary" style={{ padding: '4px 10px', fontSize: 11 }}>
              ↓ {fmt}
            </a>
          ))}
          <button className="btn btn-secondary" style={{ padding: '4px 10px' }} onClick={copy}>
            {copied ? <Check size={13} /> : <Copy size={13} />}
          </button>
        </div>
      </div>

      <div className="result-body">
        <div className="tabs">
          {tabs.map(t => t.available && (
            <div
              key={t.key}
              className={`tab${activeTab === t.key ? ' active' : ''}`}
              onClick={() => setActiveTab(t.key)}
            >
              {t.label}
            </div>
          ))}
        </div>

        {activeTab === 'html' ? (
          <div>
            <div
              className="prose-content"
              style={{ padding: '8px 0', maxHeight: 500, overflowY: 'auto' }}
              dangerouslySetInnerHTML={{ __html: doc.html_content || '' }}
            />
            <details style={{ marginTop: 12 }}>
              <summary style={{ fontSize: 12, color: 'var(--muted)', cursor: 'pointer' }}>View raw HTML source</summary>
              <pre className="code-block" style={{ marginTop: 8 }}>{doc.html_content}</pre>
            </details>
          </div>
        ) : (
          <pre className="code-block">{activeContent || '(no content)'}</pre>
        )}
      </div>
    </div>
  )
}
