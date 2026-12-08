<template>
  <span class="logo">
    <img class="logo__mark" src="/favicon-96x96.png" alt="" width="32" height="32">
    {{ t('Roman Korenchuk') }}
  </span>
</template>

<script setup lang="ts">
const { t } = useI18n()
</script>

<style scoped>
@reference "~/assets/css/main.css";

.logo {
  @apply inline-flex items-center gap-2 whitespace-nowrap text-base font-bold tracking-tight;
}

.logo__mark {
  @apply shrink-0 rounded-lg border;
  border-color: var(--site-rule);
}
</style>
