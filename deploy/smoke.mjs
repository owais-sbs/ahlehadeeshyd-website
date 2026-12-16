import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { join } from 'node:path'

const site = new URL(process.env.WEBSITE_URL ?? 'https://ahlehadeeshyd.com')
const index = await readFile(join(process.argv[2] ?? 'dist', 'index.html'), 'utf8')

async function request(path, status, type) {
  const response = await fetch(new URL(path, site), { signal: AbortSignal.timeout(20_000) })
  assert.equal(response.status, status, path)
  assert.ok(response.headers.get('content-type')?.includes(type), path)
  console.log('Verified ' + path)
  return response
}

async function verifyPage(path) {
  const response = await request(path, 200, 'text/html')
  assert.equal(await response.text(), index, path + ' did not return the deployed build')
}

for (const path of ['/', '/projects', '/fatwa', '/admin/login']) {
  await verifyPage(path)
}

for (const [, asset] of index.matchAll(/(?:src|href)="(\/assets\/[^"]+)"/g)) {
  const type = asset.endsWith('.css') ? 'text/css' : 'javascript'
  await request(asset, 200, type)
}

await request('/logo.png', 200, 'image/png')

const fatawa = await request('/data/fatwas.json', 200, 'application/json')
const fatwas = await fatawa.json()
assert.ok(Array.isArray(fatwas), 'Fatawa data must be a JSON array')
const sitemap = await request('/sitemap-fatwa.xml', 200, 'application/xml')
assert.match(fatawa.headers.get('cache-control') ?? '', /no-store/)
assert.match(sitemap.headers.get('cache-control') ?? '', /no-store/)
const sitemapXml = await sitemap.text()
assert.match(sitemapXml, /<urlset\b/)
if (fatwas.length) {
  const path = `/fatwa/${encodeURIComponent(fatwas[0].number)}`
  assert.ok(sitemapXml.includes(`<loc>${new URL(path, site).href}</loc>`))
  await verifyPage(path)
}

const projects = await request('/api/public/projects', 200, 'application/json')
const entries = await projects.json()
assert.ok(Array.isArray(entries), 'Projects must be a JSON array')
for (const project of entries.slice(0, 1)) {
  const detail = await request('/api/public/projects/' + project.id, 200, 'application/json')
  const body = await detail.json()
  assert.equal(body.id, project.id)
  assert.equal(body.mosque_name, project.mosque_name)
  if (project.cover_photo_url?.startsWith('/public/photos/')) {
    await request('/api' + project.cover_photo_url, 200, 'image/')
  } else if (project.cover_photo_url?.startsWith('/api/public/photos/')) {
    await request(project.cover_photo_url, 200, 'image/')
  }
}

await request('/api/public/projects/00000000-0000-4000-8000-000000000000', 404, 'application/json')
