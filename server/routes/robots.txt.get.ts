export default defineEventHandler((event) => {
  const { public: { siteUrl } } = useRuntimeConfig(event)
  const sitemapUrl = new URL('/sitemap.xml', siteUrl)

  setResponseHeader(event, 'content-type', 'text/plain; charset=utf-8')

  return `User-agent: *\nDisallow:\n\nSitemap: ${sitemapUrl.href}\n`
})
