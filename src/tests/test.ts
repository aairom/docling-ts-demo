/**
 * Docling TS Demo — Integration Tests
 * Run: npm test  (requires the Express server on port 3001)
 */
import axios from 'axios'
import fs from 'fs'
import path from 'path'
import FormData from 'form-data'

const BASE = process.env.TEST_API_URL || 'http://localhost:3001'
const DOCLING = process.env.DOCLING_SERVE_URL || 'http://localhost:5001'

let passed = 0
let failed = 0

function ok(label: string) { console.log(`  ✅  ${label}`); passed++ }
function fail(label: string, err: unknown) {
  console.error(`  ❌  ${label}`)
  console.error(`      ${err instanceof Error ? err.message : String(err)}`)
  failed++
}

async function test(label: string, fn: () => Promise<void>) {
  try { await fn(); ok(label) }
  catch (e) { fail(label, e) }
}

async function main() {
  // ─── Suite 1: Express API health ──────────────────────────────────────────
  console.log('\n─── Suite 1: Express API ───')

  await test('GET /api/health returns 200', async () => {
    const res = await axios.get(`${BASE}/api/health`)
    if (res.status !== 200) throw new Error(`status ${res.status}`)
  })

  await test('/api/health has server:ok', async () => {
    const res = await axios.get(`${BASE}/api/health`)
    if (res.data.server !== 'ok') throw new Error(JSON.stringify(res.data))
  })

  await test('/api/health has docling.url field', async () => {
    const res = await axios.get(`${BASE}/api/health`)
    if (!res.data.docling?.url) throw new Error('no docling.url in response')
  })

  await test('GET /api/docling/info returns 200 or 503', async () => {
    const res = await axios.get(`${BASE}/api/docling/info`, { validateStatus: () => true })
    if (res.status !== 200 && res.status !== 503) throw new Error(`status ${res.status}`)
  })

  // ─── Suite 2: Input validation ─────────────────────────────────────────────
  console.log('\n─── Suite 2: Input Validation ───')

  await test('POST /api/convert/file without file returns 400', async () => {
    const res = await axios.post(`${BASE}/api/convert/file`, {}, { validateStatus: () => true })
    if (res.status !== 400) throw new Error(`expected 400, got ${res.status}`)
  })

  await test('POST /api/convert/url without url returns 400', async () => {
    const res = await axios.post(`${BASE}/api/convert/url`, {}, { validateStatus: () => true })
    if (res.status !== 400) throw new Error(`expected 400, got ${res.status}`)
  })

  // ─── Suite 3: Offline JSON parsing (no server required) ───────────────────
  console.log('\n─── Suite 3: Offline JSON Parsing (docling-ts mode) ───')

  await test('sample-docling.json exists in input/', async () => {
    const p = path.join(process.cwd(), 'input', 'sample-docling.json')
    if (!fs.existsSync(p)) throw new Error('input/sample-docling.json not found')
  })

  await test('sample-docling.json is valid JSON', async () => {
    const p = path.join(process.cwd(), 'input', 'sample-docling.json')
    const raw = fs.readFileSync(p, 'utf-8')
    JSON.parse(raw) // throws if invalid
  })

  await test('sample-docling.json has DoclingDocument structure (pages + texts + tables)', async () => {
    const p = path.join(process.cwd(), 'input', 'sample-docling.json')
    const doc = JSON.parse(fs.readFileSync(p, 'utf-8'))
    if (typeof doc.pages !== 'object') throw new Error('missing pages')
    if (!Array.isArray(doc.texts))     throw new Error('missing texts array')
    if (!Array.isArray(doc.tables))    throw new Error('missing tables array')
  })

  await test('sample-docling.json texts include section_header items', async () => {
    const p = path.join(process.cwd(), 'input', 'sample-docling.json')
    const doc = JSON.parse(fs.readFileSync(p, 'utf-8'))
    const headers = doc.texts.filter((t: { label?: string }) => t.label === 'section_header')
    if (headers.length === 0) throw new Error('no section_header items found')
  })

  await test('sample-docling.json tables have grid data', async () => {
    const p = path.join(process.cwd(), 'input', 'sample-docling.json')
    const doc = JSON.parse(fs.readFileSync(p, 'utf-8'))
    const table = doc.tables[0]
    if (!table?.data?.grid || table.data.grid.length === 0) throw new Error('table grid is empty')
  })

  // ─── Suite 4: Docling Serve live (skipped if not reachable) ───────────────
  console.log('\n─── Suite 4: Docling Serve integration (optional feature) ───')

  let doclingAvailable = false
  try {
    const res = await axios.get(`${DOCLING}/health`, { timeout: 4000 })
    doclingAvailable = res.data?.status === 'ok'
  } catch { /* not running — expected in offline mode */ }

  if (!doclingAvailable) {
    console.log('  ⚠️  Docling Serve not reachable — skipping live conversion tests (this is fine)')
    console.log(`      To enable: podman run -p 5001:5001 -e DOCLING_SERVE_ENABLE_UI=1 quay.io/docling-project/docling-serve`)
  } else {
    const testMd = '# Test\n\nThis is a **test** document.\n\n- item one\n- item two\n'
    const tmpFile = path.join(process.cwd(), 'input', '__test_doc.md')
    fs.writeFileSync(tmpFile, testMd, 'utf-8')

    await test('POST /api/convert/file with markdown returns success', async () => {
      const form = new FormData()
      form.append('file', fs.createReadStream(tmpFile), '__test_doc.md')
      form.append('formats', JSON.stringify(['md', 'json']))
      const res = await axios.post(`${BASE}/api/convert/file`, form, {
        headers: form.getHeaders(),
        timeout: 120000,
        validateStatus: () => true,
      })
      if (res.status !== 200) throw new Error(`status ${res.status}: ${JSON.stringify(res.data)}`)
      if (!res.data.success) throw new Error('success=false: ' + JSON.stringify(res.data))
    })

    await test('Conversion result has document.md_content', async () => {
      const form = new FormData()
      form.append('file', fs.createReadStream(tmpFile), '__test_doc.md')
      form.append('formats', JSON.stringify(['md']))
      const res = await axios.post(`${BASE}/api/convert/file`, form, {
        headers: form.getHeaders(),
        timeout: 120000,
      })
      if (!res.data.document?.md_content) throw new Error('md_content missing')
    })

    if (fs.existsSync(tmpFile)) fs.unlinkSync(tmpFile)
  }

  // ─── Summary ──────────────────────────────────────────────────────────────
  console.log(`\n─────────────────────────────────────────────`)
  console.log(`  Results: ${passed} passed, ${failed} failed`)
  if (failed > 0) { console.log('  Some tests failed — see errors above.'); process.exit(1) }
  else { console.log('  All tests passed! 🎉') }
}

main().catch(err => { console.error(err); process.exit(1) })
