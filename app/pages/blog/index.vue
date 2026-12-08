<template>
  <section class="blog-index" aria-labelledby="blog-title">
    <header class="blog-intro">
      <h1 id="blog-title">{{ t('pages.blog.title') }}</h1>
      <p>{{ t('pages.blog.description') }}</p>
    </header>

    <article v-if="latestPost">
      <NuxtLink
        :to="localePath(latestPost.path)"
        class="featured-post"
        :class="{ 'featured-post--with-cover': latestPost.cover }"
        aria-labelledby="latest-post-title"
      >
        <div v-if="latestPost.cover" class="featured-post__image">
          <img :src="latestPost.cover" alt="" fetchpriority="high">
        </div>

        <div class="featured-post__body">
          <div class="post-meta">
            <span class="featured-post__label">{{ t('pages.blog.latest') }}</span>
            <time v-if="latestPost.date" :datetime="latestPost.date">
              {{ formatDate(latestPost.date) }}
            </time>
            <span v-if="latestPost.isFallback">{{ t('pages.blog.inEnglish') }}</span>
          </div>

          <h2 id="latest-post-title" :lang="latestPost.isFallback ? 'en' : undefined">
            {{ latestPost.title }}
          </h2>
          <p v-if="latestPost.description" :lang="latestPost.isFallback ? 'en' : undefined">
            {{ latestPost.description }}
          </p>

          <ul v-if="latestPost.tags?.length" class="post-tags">
            <li v-for="tag in latestPost.tags" :key="tag">#{{ tag }}</li>
          </ul>

          <span class="featured-post__action" aria-hidden="true">
            {{ t('pages.blog.read') }} <span class="post-arrow">→</span>
          </span>
        </div>
      </NuxtLink>
    </article>
    <p v-else class="blog-empty">
      {{ t(loadFailed ? 'pages.blog.loadFailed' : 'pages.blog.empty') }}
    </p>

    <section v-if="archive.length" class="blog-archive" aria-labelledby="blog-archive-title">
      <h2 id="blog-archive-title">{{ t('pages.blog.archive') }}</h2>
      <ul class="blog-archive__list">
        <li v-for="post in archive" :key="post.path">
          <article>
            <NuxtLink
              :to="localePath(post.path)"
              :aria-label="post.title"
              class="archive-post"
            >
              <div v-if="post.date || post.isFallback" class="post-meta archive-post__meta">
                <time v-if="post.date" :datetime="post.date">{{ formatDate(post.date) }}</time>
                <span v-if="post.isFallback">{{ t('pages.blog.inEnglish') }}</span>
              </div>

              <div class="archive-post__body">
                <h3 :lang="post.isFallback ? 'en' : undefined">{{ post.title }}</h3>
                <p v-if="post.description" :lang="post.isFallback ? 'en' : undefined">
                  {{ post.description }}
                </p>
                <ul v-if="post.tags?.length" class="post-tags">
                  <li v-for="tag in post.tags" :key="tag">#{{ tag }}</li>
                </ul>
              </div>

              <span class="post-arrow archive-post__arrow" aria-hidden="true">→</span>
            </NuxtLink>
          </article>
        </li>
      </ul>
    </section>
  </section>
</template>

<script setup lang="ts">
import { queryCollection } from '#imports'

const { t, locale } = useI18n()
const localePath = useLocalePath()

type BlogListItem = {
  path: string
  title?: string
  description?: string
  date?: string
  tags?: string[]
  cover?: string
  isFallback?: boolean
}

const currentCollection = computed<'content_en' | 'content_uk'>(() =>
  locale.value === 'uk' ? 'content_uk' : 'content_en'
)

const toBlogListItem = (item: Record<string, unknown>): BlogListItem => {
  const meta: Record<string, unknown> = {}
  if (typeof item.meta === 'object' && item.meta) {
    Object.assign(meta, item.meta as Record<string, unknown>)
  }

  let rawDate: string | undefined
  if (typeof item.date === 'string') {
    rawDate = item.date
  } else if (typeof meta.date === 'string') {
    rawDate = meta.date
  }

  let rawTags: unknown[] | undefined
  if (Array.isArray(item.tags)) {
    rawTags = item.tags
  } else if (Array.isArray(meta.tags)) {
    rawTags = meta.tags
  }

  return {
    path: String(item.path ?? ''),
    title: typeof item.title === 'string' ? item.title : undefined,
    description:
      typeof item.description === 'string' ? item.description : undefined,
    date: rawDate,
    tags: rawTags?.filter((tag): tag is string => typeof tag === 'string'),
    cover: typeof meta.cover === 'string' ? meta.cover : undefined,
  }
}

const formatDate = (value: string): string => {
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) {
    return value
  }

  return new Intl.DateTimeFormat(locale.value === 'uk' ? 'uk-UA' : 'en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    timeZone: 'UTC',
  }).format(date)
}

const { data: localizedPosts, error: localizedError } = await useAsyncData(
  () => `blog-list-${locale.value}`,
  () =>
    queryCollection(currentCollection.value)
      .where('path', 'LIKE', '/blog/%')
      .all()
      .then(items =>
        items.map(item =>
          toBlogListItem(item as unknown as Record<string, unknown>)
        )
      ),
  { watch: [locale] }
)

const { data: englishPosts, error: englishError } = await useAsyncData('blog-list-en', () =>
  queryCollection('content_en')
    .where('path', 'LIKE', '/blog/%')
    .all()
    .then(items =>
      items.map(item =>
        toBlogListItem(item as unknown as Record<string, unknown>)
      )
    )
)

const posts = computed<BlogListItem[]>(() => {
  const localized = localizedPosts.value ?? []

  if (locale.value === 'en') {
    return [...localized].sort((a, b) =>
      (b.date ?? '').localeCompare(a.date ?? '')
    )
  }

  const merged = new Map<string, BlogListItem>()

  for (const post of englishPosts.value ?? []) {
    merged.set(post.path, { ...post, isFallback: true })
  }

  for (const post of localized) {
    merged.set(post.path, post)
  }

  return [...merged.values()].sort((a, b) =>
    (b.date ?? '').localeCompare(a.date ?? '')
  )
})

const latestPost = computed(() => posts.value[0])
const archive = computed(() => posts.value.slice(1))
const loadFailed = computed(() => Boolean(localizedError.value || englishError.value))

useLocalizedSeo({
  titleKey: 'pages.blog.title',
  descriptionKey: 'pages.blog.description',
})
</script>

<style scoped>
@reference "~/assets/css/main.css";

@font-face {
  font-family: Manrope;
  src: url('/fonts/manrope-latin.woff2') format('woff2');
  font-style: normal;
  font-weight: 400 700;
  font-display: swap;
}

@font-face {
  font-family: Manrope;
  src: url('/fonts/manrope-cyrillic.woff2') format('woff2');
  font-style: normal;
  font-weight: 400 700;
  font-display: swap;
  unicode-range: U+0301, U+0400-045F, U+0490-0491, U+04B0-04B1, U+2116;
}

.blog-index {
  @apply mx-auto max-w-6xl px-4 pb-16 pt-10 sm:px-8 sm:pb-20 sm:pt-16;
  color: var(--color-secondary);
  font-family: Manrope, var(--font-sans);
}

.blog-intro {
  @apply mb-8 grid items-end gap-4 md:grid-cols-2 md:gap-8;
}

.blog-intro h1 {
  @apply text-6xl font-bold tracking-tight sm:text-7xl;
  background: linear-gradient(to right, #000, #666);
  background-clip: text;
  color: transparent;
  width: fit-content;
}

.blog-intro p {
  @apply max-w-sm text-lg text-pretty md:justify-self-end;
}

.featured-post {
  @apply relative grid overflow-hidden rounded-2xl bg-emerald-50/60;
  transition: background-color 300ms cubic-bezier(0.32, 0.72, 0, 1);
}

.featured-post--with-cover {
  @apply md:grid-cols-[minmax(0,1.08fr)_minmax(0,1fr)];
}

.featured-post__image {
  @apply relative aspect-[3/2] overflow-hidden bg-emerald-950 md:aspect-auto;
}

.featured-post__image img {
  @apply absolute inset-0 size-full object-cover;
  transition: transform 700ms cubic-bezier(0.32, 0.72, 0, 1);
}

.featured-post__body {
  @apply grid content-center gap-4 p-6 sm:p-8 lg:p-10;
}

.post-meta {
  @apply flex flex-wrap items-baseline gap-x-4 gap-y-2 text-xs font-medium sm:text-sm;
  font-variant-numeric: tabular-nums;
}

.featured-post__label {
  @apply rounded-md bg-emerald-100 px-2 py-1 font-bold text-emerald-900;
}

.featured-post h2 {
  @apply max-w-2xl text-2xl font-bold tracking-tight text-balance text-slate-950 lg:text-3xl;
}

.featured-post__body p {
  @apply max-w-prose text-base text-pretty;
}

.post-tags {
  @apply flex flex-wrap gap-x-3 gap-y-2 text-xs font-semibold text-emerald-800;
}

.featured-post__action {
  @apply mt-2 inline-flex w-fit items-center gap-3 text-sm font-bold text-emerald-900;
}

.blog-archive {
  @apply mt-10 sm:mt-16;
}

.blog-archive h2 {
  @apply mb-4 text-2xl font-bold tracking-tight text-slate-950;
}

.blog-archive__list {
  @apply divide-y divide-slate-200 border-y border-slate-200;
}

.archive-post {
  @apply grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 gap-y-2 rounded-sm py-6;
  @apply md:grid-cols-[10rem_minmax(0,1fr)_auto] md:gap-x-8;
}

.archive-post__meta {
  @apply col-start-1 row-start-1 md:col-start-1 md:flex-col md:self-start;
}

.archive-post__body {
  @apply col-start-1 grid gap-2 md:col-start-2 md:row-start-1;
}

.archive-post h3 {
  @apply text-lg font-bold text-balance text-slate-950 sm:text-xl;
  transition: color 300ms cubic-bezier(0.32, 0.72, 0, 1);
}

.archive-post__body p {
  @apply max-w-prose text-sm text-pretty sm:text-base;
}

.post-arrow {
  @apply inline-flex text-lg leading-none;
  transition: transform 300ms cubic-bezier(0.32, 0.72, 0, 1);
}

.archive-post__arrow {
  @apply col-start-2 row-start-1 row-span-2 size-10 items-center justify-center rounded-full;
  @apply border border-emerald-900/20 text-emerald-900 md:col-start-3 md:row-span-1;
}

.featured-post:focus-visible,
.archive-post:focus-visible {
  @apply outline-2 outline-offset-4 outline-emerald-800;
}

@media (hover: hover) {
  .featured-post:hover {
    @apply bg-emerald-50;
  }

  .featured-post:hover img {
    transform: scale(1.035);
  }

  .featured-post:hover .post-arrow {
    transform: translateX(4px);
  }

  .archive-post:hover h3 {
    @apply text-emerald-800;
  }

  .archive-post:hover .post-arrow {
    transform: translateX(4px);
  }
}

@media (prefers-reduced-motion: reduce) {
  .featured-post,
  .featured-post__image img,
  .archive-post h3,
  .post-arrow {
    transition: none;
  }

  .featured-post:hover img,
  .featured-post:hover .post-arrow,
  .archive-post:hover .post-arrow {
    transform: none;
  }
}

.blog-empty {
  @apply rounded-2xl bg-emerald-50/60 p-6 text-base;
}

@media (forced-colors: active) {
  .blog-intro h1 {
    background: none;
    color: CanvasText;
  }
}
</style>
