<template>
  <header ref="header" class="header site-chrome" @focusout="onFocusOut" @keydown.esc="onEscape">
    <a class="skip-link" href="#main-content" @click="closeMenu">{{ t('nav.skipToContent') }}</a>
    <div class="site-frame header__inner">
      <NuxtLinkLocale class="brand" to="/" @click="closeMenu">
        <AppLogo />
      </NuxtLinkLocale>

      <button
        ref="menuToggle"
        class="menu-toggle"
        type="button"
        aria-controls="site-menu"
        :aria-expanded="isMenuOpen"
        :aria-label="t(isMenuOpen ? 'nav.closeMenu' : 'nav.openMenu')"
        @click="isMenuOpen = !isMenuOpen"
      >
        <span class="menu-toggle__line" aria-hidden="true" />
        <span class="menu-toggle__line" aria-hidden="true" />
      </button>

      <div id="site-menu" class="menu" :class="{ 'menu--open': isMenuOpen }">
        <nav class="nav" :aria-label="t('nav.primary')">
          <NuxtLinkLocale
            v-for="section in sections"
            :key="section"
            class="nav__link"
            :to="'/' + section"
            :aria-current="currentSection(section)"
            @click="closeMenu"
          >
            {{ t('nav.' + section) }}
          </NuxtLinkLocale>
        </nav>
        <div class="languages" role="group" :aria-label="t('nav.language')">
          <span class="languages__label">{{ t('nav.language') }}</span>
          <button
            v-for="item in locales"
            :key="item.code"
            class="languages__button"
            type="button"
            :lang="item.code"
            :aria-label="item.name"
            :aria-pressed="locale === item.code"
            @click="changeLocale(item.code)"
          >
            {{ item.code.toUpperCase() }}
          </button>
        </div>
      </div>
    </div>
  </header>
</template>

<script setup lang="ts">
const sections = ['skills', 'experience', 'education', 'tools', 'blog', 'contact'] as const
const route = useRoute()
const { t, locale, locales, setLocale } = useI18n()
const localePath = useLocalePath()
const { isUkrainianOnly } = useBlogTranslation()

const header = useTemplateRef('header')
const menuToggle = useTemplateRef('menuToggle')
const isMenuOpen = ref(false)
let desktopMedia: MediaQueryList | undefined

function closeMenu() {
  isMenuOpen.value = false
}

function onEscape(event: KeyboardEvent) {
  if (isMenuOpen.value) {
    event.stopPropagation()
    menuToggle.value?.focus()
    closeMenu()
  }
}

function onFocusOut(event: FocusEvent) {
  if (event.relatedTarget instanceof Node && !header.value?.contains(event.relatedTarget)) {
    closeMenu()
  }
}

function onPointerDown(event: PointerEvent) {
  if (event.target instanceof Node && !header.value?.contains(event.target)) {
    closeMenu()
  }
}

onMounted(() => {
  document.addEventListener('pointerdown', onPointerDown)
  desktopMedia = window.matchMedia('(min-width: 48rem)')
  desktopMedia.addEventListener('change', closeMenu)
})

onBeforeUnmount(() => {
  document.removeEventListener('pointerdown', onPointerDown)
  desktopMedia?.removeEventListener('change', closeMenu)
})

watch(() => route.path, closeMenu)

async function changeLocale(code: (typeof locales.value)[number]['code']) {
  if (isMenuOpen.value) {
    menuToggle.value?.focus()
    closeMenu()
  }
  if (code === 'en' && isUkrainianOnly.value) {
    await navigateTo(localePath('/blog', code))
  } else if (code !== locale.value) {
    await setLocale(code)
  }
}

function currentSection(section: (typeof sections)[number]) {
  const target = localePath('/' + section).replace(/\/+$/, '')
  const currentPath = route.path.replace(/\/+$/, '')

  if (currentPath === target) return 'page'
  if (currentPath.startsWith(target + '/')) return 'location'
}
</script>

<style scoped>
@reference "~/assets/css/main.css";

.header {
  @apply sticky top-0 z-50 border-b;
  border-color: var(--site-rule);
  background: var(--color-white);
}

.header__inner {
  @apply flex items-center justify-between gap-4;
  min-height: calc(var(--site-header-height) - 1px);
}

.brand {
  @apply inline-flex shrink-0 items-center rounded-sm;
}

.skip-link {
  position: absolute;
  inset-block-start: 0.5rem;
  inset-inline-start: 1rem;
  z-index: 1;
}

.skip-link:not(:focus-visible) {
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip-path: inset(50%);
  white-space: nowrap;
}

.skip-link:focus-visible {
  border-radius: 0.25rem;
  padding: 0.5rem 0.75rem;
  background: white;
  font-size: 0.875rem;
  font-weight: 600;
  line-height: 1.25rem;
  outline: 2px solid var(--site-accent, currentColor);
  outline-offset: 2px;
}

.menu-toggle {
  @apply relative grid size-10 shrink-0 cursor-pointer place-items-center rounded md:hidden;
}

.menu-toggle__line {
  @apply absolute h-0.5 w-4 rounded-full bg-current;
  transition: transform 200ms var(--site-easing);
}

.menu-toggle__line:first-child {
  transform: translateY(-3px);
}

.menu-toggle__line:last-child {
  transform: translateY(3px);
}

.menu-toggle[aria-expanded="true"] .menu-toggle__line:first-child {
  transform: rotate(45deg);
}

.menu-toggle[aria-expanded="true"] .menu-toggle__line:last-child {
  transform: rotate(-45deg);
}

.menu {
  @apply hidden items-center gap-3 md:flex lg:gap-4;
}

.nav {
  @apply flex flex-wrap items-stretch lg:gap-2;
}

.nav__link {
  @apply relative flex items-center whitespace-nowrap px-2 text-sm font-semibold;
  min-height: calc(var(--site-header-height) - 1px);
  color: var(--site-muted);
  transition: color 200ms var(--site-easing);
}

.nav__link:is(:hover, [aria-current]) {
  color: var(--site-ink);
}

.nav__link:focus-visible {
  outline-offset: -3px;
}

.nav__link[aria-current]::after {
  @apply absolute inset-x-2 bottom-0 h-0.5;
  background: var(--primary);
  content: '';
}

.languages {
  @apply flex shrink-0 items-center gap-1 border-s ps-3 lg:ps-4;
  border-color: var(--site-rule);
}

.languages__label {
  @apply hidden;
}

.languages__button {
  @apply h-8 min-w-8 cursor-pointer rounded px-1 text-xs font-bold;
  color: var(--site-muted);
  transition: background-color 200ms var(--site-easing), color 200ms var(--site-easing);
}

.languages__button:hover,
.menu-toggle:hover {
  background: var(--site-panel);
}

.languages__button[aria-pressed="true"] {
  background: var(--site-accent-bg);
  color: var(--site-accent);
}

@media (width < 48rem) {
  .menu--open {
    @apply absolute inset-x-0 top-full flex flex-col items-stretch gap-3 border-b px-4 pt-2 pb-4;
    max-height: calc(100dvh - var(--site-header-height));
    overflow-y: auto;
    overscroll-behavior: contain;
    background: var(--color-white);
    border-color: var(--site-rule);
    box-shadow: 0 0.5rem 1.5rem color-mix(in srgb, var(--secondary) 10%, transparent);
  }

  .nav {
    @apply flex-col;
  }

  .nav__link {
    @apply min-h-12 border-b px-3 text-base;
    border-color: var(--site-rule);
  }

  .nav__link[aria-current] {
    color: var(--site-accent);
  }

  .nav__link[aria-current]::after {
    @apply inset-y-3 start-0 end-auto h-auto w-0.5 rounded-full;
  }

  .languages {
    @apply border-0 px-3;
  }

  .languages__label {
    @apply me-auto inline text-sm font-semibold;
    color: var(--site-muted);
  }

  .languages__button {
    @apply h-10 min-w-12 text-sm;
  }
}

@media (prefers-reduced-motion: reduce) {
  .menu-toggle__line,
  .nav__link,
  .languages__button {
    transition: none;
  }
}
</style>
