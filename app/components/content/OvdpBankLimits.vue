<template>
  <figure class="ovdp-panel">
    <figcaption class="ovdp-figure-title">
      Кредитні ліміти за банками
    </figcaption>
    <p class="ovdp-note">
      {{ number(ovdp.case.cardCount) }} карток у
      {{ number(ovdp.case.bankCount) }} банках. Мої доступні ліміти станом на
      {{ formatDate(ovdp.snapshotDate) }}.
    </p>
    <ul class="ovdp-bars" role="list">
      <li v-for="bank in bankLimits" :key="bank.bank">
        <div class="ovdp-bar-label">
          <ReferralLink v-if="bank.partner" :partner="bank.partner">
            {{
              bank.bank
            }}
          </ReferralLink>
          <span v-else>{{ bank.bank }}</span>
          <strong>{{ uah(bank.limit) }}</strong>
        </div>
        <span class="ovdp-track" aria-hidden="true">
          <span
            class="ovdp-fill"
            :style="{
              width: `${(bank.limit / ovdp.case.totalCreditLimit) * 100}%`,
            }"
          />
        </span>
      </li>
    </ul>
    <details class="ovdp-details">
      <summary>Ліміти за окремими картками</summary>
      <ArticleTable label="Персональні кредитні ліміти за картками">
        <table>
          <thead>
            <tr>
              <th scope="col">Банк</th>
              <th scope="col">Картка</th>
              <th scope="col">Мій ліміт</th>
            </tr>
          </thead>
          <tbody>
            <tr
              v-for="card in ovdp.cards"
              :key="`${card.bank}-${card.product}`"
            >
              <th scope="row">{{ card.bank }}</th>
              <td>{{ card.product }}</td>
              <td>{{ uah(card.limit) }}</td>
            </tr>
          </tbody>
          <tfoot>
            <tr>
              <th scope="row">Разом</th>
              <td>{{ number(ovdp.case.cardCount) }} карток</td>
              <td>{{ uah(ovdp.case.totalCreditLimit) }}</td>
            </tr>
          </tfoot>
        </table>
      </ArticleTable>
    </details>
  </figure>
</template>

<script setup lang="ts">
import {
  bankLimits,
  formatDate,
  number,
  ovdp,
  uah,
} from '~/features/ovdp/model'
import ArticleTable from './ArticleTable.vue'
import ReferralLink from './ReferralLink.vue'
</script>
