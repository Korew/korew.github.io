<template>
  <ul class="links" :aria-label="label">
    <li v-for="link in socialLinks" :key="link.id">
      <a
        class="link"
        :href="link.href"
        :aria-label="link.label"
        :title="link.label"
        target="_blank"
        rel="noopener noreferrer me"
      >
        <Icon :name="link.icon" class="size-4" aria-hidden="true" />
      </a>
    </li>
  </ul>
</template>

<script setup lang="ts">
import { socialLinks } from '../../data/social-links'

defineProps<{ label: string }>()
</script>

<style scoped>
@reference "~/assets/css/main.css";

.links {
  @apply flex items-center border-s ps-2;
  border-color: var(--site-rule);
}

.link {
  @apply grid size-10 place-items-center rounded-md;
  color: var(--site-muted);
  transition: background-color 200ms var(--site-easing), color 200ms var(--site-easing);
}

.link:hover {
  background: var(--site-accent-bg);
  color: var(--site-accent);
}

@media (prefers-reduced-motion: reduce) {
  .link {
    transition: none;
  }
}
</style>
