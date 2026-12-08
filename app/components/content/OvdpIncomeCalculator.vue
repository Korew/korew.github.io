<template>
  <section
    class="ovdp-calculator ovdp-panel"
    aria-labelledby="ovdp-income-title"
  >
    <div class="ovdp-calculator-heading">
      <h3 id="ovdp-income-title">Прогноз за вашим лімітом</h3>
      <button
        ref="methodButton"
        class="ovdp-text-button"
        type="button"
        :disabled="!ready"
        @click="openMethod"
      >
        Як ми рахуємо
      </button>
    </div>

    <div class="ovdp-fields">
      <label>
        Кредитний ліміт, грн
        <input
          v-model="limitInput"
          :disabled="!ready"
          type="number"
          min="0"
          step="any"
          inputmode="decimal"
          :aria-invalid="Boolean(limitError)"
          :aria-describedby="limitError ? 'ovdp-limit-error' : undefined"
        />
        <span v-if="limitError" id="ovdp-limit-error" class="ovdp-error">{{
          limitError
        }}</span>
      </label>
      <label>
        Кількість карток
        <input
          v-model="cardsInput"
          :disabled="!ready"
          type="number"
          min="0"
          step="1"
          inputmode="numeric"
          :aria-invalid="Boolean(cardsError)"
          :aria-describedby="cardsError ? 'ovdp-cards-error' : undefined"
        />
        <span v-if="cardsError" id="ovdp-cards-error" class="ovdp-error">{{
          cardsError
        }}</span>
      </label>
    </div>

    <fieldset class="ovdp-scenarios" :disabled="!ready">
      <legend>Сценарій</legend>
      <label v-for="option in scenarios" :key="option.id">
        <input
          v-model="scenario"
          type="radio"
          name="ovdp-scenario"
          :value="option.id"
        />
        <span>{{ option.label }}</span>
      </label>
    </fieldset>

    <div class="ovdp-calculator-result" aria-live="polite" aria-atomic="true">
      <template v-if="result">
        <p class="ovdp-kicker">
          {{
            result.monthly < 0
              ? 'Модельні витрати за місяць'
              : 'Прогноз за місяць'
          }}
        </p>
        <p class="ovdp-result">{{ uah(Math.abs(result.monthly)) }}</p>
        <dl class="ovdp-result-detail">
          <div>
            <dt>
              {{ result.annual < 0 ? 'Витрати за рік' : 'Оцінка за рік' }}
            </dt>
            <dd>{{ uah(Math.abs(result.annual)) }}</dd>
          </div>
          <div
            v-if="
              result.annualizedPercent !== null
                && Number.isFinite(result.annualizedPercent)
            "
          >
            <dt>Річний результат до ліміту</dt>
            <dd>{{ percent(result.annualizedPercent) }}</dd>
          </div>
          <div>
            <dt>Кількість облігацій</dt>
            <dd>{{ number(result.bondCount) }}</dd>
          </div>
          <div>
            <dt>Залишок після купівлі</dt>
            <dd>{{ uah(result.remainder, true) }}</dd>
          </div>
        </dl>
      </template>
      <p v-else class="ovdp-note">
        {{
          limitError || cardsError
            ? 'Виправте зазначені поля, щоб побачити прогноз.'
            : 'Сума завелика для розрахунку.'
        }}
      </p>
    </div>
    <p class="ovdp-note">
      Оцінка передбачає доступність усього ліміту та збереження пільгового
      періоду й умов викупу. Кредитні відсотки, ціна дострокового продажу та
      індивідуальні тарифи можуть суттєво змінити результат.
    </p>

    <dialog
      ref="methodDialog"
      class="ovdp-dialog"
      aria-labelledby="ovdp-method-title"
      @close="methodButton?.focus()"
      @keydown.tab.prevent="closeButton?.focus()"
    >
      <h3 id="ovdp-method-title" ref="methodTitle" tabindex="-1">Як ми рахуємо</h3>
      <ul>
        <li>
          Ціна однієї ОВДП — {{ uah(settings.bondPrice) }}. Купуємо лише ціле
          число паперів.
        </li>
        <li>
          Базова стратегія:
          {{ uah(settings.base.dailyAccrualPerBond, true) }} приросту на папір
          за день × {{ settings.base.investedDaysPerMonth }} днів на місяць.
        </li>
        <li>
          PRO: {{ uah(settings.pro.dailyAccrualPerBond, true) }} на папір за
          день × {{ settings.pro.investedDaysPerMonth }} днів. Це округлений
          середній показник портфеля зі спеціальних і довгострокових випусків.
        </li>
        <li>
          Комісії: {{ uah(settings.monthlyFeePerCard) }} на місяць на кожну
          кредитну картку. Окремі тарифи карток та підписки не враховані.
          За два місяці це {{ uah(settings.monthlyFeePerCard * 2) }},
          з яких {{ uah(ovdp.fundingFees.privatGatewayMax) }} — комісія за платіж,
          а решта — запас на супутні витрати.
        </li>
        <li>
          У PRO невикористаний залишок моделюємо за сукупною чистою дохідністю
          REIT
          {{ percent(settings.pro.residualAnnualTotalReturn * 100) }} річних. Це
          припущення, а не ставка гарантованих дивідендів.
        </li>
        <li>
          Розрахунок передбачає збереження пільгового періоду та умов викупу.
          Кредитні відсотки, збитки від продажу й індивідуальні витрати можуть
          суттєво зменшити результат. Річний прогноз — 12 місячних результатів
          без капіталізації.
        </li>
      </ul>
      <form method="dialog">
        <button ref="closeButton" class="ovdp-cta" type="submit">Закрити</button>
      </form>
    </dialog>
  </section>
</template>

<script setup lang="ts">
import {
  calculateIncome,
  number,
  ovdp,
  percent,
  readNumber,
  uah,
  type Scenario,
} from '~/features/ovdp/model'

const settings = ovdp.calculator
const ready = ref(false)
onMounted(() => {
  ready.value = true
})
const limitInput = ref<number | string>(settings.defaultCreditLimit)
const cardsInput = ref<number | string>(settings.defaultCardCount)
const scenario = ref<Scenario>(
  settings.defaultScenario === 'pro' ? 'pro' : 'base'
)
const scenarios = [
  { id: 'base', label: 'Базовий' },
  { id: 'pro', label: 'PRO' },
] as const

const limit = computed(() => readNumber(limitInput.value))
const cards = computed(() => readNumber(cardsInput.value))
const limitError = computed(() =>
  Number.isFinite(limit.value) && limit.value >= 0
    ? ''
    : 'Введіть число від 0 грн.'
)
const cardsError = computed(() => {
  if (!Number.isInteger(cards.value) || cards.value < 0) {
    return 'Введіть ціле невід’ємне число.'
  }

  return limit.value > 0 && cards.value === 0
    ? 'Для ненульового ліміту вкажіть щонайменше одну картку.'
    : ''
})
const result = computed(() =>
  calculateIncome(limit.value, cards.value, scenario.value)
)
const methodDialog = useTemplateRef<HTMLDialogElement>('methodDialog')
const methodButton = useTemplateRef<HTMLButtonElement>('methodButton')
const methodTitle = useTemplateRef<HTMLHeadingElement>('methodTitle')
const closeButton = useTemplateRef<HTMLButtonElement>('closeButton')

function openMethod() {
  methodDialog.value?.showModal()
  methodTitle.value?.focus()
}
</script>
