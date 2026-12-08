<template>
  <aside
    v-if="hasReferral"
    class="ovdp-referral"
    :class="`ovdp-referral--${placement}`"
  >
    <div>
      <strong>{{ heading }}</strong>
      <p>
        За стандартною програмою новий клієнт після реєстрації та верифікації за
        запрошенням отримує
        {{ ovdp.referral.standardCertificateCount }} сертифікатів Inzhur REIT. Я
        теж отримую винагороду. Подарункові сертифікати можна продати через
        {{ ovdp.referral.saleLockMonths }} місяців після нарахування. Для
        реєстрації кредит не потрібен.
      </p>
      <a href="https://www.inzhur.reit/referral-program">Умови реферальної програми Inzhur</a>
    </div>
    <ReferralLink class="ovdp-cta" :partner="ovdp.referral.primaryPartner">
      {{ action }}
    </ReferralLink>
  </aside>
</template>

<script setup lang="ts">
import { ovdp } from '~/features/ovdp/model'
import { referralLinks } from '../../../data/referral-links'
import ReferralLink from './ReferralLink.vue'

const props = defineProps<{
  placement: 'calculator' | 'registration' | 'conclusion'
}>()
const hasReferral = Boolean(referralLinks[ovdp.referral.primaryPartner]?.trim())
const heading = computed(() =>
  props.placement === 'conclusion'
    ? 'Моє запрошення до Inzhur'
    : 'Реєстрація в Inzhur'
)
const action = computed(() =>
  props.placement === 'registration'
    ? 'Відкрити запрошення'
    : 'Перейти до Inzhur за запрошенням'
)
</script>
