function handler(event) {
  const request = event.request
  request.uri = request.uri === '/sitemap-fatwa.xml'
    ? '/api/public/fatwas/sitemap.xml'
    : '/api/public/fatwas'
  return request
}
