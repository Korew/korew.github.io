<template>
  <aside
    v-if="hasReferral"
    class="ovdp-referral"
    :class="`ovdp-referral--${placement}`"
  >
    <div>
      <strong>Подарункові сертифікати за реєстрацію в Inzhur</strong>
      <p>
        Якщо ви новий клієнт, після реєстрації за запрошенням і верифікації
        ви отримаєте {{ ovdp.referral.standardCertificateCount }} сертифікатів
        Inzhur REIT за стандартною програмою. Продати їх можна через
        {{ ovdp.referral.saleLockMonths }} місяців після нарахування.
        Для реєстрації кредит не потрібен. Я також отримую винагороду за запрошення.
      </p>
      <a href="https://www.inzhur.reit/referral-program">Умови реферальної програми Inzhur</a>
    </div>
    <ReferralLink class="ovdp-cta" :partner="ovdp.referral.primaryPartner">
      Зареєструватися в Inzhur
    </ReferralLink>
  </aside>
</template>

<script setup lang="ts">
import { ovdp } from '~/features/ovdp/model'
import { referralLinks } from '../../../data/referral-links'
import ReferralLink from './ReferralLink.vue'

defineProps<{
  placement: 'calculator' | 'registration' | 'conclusion'
}>()
const hasReferral = Boolean(referralLinks[ovdp.referral.primaryPartner]?.trim())
</script>
