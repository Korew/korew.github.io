<template>
  <footer class="footer site-chrome">
    <div class="site-frame footer__inner">
      <p class="footer__copyright">{{ t('footer.copyright', { year }) }}</p>
      <div class="footer__links">
        <NuxtLinkLocale class="footer__contact" to="/contact">
          {{ t('nav.contact') }}
        </NuxtLinkLocale>
        <SocialLinks :label="t('footer.socialLinks')" />
      </div>
    </div>
  </footer>
</template>

<script setup lang="ts">
const { t } = useI18n()
const year = new Date().getFullYear()
</script>

<style scoped>
@reference "~/assets/css/main.css";

.footer {
  @apply border-t;
  background: var(--site-panel);
  border-color: var(--site-rule);
}

.footer__inner {
  @apply flex flex-wrap items-center justify-between gap-x-8 gap-y-2 py-4 text-sm;
}

.footer__copyright {
  color: var(--site-muted);
}

.footer__links {
  @apply flex flex-wrap items-center gap-3;
}

.footer__contact {
  @apply inline-flex min-h-10 items-center rounded-sm font-semibold;
  text-underline-offset: 0.25em;
}

.footer__contact:hover {
  color: var(--site-accent);
  text-decoration: underline;
}

@media (width < 40rem) {
  .footer__inner {
    @apply flex-col-reverse items-start;
  }
}
</style>
