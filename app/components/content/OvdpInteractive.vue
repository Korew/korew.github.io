<template>
  <LazyOvdpMonthlyChart v-if="kind === 'monthly'" :hydrate-on-visible="viewportOptions" />
  <LazyOvdpIncomeCalculator v-else-if="kind === 'income'" :hydrate-on-visible="viewportOptions" />
  <LazyOvdpFundingCalculator v-else :hydrate-on-visible="viewportOptions" />
</template>

<script setup lang="ts">
defineProps<{ kind: 'monthly' | 'income' | 'funding' }>()

const viewportOptions = { rootMargin: '480px' }
</script>
