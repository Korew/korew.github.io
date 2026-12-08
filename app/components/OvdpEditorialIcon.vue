<template>
  <svg
    class="ovdp-editorial-icon"
    viewBox="0 0 64 64"
    fill="none"
    aria-hidden="true"
    focusable="false"
    stroke="currentColor"
    stroke-width="2"
    stroke-linecap="round"
    stroke-linejoin="round"
  >
    <g v-if="name === 'cards'">
      <rect
        class="ovdp-icon-paper"
        x="10" y="16" width="39" height="27" rx="5" transform="rotate(-14 10 16)"
      />
      <rect class="ovdp-icon-forest" x="14" y="22" width="42" height="29" rx="5" />
      <rect class="ovdp-icon-brass" x="21" y="30" width="9" height="7" rx="1.5" />
      <path class="ovdp-icon-ivory-stroke" d="M21 44h13m5 0h8" />
    </g>
    <g v-else-if="name === 'bank'">
      <path class="ovdp-icon-paper" d="m8 24 24-13 24 13v5H8z" />
      <path class="ovdp-icon-brass" d="M9 48h46v6H9z" />
      <path d="M15 48V29h6v19m8 0V29h6v19m8 0V29h6v19m-19-27h4" />
    </g>
    <g v-else-if="name === 'portfolio'">
      <rect class="ovdp-icon-paper" x="11" y="20" width="42" height="31" rx="5" />
      <path
        class="ovdp-icon-forest"
        d="M11 25a5 5 0 0 1 5-5h32a5 5 0 0 1 5 5v8a7 7 0 0 1-7 7H18a7 7 0 0 1-7-7z"
      />
      <path d="M25 20v-4a3 3 0 0 1 3-3h8a3 3 0 0 1 3 3v4" />
      <rect class="ovdp-icon-brass" x="28" y="36" width="8" height="7" rx="2" />
    </g>
    <g v-else-if="name === 'accrual'">
      <path class="ovdp-icon-paper" d="M13 36h9v16h-9zm14-9h9v25h-9zm14-10h9v35h-9z" />
      <path class="ovdp-icon-brass" d="M41 17h9v35h-9z" />
      <path d="M9 52h46M15 27l19-14 12-4m0 0-4 8m4-8-8 1" />
    </g>
    <g v-else-if="name === 'bonds'">
      <rect class="ovdp-icon-paper" x="15" y="8" width="34" height="48" rx="4" />
      <path d="M22 18h20m-20 6h20m-20 6h15m-15 6h8" />
      <circle class="ovdp-icon-brass" cx="39" cy="43" r="6" />
      <path d="m37 43 2 2 3-4" />
    </g>
    <g v-else-if="name === 'cashout'">
      <rect class="ovdp-icon-paper" x="10" y="14" width="43" height="40" rx="5" />
      <path class="ovdp-icon-forest" d="M10 19a5 5 0 0 1 5-5h33a5 5 0 0 1 5 5v7H10z" />
      <path d="M20 10v8m23-8v8m-25 17h3m6 0h3m-12 8h3m6 0h3" />
      <circle class="ovdp-icon-brass" cx="45" cy="44" r="10" />
      <path d="m41 44 3 3 5-5" />
    </g>
    <g v-else>
      <rect class="ovdp-icon-paper" x="9" y="21" width="41" height="28" rx="4" />
      <path class="ovdp-icon-forest" d="M9 27h41v7H9z" />
      <path d="M16 41h12" />
      <circle class="ovdp-icon-brass" cx="47" cy="43" r="11" />
      <path d="m42 43 4 4 6-7" />
    </g>
  </svg>
</template>

<script setup lang="ts">
defineProps<{ name: 'cards' | 'bank' | 'portfolio' | 'accrual' | 'bonds' | 'cashout' | 'repay' }>()
</script>

<style scoped>
.ovdp-editorial-icon {
  color: var(--color-emerald-950);
  stroke: currentColor;
}

.ovdp-icon-paper {
  fill: var(--color-stone-100);
}

.ovdp-icon-forest {
  fill: var(--color-emerald-800);
}

.ovdp-icon-brass {
  fill: var(--color-amber-200);
}

.ovdp-icon-ivory-stroke {
  stroke: var(--color-stone-100);
}
</style>
