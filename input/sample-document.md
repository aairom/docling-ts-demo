# A sample Markdown document for testing Docling conversion.
# Drop this (or any PDF/DOCX/PPTX/HTML) into the UI to test.

# Docling Demo — Sample Document

## Introduction

This is a **sample document** provided as test input for the Docling TS demonstration.
Docling is a powerful document-parsing library that converts diverse document formats
into structured output including Markdown, HTML, JSON, and plain text.

## Features

Docling supports the following input formats:

| Format | Extension | Notes |
|--------|-----------|-------|
| PDF    | .pdf      | Advanced layout + table detection |
| Word   | .docx     | Native parsing |
| PowerPoint | .pptx | Slide extraction |
| Excel  | .xlsx     | Table/grid extraction |
| HTML   | .html     | Web page parsing |
| Images | .png/.jpg | OCR support |
| EPUB   | .epub     | E-book parsing |

## Code Example

```typescript
import { Docling } from 'docling-sdk'

const client = new Docling({ api: { baseUrl: 'http://localhost:5001' } })
const result = await client.toMarkdown(buffer, 'document.pdf')
console.log(result.document.md_content)
```

## Conclusion

Docling makes document processing simple, reliable, and production-ready.
Replace this file with any of your own documents to see the full power of
the Docling AI pipeline in action.
