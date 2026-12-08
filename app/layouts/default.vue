<template>
  <div class="page">
    <AppHeader />

    <main id="main-content" class="main" tabindex="-1">
      <slot />
    </main>

    <AppFooter />
  </div>
</template>

<style scoped>
@reference "tailwindcss";

.page {
  @apply flex flex-col;
  @apply min-h-dvh;
}

.main {
  @apply flex-grow;
  scroll-margin-top: var(--site-header-height);
}
</style>
