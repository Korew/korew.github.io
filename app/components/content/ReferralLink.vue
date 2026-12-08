<template>
  <a v-if="href" :href rel="sponsored">
    <slot />
  </a>
  <slot v-else />
</template>

<script setup lang="ts">
import { referralLinks } from '../../../data/referral-links'

const props = defineProps<{ partner: string }>()

const href = computed(() => {
  const url = referralLinks[props.partner]
  return typeof url === 'string' ? url.trim() : ''
})
</script>
