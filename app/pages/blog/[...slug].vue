<template>
  <article v-if="page" class="mx-auto max-w-3xl space-y-4 px-4 py-8 sm:px-6 sm:py-12">
    <p v-if="isFallback" class="text-sm opacity-80">
      Not available in Ukrainian, showing English.
    </p>
    <ContentRenderer :value="page" class="blog-content" />
  </article>
</template>

<script setup lang="ts">
import { queryCollection } from '#imports'

type BlogPage = {
  path?: string
  title?: string
  description?: string
} & Record<string, unknown>

const route = useRoute()
const { locale } = useI18n()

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

useSeoMeta({
  title: () => page.value?.title,
  description: () => page.value?.description,
})
</script>

<style scoped>
@reference "~/assets/css/main.css";

.blog-content {
  @apply space-y-4 leading-relaxed;
}

.blog-content :deep(h1) {
  @apply text-3xl font-bold leading-tight text-secondary sm:text-4xl;
}

.blog-content :deep(h2),
.blog-content :deep(h3) {
  @apply mt-8 font-semibold leading-tight text-secondary;
}

.blog-content :deep(h2) {
  @apply text-2xl;
}

.blog-content :deep(h3) {
  @apply text-xl;
}

.blog-content :deep(ol),
.blog-content :deep(ul) {
  @apply space-y-2 ps-6;
}

.blog-content :deep(ol) {
  @apply list-decimal;
}

.blog-content :deep(ul) {
  @apply list-disc;
}

.blog-content :deep(a) {
  @apply text-secondary underline decoration-primary underline-offset-4 hover:decoration-2;
}

.blog-content :deep(:is(h1, h2, h3) a) {
  @apply no-underline hover:underline;
}
</style>
