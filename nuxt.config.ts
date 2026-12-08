// https://nuxt.com/docs/api/configuration/nuxt-config
import tailwindcss from '@tailwindcss/vite'
import { addServerTemplate, addTypeTemplate } from 'nuxt/kit'
import { loadEnv } from 'vite'

const env = loadEnv(process.env.NODE_ENV || 'development', process.cwd(), '')
const siteUrl = env.NUXT_PUBLIC_SITE_URL
const enableA11y = env.NUXT_A11Y === 'true'
const enableHints = env.NUXT_HINTS === 'true'

type DevAnalysisModule = string | [string, { enabled: boolean }]

const enabledDevAnalysisModules: DevAnalysisModule[] = []

if (enableA11y) {
  enabledDevAnalysisModules.push(['@nuxt/a11y', { enabled: true }])
}

if (enableHints) {
  enabledDevAnalysisModules.push('@nuxt/hints')
}

type NuxtPageNode = {
  file?: string
  path?: string
  children?: NuxtPageNode[]
}

const stripInternalPages = (pages: NuxtPageNode[]) => {
  for (let index = pages.length - 1; index >= 0; index -= 1) {
    const page = pages[index]!
    const segments = page.file?.split('/') ?? []

    if (segments.some(segment => segment.startsWith('_'))) {
      pages.splice(index, 1)
      continue
    }

    if (page.children) {
      stripInternalPages(page.children)
    }
  }
}

const getStaticPagePaths = (pages: NuxtPageNode[], parent = ''): string[] =>
  pages.flatMap((page) => {
    const path = page.path?.startsWith('/') ? page.path : `${parent}/${page.path ?? ''}`
    const children = getStaticPagePaths(page.children ?? [], path.replace(/\/+$/, ''))
    return page.file && !path.includes(':') ? [path, ...children] : children
  })

if (!siteUrl) {
  throw new Error('NUXT_PUBLIC_SITE_URL is required')
}

export default defineNuxtConfig({
  modules: [
    '@nuxt/content',
    ...enabledDevAnalysisModules,
    '@nuxt/eslint',
    '@nuxt/icon',
    '@nuxt/image',
    '@nuxt/scripts',
    '@nuxt/test-utils',
    '@nuxt/ui',
    '@nuxtjs/i18n',
    (_options, nuxt) => {
      addServerTemplate({
        filename: '#sitemap-pages',
        getContents: () => {
          const paths = getStaticPagePaths(nuxt.apps.default?.pages ?? [])
          return `export default ${JSON.stringify(paths)}`
        },
      })
      addTypeTemplate({
        filename: 'types/sitemap-pages.d.ts',
        getContents: () => `
declare module '#sitemap-pages' {
  const paths: readonly string[]
  export default paths
}
`,
      }, { nuxt: true, nitro: true })
    },
  ],
  devtools: { enabled: false },

  css: ['./app/assets/css/main.css'],

  runtimeConfig: {
    public: {
      siteUrl,
    },
  },
  compatibilityDate: '2025-07-15',

  nitro: {
    prerender: { routes: ['/sitemap.xml', '/robots.txt'] },
  },

  vite: {
    plugins: [tailwindcss()],
  },

  typescript: {
    strict: true,
    typeCheck: false,
  },
  hooks: {
    'pages:extend'(pages) {
      stripInternalPages(pages)
    },
  },

  eslint: {
    config: {
      stylistic: {
        semi: false,
        quoteProps: 'consistent',
      },
    },
  },
  fonts: {
    // Manrope is already served from public/fonts by main.css.
    families: [{ name: 'Manrope', provider: 'none' }],
  },

  i18n: {
    defaultLocale: 'en',
    baseUrl: siteUrl,
    trailingSlash: true,
    locales: [
      { code: 'en', name: 'English', language: 'en-US', file: 'en.json' },
      { code: 'uk', name: 'Українська', language: 'uk-UA', file: 'uk.json' },
    ],
    strategy: 'prefix_except_default',
  },

  icon: {
    fallbackToApi: false,
    clientBundle: {
      icons: [
        'lucide:arrow-right',
        'lucide:copy',
        'lucide:eraser',
        'lucide:file-plus',
        'lucide:languages',
        'lucide:plus',
        'lucide:printer',
        'lucide:trash-2',
        'simple-icons:github',
        'simple-icons:instagram',
        'simple-icons:telegram',
      ],
    },
  },
})
