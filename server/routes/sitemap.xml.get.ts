import sitemapPaths from '#sitemap-pages'
import { queryCollection } from '@nuxt/content/server'

const xmlEntities: Record<string, string> = {
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&apos;',
}

function escapeXml(value: string) {
  return value.replace(/[&<>"']/g, character => xmlEntities[character]!)
}

function validDate(value: unknown): string | undefined {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return undefined
  }

  const date = new Date(value)
  return Number.isFinite(date.getTime()) && date.toISOString().startsWith(value) ? value : undefined
}

export default defineEventHandler(async (event) => {
  const { public: { siteUrl } } = useRuntimeConfig(event)
  const [english, ukrainian] = await Promise.all([
    queryCollection(event, 'content_en')
      .where('path', 'LIKE', '/blog/%').select('path', 'meta').all(),
    queryCollection(event, 'content_uk')
      .where('path', 'LIKE', '/blog/%').select('path', 'meta').all(),
  ])

  const urls = new Map<string, string | undefined>()

  function add(path: string, lastmod?: string) {
    const normalizedPath = path.replace(/\/+$/, '') + '/'
    urls.set(new URL(normalizedPath, siteUrl).href, lastmod)
  }

  for (const path of sitemapPaths) {
    add(path)
  }
  for (const [prefix, posts] of [['', english], ['/uk', ukrainian]] as const) {
    for (const post of posts) {
      add(prefix + post.path, validDate(post.meta?.updated) ?? validDate(post.meta?.date))
    }
  }

  const entries = [...urls.entries()].sort(([left], [right]) => left.localeCompare(right))
    .map(([url, date]) => {
      const lastmod = date ? `<lastmod>${date}</lastmod>` : ''
      return `  <url><loc>${escapeXml(url)}</loc>${lastmod}</url>`
    })

  setResponseHeader(event, 'content-type', 'application/xml; charset=utf-8')

  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ...entries,
    '</urlset>',
    '',
  ].join('\n')
})
