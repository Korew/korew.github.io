<template>
  <figure class="ovdp-monthly-feature">
    <figcaption class="ovdp-figure-title">
      Зафіксований результат за місяцями
    </figcaption>
    <p class="ovdp-note">
      Лютий–листопад 2026 року, грн. Шкала починається з нуля.
    </p>
    <div class="ovdp-monthly-chart">
      <p class="ovdp-month-mobile-scale" aria-hidden="true">
        <span>0</span><span>{{ number(maximum) }} грн</span>
      </p>
      <div class="ovdp-month-scale" aria-hidden="true">
        <span v-for="tick in ticks" :key="tick">{{ number(tick) }}</span>
      </div>
      <div class="ovdp-month-gridlines" aria-hidden="true">
        <span v-for="tick in ticks" :key="tick" />
      </div>
      <ul class="ovdp-months" role="list">
        <li v-for="row in ovdp.monthlyProfit" :key="row.month">
          <button
            type="button"
            :disabled="!ready"
            :aria-label="`${formatMonth(row.month)}: ${uah(row.amount, true)}`"
            :aria-pressed="selected.month === row.month"
            :style="{ '--bar-value': `${row.amount / maximum * 100}%` }"
            @click="selected = row"
            @focus="selected = row"
            @pointerenter="selected = row"
          >
            <span class="ovdp-month-column" aria-hidden="true">
              <span class="ovdp-month-track"><span class="ovdp-month-fill" /></span>
              <span class="ovdp-month-amount">{{ exactNumber(row.amount) }}</span>
            </span>
            <span class="ovdp-month-label" aria-hidden="true">{{
              formatMonth(row.month, true)
            }}</span>
          </button>
        </li>
      </ul>
    </div>
    <p class="ovdp-chart-value">
      <span>{{ formatMonth(selected.month) }}</span>
      <strong>{{ uah(selected.amount, true) }}</strong>
    </p>
    <div class="ovdp-recorded-total">
      <span>Зафіксовано за лютий–листопад 2026 року</span>
      <strong>{{ uah(ovdp.case.historicalRecordedProfit, true) }}</strong>
    </div>
    <details class="ovdp-details">
      <summary>Точні значення за місяцями</summary>
      <table>
        <thead>
          <tr>
            <th scope="col">Місяць</th>
            <th scope="col">Результат</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="row in ovdp.monthlyProfit" :key="row.month">
            <th scope="row">{{ formatMonth(row.month) }}</th>
            <td>{{ uah(row.amount, true) }}</td>
          </tr>
        </tbody>
        <tfoot>
          <tr>
            <th scope="row">Разом</th>
            <td>{{ uah(ovdp.case.historicalRecordedProfit, true) }}</td>
          </tr>
        </tfoot>
      </table>
    </details>
  </figure>
</template>

<script setup lang="ts">
import { formatMonth, number, ovdp, uah } from '~/features/ovdp/model'

const maximum =
  Math.ceil(Math.max(...ovdp.monthlyProfit.map(row => row.amount)) / 1000) *
  1000
const ticks = [maximum, maximum * 0.75, maximum * 0.5, maximum * 0.25, 0]
const exactNumber = new Intl.NumberFormat(ovdp.locale, {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
}).format
const selected = ref(ovdp.monthlyProfit[0]!)
const ready = ref(false)
onMounted(() => {
  ready.value = true
})
</script>
