<template>
  <BlogEditorialArticle
    v-if="page && editorial"
    :title="page.title ?? ''"
    :meta="editorial"
    :links="page.body?.toc?.links ?? []"
  >
    <ContentRenderer :value="page" class="blog-content blog-content--editorial" />
  </BlogEditorialArticle>
  <article v-else-if="page" class="mx-auto max-w-3xl space-y-4 px-4 py-8 sm:px-6 sm:py-12">
    <p v-if="isFallback" class="text-sm opacity-80">
      Not available in Ukrainian, showing English.
    </p>
    <ContentRenderer :value="page" class="blog-content" />
  </article>
</template>

<script setup lang="ts">
import { queryCollection } from '#imports'
import type { BlogEditorialMetadata, BlogTocLink } from '~/types/blog'

type BlogPage = {
  path?: string
  title?: string
  description?: string
  meta?: BlogEditorialMetadata
  body?: { toc?: { links?: BlogTocLink[] } }
} & Record<string, unknown>

const route = useRoute()
const { locale, t } = useI18n()
const { public: { siteUrl } } = useRuntimeConfig()

const slugValue = computed(() => {
  const slugParam = route.params.slug
  if (Array.isArray(slugParam)) {
    return slugParam
      .map(part => String(part).trim())
      .filter(Boolean)
      .join('/')
  }

  return String(slugParam ?? '')
    .trim()
    .replace(/^\/+|\/+$/g, '')
})

const contentPath = computed(() => {
  const normalized = slugValue.value.replace(/^\/+/, '')
  return `/blog/${normalized}`
})

const currentCollection = computed<'content_en' | 'content_uk'>(() =>
  locale.value === 'uk' ? 'content_uk' : 'content_en'
)

const { data: localizedPage } = await useAsyncData(
  () => `blog-page-${locale.value}-${contentPath.value}`,
  () =>
    queryCollection(currentCollection.value)
      .path(contentPath.value)
      .first() as Promise<BlogPage | null>,
  { watch: [locale, contentPath] }
)

const { data: englishPage } = await useAsyncData(
  () => `blog-page-en-${contentPath.value}`,
  () =>
    queryCollection('content_en')
      .path(contentPath.value)
      .first() as Promise<BlogPage | null>,
  { watch: [contentPath] }
)

const isFallback = computed(
  () => locale.value !== 'en' && !localizedPage.value && !!englishPage.value
)

const page = computed<BlogPage | null>(() => {
  if (localizedPage.value) {
    return localizedPage.value
  }

  if (locale.value !== 'en') {
    return englishPage.value ?? null
  }

  return null
})

if (!page.value) {
  throw createError({ statusCode: 404, statusMessage: 'Page not found' })
}

const { ukrainianOnlyPath } = useBlogTranslation()
watchEffect(() => {
  if (locale.value === 'uk' && localizedPage.value?.path === contentPath.value) {
    ukrainianOnlyPath.value = englishPage.value ? null : route.path.replace(/\/+$/, '')
  }
})

const editorial = computed(() => page.value?.meta?.editorial ? page.value.meta : undefined)
const socialAsset = computed(() => {
  const meta = editorial.value
  return meta?.previewImages?.[0] ?? (meta?.cover
    ? { path: meta.cover, width: meta.coverWidth, height: meta.coverHeight }
    : undefined)
})
const socialImage = computed(() => socialAsset.value
  ? new URL(socialAsset.value.path, siteUrl).href
  : undefined)
const editorialTitle = computed(() => editorial.value ? page.value?.title : undefined)
const editorialDescription = computed(() => editorial.value ? page.value?.description : undefined)
const canonical = computed(() => new URL(route.path.replace(/\/+$/, '') + '/', siteUrl).href)

useSeoMeta({
  title: () => page.value?.title,
  description: () => page.value?.description,
  robots: () => (socialAsset.value?.width ?? 0) >= 1200 ? 'max-image-preview:large' : undefined,
  ogTitle: () => editorialTitle.value,
  ogDescription: () => editorialDescription.value,
  ogType: () => editorial.value ? 'article' : undefined,
  ogSiteName: () => editorial.value ? t('Roman Korenchuk') : undefined,
  ogUrl: () => editorial.value ? canonical.value : undefined,
  ogImage: () => socialImage.value,
  ogImageAlt: () => editorial.value?.coverAlt,
  ogImageWidth: () => socialAsset.value?.width,
  ogImageHeight: () => socialAsset.value?.height,
  twitterCard: () => socialImage.value ? 'summary_large_image' : undefined,
  twitterTitle: () => editorialTitle.value,
  twitterDescription: () => editorialDescription.value,
  twitterImage: () => socialImage.value,
  twitterImageAlt: () => editorial.value?.coverAlt,
  articlePublishedTime: () => editorial.value?.date,
  articleModifiedTime: () => editorial.value?.updated,
})

useHead(() => {
  if (!editorial.value) {
    return {}
  }

  const meta = editorial.value
  const image = meta.previewImages?.length
    ? meta.previewImages.map(preview => new URL(preview.path, siteUrl).href)
    : socialImage.value
  const schema = {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    headline: page.value?.title,
    description: page.value?.description,
    mainEntityOfPage: canonical.value,
    image,
    inLanguage: locale.value === 'uk' ? 'uk-UA' : 'en-US',
    datePublished: editorial.value.date,
    dateModified: editorial.value.updated,
    author: {
      '@type': 'Person',
      name: meta.author,
      url: meta.authorUrl ? new URL(meta.authorUrl, siteUrl).href : undefined,
    },
  }

  return {
    script: [{
      key: 'blog-posting',
      type: 'application/ld+json',
      innerHTML: JSON.stringify(schema).replaceAll('<', '\\u003c'),
    }],
  }
})
</script>

<style src="~/assets/css/ovdp.css"></style>

<style scoped>
@reference "~/assets/css/main.css";

.blog-content {
  @apply space-y-4 leading-relaxed;
}

.blog-content:not(.blog-content--editorial) :deep(h1) {
  @apply text-3xl font-bold leading-tight text-secondary sm:text-4xl;
}

.blog-content:not(.blog-content--editorial) :deep(h2),
.blog-content:not(.blog-content--editorial) :deep(h3) {
  @apply mt-8 font-semibold leading-tight text-secondary;
}

.blog-content:not(.blog-content--editorial) :deep(h2) {
  @apply text-2xl;
}

.blog-content:not(.blog-content--editorial) :deep(h3) {
  @apply text-xl;
}

.blog-content:not(.blog-content--editorial) :deep(ol),
.blog-content:not(.blog-content--editorial) :deep(ul) {
  @apply space-y-2 ps-6;
}

.blog-content:not(.blog-content--editorial) :deep(ol) {
  @apply list-decimal;
}

.blog-content:not(.blog-content--editorial) :deep(ul) {
  @apply list-disc;
}

.blog-content:not(.blog-content--editorial) :deep(a) {
  @apply text-secondary underline decoration-primary underline-offset-4 hover:decoration-2;
}

.blog-content:not(.blog-content--editorial) :deep(:is(h1, h2, h3) a) {
  @apply no-underline hover:underline;
}
</style>
