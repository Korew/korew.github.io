<template>
  <div class="article-table" role="region" :aria-label="label" tabindex="0">
    <slot />
  </div>
</template>

<script setup lang="ts">
defineProps<{ label: string }>()
</script>
