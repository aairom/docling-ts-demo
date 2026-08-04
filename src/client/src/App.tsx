import { BrowserRouter, Routes, Route, NavLink } from 'react-router-dom'
import { FileText, Zap, Globe, Info, Activity, Package } from 'lucide-react'
import HomePage from './pages/HomePage'
import ConvertPage from './pages/ConvertPage'
import UrlConvertPage from './pages/UrlConvertPage'
import ComponentsPage from './pages/ComponentsPage'
import HealthPage from './pages/HealthPage'
import JsonViewerPage from './pages/JsonViewerPage'
import './App.css'

export default function App() {
  return (
    <BrowserRouter>
      <div className="app-layout">
        <aside className="sidebar">
          <div className="sidebar-header">
            <div className="logo">
              <span className="logo-icon">⚡</span>
              <div>
                <div className="logo-title">Docling TS</div>
                <div className="logo-sub">Document Intelligence</div>
              </div>
            </div>
          </div>

          <nav className="sidebar-nav">
            <div className="nav-section-label">Overview</div>
            <NavLink to="/" end className={({ isActive }) => `nav-item${isActive ? ' active' : ''}`}>
              <Info size={16} /> Home
            </NavLink>

            <div className="nav-section-label" style={{ marginTop: '14px' }}>
              🟢 No Server Needed
            </div>
            <NavLink to="/json-viewer" className={({ isActive }) => `nav-item${isActive ? ' active' : ''}`}>
              <Package size={16} /> JSON Viewer
            </NavLink>
            <NavLink to="/components" className={({ isActive }) => `nav-item${isActive ? ' active' : ''}`}>
              <Zap size={16} /> SDK Explorer
            </NavLink>

            <div className="nav-section-label" style={{ marginTop: '14px' }}>
              🔵 Live Conversion
            </div>
            <NavLink to="/convert" className={({ isActive }) => `nav-item${isActive ? ' active' : ''}`}>
              <FileText size={16} /> File Convert
            </NavLink>
            <NavLink to="/url-convert" className={({ isActive }) => `nav-item${isActive ? ' active' : ''}`}>
              <Globe size={16} /> URL Convert
            </NavLink>

            <div className="nav-section-label" style={{ marginTop: '14px' }}>System</div>
            <NavLink to="/health" className={({ isActive }) => `nav-item${isActive ? ' active' : ''}`}>
              <Activity size={16} /> Health Check
            </NavLink>
          </nav>

          <div className="sidebar-footer">
            <a href="https://github.com/docling-project/docling-ts" target="_blank" rel="noreferrer">
              docling-ts ↗
            </a>
            <span className="separator">·</span>
            <a href="https://docling-project.github.io/docling/" target="_blank" rel="noreferrer">
              Docs ↗
            </a>
          </div>
        </aside>

        <main className="main-content">
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/json-viewer" element={<JsonViewerPage />} />
            <Route path="/convert" element={<ConvertPage />} />
            <Route path="/url-convert" element={<UrlConvertPage />} />
            <Route path="/components" element={<ComponentsPage />} />
            <Route path="/health" element={<HealthPage />} />
          </Routes>
        </main>
      </div>
    </BrowserRouter>
  )
}
