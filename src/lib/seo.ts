import { useEffect } from 'react'
import { useLocation } from 'wouter'
import { DEFAULT_SEO, PAGE_SEO, SITE, type SeoEntry } from '@/data/seo'

function setMeta(attr: 'name' | 'property', key: string, content: string) {
  let el = document.head.querySelector<HTMLMetaElement>(
    `meta[${attr}="${key}"]`
  )
  if (!el) {
    el = document.createElement('meta')
    el.setAttribute(attr, key)
    document.head.appendChild(el)
  }
  el.setAttribute('content', content)
}

function setCanonical(href: string) {
  let el = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]')
  if (!el) {
    el = document.createElement('link')
    el.setAttribute('rel', 'canonical')
    document.head.appendChild(el)
  }
  el.setAttribute('href', href)
}

/** Writes title, description, canonical and social-share tags for a page. */
export function applySeo(entry: Partial<SeoEntry>, path: string) {
  const seo: SeoEntry = { ...DEFAULT_SEO, ...entry }
  const url = SITE.url + (path === '/' ? '' : path)
  const imagePath = seo.image ?? SITE.logo
  const image = /^https?:\/\//.test(imagePath) ? imagePath : SITE.url + imagePath

  document.title = seo.title
  setMeta('name', 'description', seo.description)
  setMeta('name', 'robots', seo.noIndex ? 'noindex, nofollow' : 'index, follow')
  setCanonical(url)

  setMeta('property', 'og:type', 'website')
  setMeta('property', 'og:site_name', SITE.name)
  setMeta('property', 'og:locale', SITE.locale)
  setMeta('property', 'og:title', seo.title)
  setMeta('property', 'og:description', seo.description)
  setMeta('property', 'og:url', url)
  setMeta('property', 'og:image', image)

  setMeta('name', 'twitter:card', 'summary')
  setMeta('name', 'twitter:title', seo.title)
  setMeta('name', 'twitter:description', seo.description)
  setMeta('name', 'twitter:image', image)
}

/**
 * Mounted once in App, before the router. Applies the SEO entry for the
 * current route from src/data/seo.ts and scrolls to the top on navigation.
 */
export function RouteSeo() {
  const [path] = useLocation()
  useEffect(() => {
    applySeo(PAGE_SEO[path] ?? DEFAULT_SEO, path)
    window.scrollTo(0, 0)
  }, [path])
  return null
}

/** For pages whose title depends on their content (e.g. a single fatwa). */
export function useSeo(entry: Partial<SeoEntry> | null) {
  const [path] = useLocation()
  useEffect(() => {
    if (entry) applySeo(entry, path)
  }, [entry?.title, entry?.description, entry?.noIndex, path])
}
