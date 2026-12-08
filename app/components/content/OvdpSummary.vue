<template>
  <section class="ovdp-panel ovdp-plate ovdp-results-feature" aria-labelledby="ovdp-results-title">
    <header class="ovdp-plate-heading">
      <p class="ovdp-kicker">Особисті дані станом на {{ formatDate(ovdp.snapshotDate) }}</p>
      <h3 id="ovdp-results-title" class="ovdp-plate-title">Мій результат</h3>
    </header>
    <dl class="ovdp-metrics">
      <div v-for="metric in metrics" :key="metric.label" class="ovdp-result-metric">
        <dt><OvdpEditorialIcon :name="metric.icon" /> {{ metric.label }}</dt>
        <dd>{{ metric.value }}</dd>
        <dd class="ovdp-note">{{ metric.note }}</dd>
      </div>
    </dl>
    <dl class="ovdp-case-counts">
      <div>
        <dt><OvdpEditorialIcon name="cards" /> Картки</dt>
        <dd>{{ number(snapshot.cardCount) }}</dd>
      </div>
      <div>
        <dt><OvdpEditorialIcon name="bank" /> Банки</dt>
        <dd>{{ number(snapshot.bankCount) }}</dd>
      </div>
    </dl>

    <OvdpInteractive kind="monthly" />
    <OvdpBreakdown kind="growth" />
  </section>
</template>

<script setup lang="ts">
import { formatDate, number, ovdp, uah } from '~/features/ovdp/model'
import OvdpBreakdown from './OvdpBreakdown.vue'
import OvdpInteractive from './OvdpInteractive.vue'

const snapshot = ovdp.case
const metrics = [
  {
    icon: 'cards',
    label: 'Сумарний кредитний ліміт',
    value: uah(snapshot.totalCreditLimit),
    note: 'Доступний ліміт відрізняється від суми боргу.',
  },
  {
    icon: 'portfolio',
    label: 'Вартість портфеля ОВДП',
    value: uah(snapshot.portfolioValue, true),
    note: `${number(snapshot.actualBondCount)} облігації`,
  },
  {
    icon: 'accrual',
    label: 'Денний приріст вартості',
    value: uah(snapshot.dailyPortfolioAccrual, true),
    note: 'Приріст ціни до витрат. Щоденних виплат немає.',
  },
] as const
</script>
