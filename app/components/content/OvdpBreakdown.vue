<template>
  <figure v-if="kind === 'growth'" class="ovdp-growth">
    <figcaption class="ovdp-figure-title">Як зріс кредитний ліміт</figcaption>
    <ol class="ovdp-growth-points" role="list">
      <li>
        <span>Початок 2026 року</span>
        <strong>{{ uah(snapshot.initialCreditLimit) }}</strong>
      </li>
      <li class="ovdp-growth-arrow" aria-hidden="true">→</li>
      <li>
        <span>{{ formatDate(ovdp.snapshotDate) }}</span>
        <strong>{{ uah(snapshot.totalCreditLimit) }}</strong>
      </li>
    </ol>
    <p class="ovdp-note">
      Ліміт зріс у <strong>{{ growth }} раза</strong>. Діаграма показує два наявні спостереження.
    </p>
  </figure>

  <figure v-else class="ovdp-panel ovdp-plate ovdp-allocation">
    <figcaption class="ovdp-plate-title">Структура портфеля ОВДП</figcaption>
    <div class="ovdp-portfolio-value">
      <span>Вартість портфеля станом на {{ formatDate(ovdp.snapshotDate) }}</span>
      <strong>{{ uah(snapshot.portfolioValue, true) }}</strong>
    </div>

    <div class="ovdp-allocation-visual">
      <div class="ovdp-donut" aria-hidden="true">
        <svg viewBox="0 0 160 160">
          <path
            v-for="row in allocation"
            :key="row.id"
            :data-segment="row.id"
            :d="row.arc"
          />
        </svg>
        <div class="ovdp-donut-center">
          <strong>{{ uah(allocationTotal) }}</strong>
          <span>Округлений<br>розподіл</span>
        </div>
      </div>

      <dl class="ovdp-allocation-legend">
        <div v-for="row in allocation" :key="row.id" :data-segment="row.id">
          <dt>{{ row.label }}</dt>
          <dd>
            <strong>{{ uah(row.amount) }}</strong>
            <span>{{ formatShare(row.share / 100) }}</span>
          </dd>
        </div>
      </dl>
    </div>
    <p class="ovdp-note">
      Приблизно {{ special }}% у спеціальних випусках і {{ 100 - special }}% у довгострокових.
      Частки розраховані з округленого підсумку {{ uah(allocationTotal) }}.
    </p>
  </figure>
</template>

<script setup lang="ts">
import { allocationTotal, formatDate, ovdp, uah } from '~/features/ovdp/model'

defineProps<{ kind: 'growth' | 'allocation' }>()

const snapshot = ovdp.case
const growth = new Intl.NumberFormat(ovdp.locale, { maximumFractionDigits: 2 })
  .format(snapshot.totalCreditLimit / snapshot.initialCreditLimit)
const formatShare = new Intl.NumberFormat(ovdp.locale, {
  style: 'percent',
  minimumFractionDigits: 1,
  maximumFractionDigits: 1,
}).format

let offset = 0
const allocation = ovdp.portfolioAllocationRounded.map(row => {
  const share = row.amount / allocationTotal * 100
  const arc = donutSlice(offset, offset + share)
  offset += share
  return { ...row, share, arc }
})
const special = Math.round(allocation
  .filter(row => row.id !== 'icu-long-term')
  .reduce((sum, row) => sum + row.share, 0))

function donutSlice(start: number, end: number) {
  const outer = 76
  const inner = 54
  const largeArc = end - start > 50 ? 1 : 0
  const point = (part: number, radius: number) => {
    const angle = part / 100 * Math.PI * 2 - Math.PI / 2
    return `${80 + radius * Math.cos(angle)} ${80 + radius * Math.sin(angle)}`
  }

  return [
    `M ${point(start, outer)} A ${outer} ${outer} 0 ${largeArc} 1 ${point(end, outer)}`,
    `L ${point(end, inner)} A ${inner} ${inner} 0 ${largeArc} 0 ${point(start, inner)} Z`,
  ].join(' ')
}
</script>
