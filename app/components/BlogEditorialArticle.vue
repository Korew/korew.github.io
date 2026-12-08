<template>
  <article class="editorial-article">
    <header class="editorial-header">
      <NuxtLink :to="localePath('/blog')" class="editorial-back">
        <span aria-hidden="true">←</span> {{ t('pages.blog.title') }}
      </NuxtLink>
      <h1>{{ title }}</h1>
      <p v-if="meta.lead" class="editorial-lead">{{ meta.lead }}</p>
      <ul class="editorial-meta" role="list">
        <li v-if="meta.author">
          <NuxtLink v-if="meta.authorUrl" :to="meta.authorUrl" class="editorial-author-link">
            {{ meta.author }}
          </NuxtLink>
          <span v-else>{{ meta.author }}</span>
        </li>
        <li v-if="meta.date">
          {{ t('pages.blog.published') }}
          <time :datetime="meta.date">{{ dateLabel(meta.date) }}</time>
        </li>
        <li v-if="meta.updated && meta.updated !== meta.date">
          {{ t('pages.blog.updated') }}
          <time :datetime="meta.updated">{{ dateLabel(meta.updated) }}</time>
        </li>
        <li v-if="meta.readingMinutes">
          {{ t('pages.blog.readingTime', { minutes: meta.readingMinutes }) }}
        </li>
      </ul>
      <nav
        v-if="meta.quickLinks?.length"
        :aria-label="t('pages.blog.quickLinks')"
        class="editorial-jumps"
      >
        <a v-for="link in meta.quickLinks" :key="link.target" :href="`#${link.target}`">
          {{ link.label }} <span aria-hidden="true">↓</span>
        </a>
      </nav>
      <ul v-if="meta.summary?.length" class="editorial-summary" role="list">
        <li v-for="item in meta.summary" :key="item.value">
          <strong>{{ item.value }}</strong>
          <span>{{ item.detail }}</span>
        </li>
      </ul>
    </header>

    <img
      v-if="meta.cover"
      class="editorial-cover"
      :src="meta.cover"
      :alt="meta.coverAlt ?? ''"
      :width="meta.coverWidth"
      :height="meta.coverHeight"
      :srcset="coverSrcset"
      sizes="(min-width: 52rem) 48rem, (min-width: 40rem) calc(100vw - 4rem), calc(100vw - 2rem)"
      loading="lazy"
      decoding="async"
    />

    <div
      class="editorial-columns"
      :class="{ 'editorial-columns--with-toc': sections.length }"
    >
      <aside v-if="sections.length" class="editorial-toc">
        <details class="editorial-mobile-toc">
          <summary>{{ t('pages.blog.contents') }}</summary>
          <ol>
            <li v-for="section in sections" :key="section.id">
              <a :href="`#${section.id}`">{{ section.text }}</a>
            </li>
          </ol>
        </details>
        <nav
          :aria-label="t('pages.blog.contents')"
          class="editorial-desktop-toc"
        >
          <h2>{{ t('pages.blog.contents') }}</h2>
          <ol>
            <li v-for="section in sections" :key="section.id">
              <a :href="`#${section.id}`">{{ section.text }}</a>
            </li>
          </ol>
        </nav>
      </aside>
      <div class="editorial-prose">
        <slot />
        <footer v-if="meta.author" class="editorial-author">
          <strong>
            <NuxtLink v-if="meta.authorUrl" :to="meta.authorUrl" class="editorial-author-link">
              {{ meta.author }}
            </NuxtLink>
            <template v-else>{{ meta.author }}</template>
          </strong>
          <p>{{ t('pages.blog.authorBio') }}</p>
          <p v-if="meta.updated">
            {{ t('pages.blog.editorialUpdate') }}
            <time :datetime="meta.updated">{{ dateLabel(meta.updated) }}</time>
          </p>
        </footer>
      </div>
    </div>
  </article>
</template>

<script setup lang="ts">
import type { BlogEditorialMetadata, BlogTocLink } from '~/types/blog'

const props = defineProps<{
  title: string
  meta: BlogEditorialMetadata
  links: BlogTocLink[]
}>()
const { locale, t } = useI18n()
const localePath = useLocalePath()

const sections = computed(() => props.links.filter(link => link.depth === 2))
const coverSrcset = computed(() => {
  const { cover, coverSources, coverWidth } = props.meta
  if (!coverSources?.length || !cover || !coverWidth) {
    return undefined
  }

  return [...coverSources, { path: cover, width: coverWidth }]
    .map(source => `${source.path} ${source.width}w`)
    .join(', ')
})
const dateFormatter = computed(
  () =>
    new Intl.DateTimeFormat(locale.value === 'uk' ? 'uk-UA' : 'en-US', {
      dateStyle: 'long',
      timeZone: 'UTC',
    })
)

function dateLabel(value: string) {
  return dateFormatter.value.format(new Date(value))
}
</script>

<style scoped>
@reference "~/assets/css/main.css";

@font-face {
  font-family: Manrope;
  src: url('/fonts/manrope-latin.woff2') format('woff2');
  font-weight: 400 700;
  font-display: swap;
}

@font-face {
  font-family: Manrope;
  src: url('/fonts/manrope-cyrillic.woff2') format('woff2');
  font-weight: 400 700;
  font-display: swap;
  unicode-range: U+0301, U+0400-045F, U+0490-0491, U+04B0-04B1, U+2116;
}

.editorial-article {
  @apply mx-auto max-w-6xl px-4 pb-16 pt-8 sm:px-8 sm:pb-20 sm:pt-12;
  font-family: Manrope, var(--font-sans);
}

.editorial-header {
  @apply mx-auto max-w-4xl space-y-4;
}

.editorial-back {
  @apply inline-flex items-center gap-2 text-sm font-semibold text-emerald-800 hover:underline;
}

.editorial-header h1 {
  @apply text-3xl font-bold leading-tight tracking-tight text-balance sm:text-4xl lg:text-5xl;
}

.editorial-lead {
  @apply max-w-2xl text-lg text-pretty text-secondary sm:text-xl;
}

.editorial-meta {
  @apply flex flex-wrap gap-x-4 gap-y-2 border-b border-slate-200 pb-4 text-sm text-secondary;
}

.editorial-meta li:first-child {
  @apply font-bold;
}

.editorial-author-link {
  @apply underline decoration-emerald-700/50 underline-offset-4 hover:decoration-emerald-800;
}

.editorial-summary {
  @apply grid gap-3 rounded-xl bg-emerald-50/70 p-4 sm:grid-cols-3 sm:gap-4;
}

.editorial-summary li {
  @apply grid gap-1 text-sm leading-relaxed text-secondary;
}

.editorial-summary strong {
  @apply text-base font-bold text-emerald-950 sm:text-lg;
}

.editorial-jumps {
  @apply flex flex-wrap gap-x-4 gap-y-1;
}

.editorial-jumps a {
  @apply inline-flex min-h-11 items-center gap-2 rounded-sm font-bold text-emerald-800;
  @apply underline decoration-emerald-700/50 underline-offset-4 hover:decoration-emerald-800;
}

.editorial-cover {
  @apply mx-auto mt-6 h-auto w-full max-w-3xl rounded-2xl object-cover sm:mt-8;
  @apply lg:max-h-72;
}

.editorial-columns {
  @apply mx-auto mt-8 grid max-w-3xl gap-8 sm:mt-12;
}

.editorial-columns--with-toc {
  @apply lg:max-w-none lg:grid-cols-[14rem_minmax(0,1fr)] lg:gap-12;
}

.editorial-prose {
  @apply mx-auto min-w-0 max-w-3xl;
}

.editorial-toc :is(nav, details) {
  @apply rounded-xl border border-slate-200 p-4 lg:sticky lg:top-32;
  @apply lg:max-h-[calc(100dvh-9rem)] lg:overflow-y-auto;
}

.editorial-mobile-toc {
  @apply lg:hidden;
}

.editorial-mobile-toc summary {
  @apply cursor-pointer font-bold;
}

.editorial-mobile-toc[open] summary {
  @apply mb-3;
}

.editorial-desktop-toc {
  @apply hidden lg:block;
}

.editorial-toc h2 {
  @apply mb-3 text-base font-bold;
}

.editorial-toc ol {
  @apply grid gap-2 text-sm text-secondary sm:grid-cols-2 lg:grid-cols-1;
}

.editorial-toc a {
  @apply block rounded-sm hover:text-emerald-800 hover:underline;
}

.editorial-author {
  @apply mt-12 space-y-2 border-t border-slate-200 pt-6 text-sm text-secondary;
}

.editorial-author strong {
  @apply text-base;
}

.editorial-back:focus-visible,
.editorial-jumps a:focus-visible,
.editorial-author-link:focus-visible,
.editorial-toc :is(a, summary):focus-visible {
  @apply outline-2 outline-offset-2 outline-emerald-700;
}
</style>
