function handler(event) {
  const request = event.request
  const parts = request.uri.split('/').filter(Boolean)
  const first = parts[0]
  const last = parts[parts.length - 1]

  if (
    last &&
    !last.includes('.') &&
    first !== 'api' &&
    first !== 'assets' &&
    first !== 'data' &&
    first !== '.well-known'
  ) {
    request.uri = '/index.html'
  }

  return request
}
