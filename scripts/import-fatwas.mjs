#!/usr/bin/env node
// Converts the filled-in Fatwa Excel template to the legacy static export format.
//
// 1. Open the Excel file → File → Save As → "CSV UTF-8 (Comma delimited) (*.csv)"
// 2. Run:  node scripts/import-fatwas.mjs path/to/fatwas.csv
// The live website uses Prayer Track's published collection, documented in docs/FATWA-IMPORT.md.
//
// No packages needed. The script stops with a clear message if a row is wrong,
// and nothing is written until every row is valid.

import { readFileSync, writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import path from 'node:path'

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const SITE_URL = 'https://ahlehadeeshyd.com' // keep in step with src/data/seo.ts

const CATEGORIES = [
  'Aqeedah', 'Taharah', 'Salah', 'Sawm', 'Zakat', 'Hajj & Umrah',
  'Nikah', 'Talaq', 'Business & Trade', 'Inheritance', 'Miscellaneous',
]

// Template column headers → field names
const COLUMNS = {
  'Fatwa No': 'number',
  'Title': 'title',
  'Category': 'category',
  'Question': 'question',
  'Answer': 'answer',
  'Mufti / Scholar': 'mufti',
  'Date Issued': 'dateIssued',
  'References': 'references',
  'Language': 'language',
}
const REQUIRED = ['number', 'title', 'category', 'question', 'answer']

/** RFC 4180 CSV parser: handles quotes, commas and line breaks inside cells. */
function parseCsv(text) {
  const rows = []
  let row = [], cell = '', inQuotes = false
  for (let i = 0; i < text.length; i++) {
    const ch = text[i]
    if (inQuotes) {
      if (ch === '"' && text[i + 1] === '"') { cell += '"'; i++ }
      else if (ch === '"') inQuotes = false
      else cell += ch
    } else if (ch === '"') inQuotes = true
    else if (ch === ',') { row.push(cell); cell = '' }
    else if (ch === '\n' || ch === '\r') {
      if (ch === '\r' && text[i + 1] === '\n') i++
      row.push(cell); rows.push(row); row = []; cell = ''
    } else cell += ch
  }
  if (cell !== '' || row.length) { row.push(cell); rows.push(row) }
  return rows.filter((r) => r.some((c) => c.trim() !== ''))
}

/** Accepts 2024-03-12, 12-03-2024, 12/03/2024 or 12.03.2024 (day first). */
function toIsoDate(value) {
  const v = value.trim()
  if (!v) return ''
  let y, mo, d
  let m = v.match(/^(\d{4})-(\d{1,2})-(\d{1,2})$/)
  if (m) [, y, mo, d] = m
  else if ((m = v.match(/^(\d{1,2})[-/.](\d{1,2})[-/.](\d{4})$/))) [, d, mo, y] = m
  else return null
  const date = new Date(Date.UTC(+y, +mo - 1, +d))
  if (date.getUTCMonth() !== +mo - 1 || date.getUTCDate() !== +d) return null
  return `${y}-${mo.padStart(2, '0')}-${d.padStart(2, '0')}`
}

function escapeXml(s) {
  return s.replace(/[<>&'"]/g, (c) => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;', "'": '&apos;', '"': '&quot;' })[c])
}

const file = process.argv[2]
if (!file) {
  console.error('Usage: node scripts/import-fatwas.mjs path/to/fatwas.csv')
  process.exit(1)
}

const text = readFileSync(file, 'utf8').replace(/^﻿/, '')
const [header, ...dataRows] = parseCsv(text)
const headerNames = header.map((h) => h.trim())

const missing = Object.keys(COLUMNS).filter((c) => !headerNames.includes(c))
if (missing.length) {
  console.error(`Missing column(s): ${missing.join(', ')}`)
  console.error(`Found: ${headerNames.join(', ')}`)
  process.exit(1)
}

// Skip the green example row of the template if it was not deleted
const qCol = headerNames.indexOf('Question')
const realRows = dataRows.filter((cells) => {
  const isExample = (cells[qCol] ?? '').trim().startsWith('(Write the full question')
  if (isExample) console.warn('Skipped the example row from the template.')
  return !isExample
})

const errors = []
const seen = new Set()
const fatwas = realRows.map((cells, i) => {
  const line = dataRows.indexOf(cells) + 2 // Excel row number (row 1 is the header)
  const fatwa = {}
  headerNames.forEach((name, col) => {
    const field = COLUMNS[name]
    if (field) fatwa[field] = (cells[col] ?? '').trim()
  })

  for (const field of REQUIRED) {
    if (!fatwa[field]) errors.push(`Row ${line}: "${field}" is empty`)
  }
  if (fatwa.number) {
    if (seen.has(fatwa.number)) errors.push(`Row ${line}: Fatwa No ${fatwa.number} is used twice`)
    seen.add(fatwa.number)
  }
  if (fatwa.category && !CATEGORIES.includes(fatwa.category)) {
    errors.push(`Row ${line}: unknown category "${fatwa.category}". Use one of: ${CATEGORIES.join(', ')}`)
  }
  const iso = toIsoDate(fatwa.dateIssued ?? '')
  if (iso === null) errors.push(`Row ${line}: date "${fatwa.dateIssued}" is not a valid date (use DD-MM-YYYY)`)
  else fatwa.dateIssued = iso
  fatwa.language ||= 'English'
  return fatwa
})

if (errors.length) {
  console.error(`Found ${errors.length} problem(s), nothing was written:\n`)
  for (const e of errors) console.error('  - ' + e)
  process.exit(1)
}

fatwas.sort((a, b) => a.number.localeCompare(b.number, undefined, { numeric: true }))

writeFileSync(
  path.join(ROOT, 'public/data/fatwas.json'),
  JSON.stringify(fatwas, null, 2) + '\n'
)

const urls = fatwas
  .map((f) => `  <url><loc>${escapeXml(`${SITE_URL}/fatwa/${encodeURIComponent(f.number)}`)}</loc><changefreq>yearly</changefreq><priority>0.5</priority></url>`)
  .join('\n')
writeFileSync(
  path.join(ROOT, 'public/sitemap-fatwa.xml'),
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`
)

const byCategory = {}
for (const f of fatwas) byCategory[f.category] = (byCategory[f.category] ?? 0) + 1
console.log(`Imported ${fatwas.length} fatawa:`)
for (const [cat, n] of Object.entries(byCategory)) console.log(`  ${cat}: ${n}`)
console.log('\nUpdated public/data/fatwas.json and public/sitemap-fatwa.xml')
