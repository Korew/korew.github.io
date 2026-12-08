<template>
  <figure v-if="kind === 'cycle'" class="ovdp-panel ovdp-plate ovdp-cycle-feature">
    <figcaption class="ovdp-plate-title">
      Від поповнення до погашення боргу
    </figcaption>
    <ol class="ovdp-cycle" role="list">
      <li v-for="(step, index) in steps" :key="step.title">
        <div class="ovdp-cycle-illustration" aria-hidden="true">
          <span>{{ index + 1 }}</span>
          <OvdpEditorialIcon :name="step.icon" />
        </div>
        <div class="ovdp-cycle-step">
          <strong>{{ step.title }}</strong>
          <span>{{ step.description }}</span>
        </div>
      </li>
    </ol>
    <div class="ovdp-cycle-model">
      <p class="ovdp-kicker">Припущення базової моделі</p>
      <dl>
        <div>
          <dt>Ціна паперу</dt>
          <dd>{{ uah(settings.bondPrice) }}</dd>
        </div>
        <div>
          <dt>Приріст ціни за папір на день</dt>
          <dd>{{ uah(settings.base.dailyAccrualPerBond, true) }}</dd>
        </div>
        <div>
          <dt>Днів інвестування за місяць</dt>
          <dd>{{ settings.base.investedDaysPerMonth }}</dd>
        </div>
        <div>
          <dt>Витрати на картку за місяць</dt>
          <dd>{{ uah(settings.monthlyFeePerCard) }}</dd>
        </div>
      </dl>
      <p class="ovdp-note">Модель враховує цілі папери. Приріст вартості не є щоденною виплатою.</p>
    </div>
    <dl class="ovdp-cycle-checks">
      <div>
        <dt>Строк і резерв</dt>
        <dd>Враховую вихідні та затримки виведення. Тримаю власний резерв на дату погашення.</dd>
      </div>
      <div>
        <dt>Після погашення</dt>
        <dd>Від отриманої суми віднімаю ціну купівлі та витрати.</dd>
      </div>
    </dl>
  </figure>
  <figure v-else class="ovdp-panel">
    <figcaption class="ovdp-figure-title">
      Модель пільгового періоду ({{ period.calendarDays }} день)
    </figcaption>
    <div class="ovdp-timeline" aria-hidden="true">
      <span
        :style="{
          width: `${(period.investedDays / period.calendarDays) * 100}%`,
        }"
      />
    </div>
    <dl class="ovdp-timeline-legend">
      <div>
        <dt>Кошти інвестовані</dt>
        <dd>{{ period.investedDays }} дні</dd>
      </div>
      <div>
        <dt>Запас часу та простій разом</dt>
        <dd>{{ bufferDays }} днів</dd>
      </div>
    </dl>
    <p class="ovdp-note">
      Ілюстрація двомісячної моделі. Фактичну дату погашення визначає договір із
      банком. Запас часу залежить від календаря, брокера й банку.
    </p>
  </figure>
</template>

<script setup lang="ts">
import { ovdp, uah } from '~/features/ovdp/model'

defineProps<{ kind: 'cycle' | 'timeline' }>()

const period = ovdp.gracePeriod
const bufferDays = period.calendarDays - period.investedDays
const settings = ovdp.calculator
const steps = [
  {
    icon: 'cards',
    title: 'Поповнення',
    description: 'Звіряю тарифи й умови пільгового періоду.',
  },
  {
    icon: 'bonds',
    title: 'Купівля ОВДП',
    description: 'Перевіряю ціну купівлі, викупу й дату погашення.',
  },
  {
    icon: 'accrual',
    title: 'Зміна вартості',
    description: 'Стежу за ціною паперів у портфелі.',
  },
  {
    icon: 'cashout',
    title: 'Продаж і виведення',
    description: 'Подаю заявку й виводжу виручку на рахунок.',
  },
  {
    icon: 'repay',
    title: 'Погашення картки',
    description: 'Повертаю борг до дати, встановленої банком.',
  },
] as const
</script>
