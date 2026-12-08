<template>
  <a :href="referralLinks[partner]" rel="sponsored">
    <slot />
  </a>
</template>

<script setup lang="ts">
import { referralLinks } from '../../../data/referral-links'

defineProps<{ partner: string }>()
</script>
