<template>
  <section
    class="ovdp-calculator ovdp-panel ovdp-plate ovdp-funding"
    aria-labelledby="ovdp-fee-title"
  >
    <header class="ovdp-plate-heading">
      <h3 id="ovdp-fee-title" class="ovdp-plate-title">Порівняння комісій за поповнення</h3>
      <p class="ovdp-note">Ставки для трьох способів оплати з прикладу автора.</p>
    </header>

    <div class="ovdp-funding-comparison">
      <ul class="ovdp-rate-list" role="list">
        <li v-for="method in methods" :key="method.id">
          <OvdpEditorialIcon :name="method.icon" />
          <div>
            <strong>{{ method.label }}</strong>
            <p>{{ method.note }}</p>
          </div>
          <span>{{ percent(method.rate * 100) }}</span>
        </li>
      </ul>
      <div class="ovdp-gateway-examples">
        <h4>Приклади комісії Приват24</h4>
        <dl>
          <div v-for="example in gatewayExamples" :key="example.amount">
            <dt>{{ uah(example.amount) }}</dt>
            <dd>
              <span aria-hidden="true">→</span>
              <strong>{{ uah(example.fees.privat) }}</strong>
              <span>
                ({{ example.amount === rates.illustrativeMaxCreditAmount ? '≈ ' : '' }}{{
                  rateFor(example.fees.privat, example.amount)
                }})
              </span>
            </dd>
          </div>
        </dl>
      </div>
    </div>
    <p id="ovdp-funding-note" class="ovdp-note">
      Дія в цьому прикладі використовує платіж через Укргазбанк. Комісія
      Приват24 змодельована за спостереженнями автора. Можливі витрати банку,
      який випустив картку, сюди не входять.
    </p>

    <div class="ovdp-funding-live">
      <h4>Розрахунок для вашої суми</h4>
      <div class="ovdp-fields">
        <label>
          Сума до зарахування, грн
          <input
            v-model="amountInput"
            :disabled="!ready"
            type="number"
            min="0"
            step="any"
            inputmode="decimal"
            :aria-invalid="!fees"
            :aria-describedby="fees ? 'ovdp-funding-note' : 'ovdp-fee-error ovdp-funding-note'"
          />
          <span v-if="!fees" id="ovdp-fee-error" class="ovdp-error">Введіть число від 0 грн.</span>
        </label>
      </div>
      <div aria-live="polite" aria-atomic="true">
        <dl v-if="fees" class="ovdp-fee-results">
          <div v-for="method in methods" :key="method.id">
            <dt>{{ method.label }}</dt>
            <dd>{{ uah(fees[method.id], true) }}</dd>
            <dd class="ovdp-note">
              {{ rateFor(fees[method.id], amount) }} від суми поповнення
            </dd>
          </div>
        </dl>
      </div>
    </div>
    <details class="ovdp-details">
      <summary>Приклади для фіксованих сум</summary>
      <ArticleTable label="Комісії за різних сум поповнення">
        <table>
          <thead>
            <tr>
              <th scope="col">Поповнення</th>
              <th v-for="method in methods" :key="method.id" scope="col">
                {{ method.label }}
              </th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="example in examples" :key="example.amount">
              <th scope="row">{{ uah(example.amount) }}</th>
              <td v-for="method in methods" :key="method.id">
                {{ uah(example.fees[method.id], true) }}
              </td>
            </tr>
          </tbody>
        </table>
      </ArticleTable>
    </details>
  </section>
</template>

<script setup lang="ts">
import {
  calculateFundingFees,
  ovdp,
  percent,
  readNumber,
  uah,
} from '~/features/ovdp/model'
import ArticleTable from './ArticleTable.vue'

const ready = ref(false)
onMounted(() => {
  ready.value = true
})
const amountInput = ref<number | string>(ovdp.fundingFees.defaultAmount)
const amount = computed(() => readNumber(amountInput.value))
const fees = computed(() => calculateFundingFees(amount.value))
const rates = ovdp.fundingFees
const methods = [
  {
    id: 'diia', label: 'Дія через Укргазбанк', icon: 'bank',
    rate: rates.diiaUkrgasbankRate, note: 'Купівля військових облігацій',
  },
  {
    id: 'portmone', label: 'ICU через Portmone', icon: 'portfolio',
    rate: rates.icuPortmoneRate, note: 'Поповнення рахунку ICU',
  },
  {
    id: 'privat', label: 'Приват24 за IBAN', icon: 'cards',
    rate: rates.privatGatewayRate,
    note: `Від ${uah(rates.privatGatewayMin)} до ${uah(rates.privatGatewayMax)} за моделлю`,
  },
] as const
const gatewayAmounts = [25000, 100000, rates.illustrativeMaxCreditAmount]
const examples = [
  10000,
  50000,
  ...gatewayAmounts,
].sort((first, second) => first - second)
  .flatMap(amount => {
    const fees = calculateFundingFees(amount)
    return fees ? [{ amount, fees }] : []
  })
const gatewayExamples = examples.filter(example => gatewayAmounts.includes(example.amount))

function rateFor(fee: number, credited: number) {
  const ratio = credited === 0 ? 0 : (fee / credited) * 100
  return Number.isFinite(ratio) ? percent(ratio) : 'Понад 100%'
}
</script>
