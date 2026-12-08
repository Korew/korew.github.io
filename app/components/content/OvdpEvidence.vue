<template>
  <component
    :is="collapseLabel ? 'details' : 'div'"
    :id="group"
    class="ovdp-evidence-block"
    :class="{ 'ovdp-evidence-block--collapsible': collapseLabel }"
  >
    <summary v-if="collapseLabel">{{ collapseLabel }}</summary>
    <div class="ovdp-evidence" :class="{ 'ovdp-evidence--pair': figures.length > 1 }">
      <figure v-for="figure in figures" :key="figure.image">
        <img
          :src="`/images/blog/ovdp/${figure.image}.webp`"
          :alt="evidenceImages[figure.image].alt"
          :width="evidenceImages[figure.image].width"
          :height="evidenceImages[figure.image].height"
          :class="{
            'ovdp-evidence__portrait':
              evidenceImages[figure.image].height > evidenceImages[figure.image].width,
          }"
          loading="lazy"
          decoding="async"
        />
        <figcaption>{{ figure.caption }}</figcaption>
      </figure>
    </div>
  </component>
</template>

<script setup lang="ts">
import {
  evidence,
  evidenceImages,
  type EvidenceGroup,
} from '~/features/ovdp/evidence'

const props = defineProps<{ group: EvidenceGroup }>()
const figures = computed(() => evidence[props.group])
const collapsedGroups: Partial<Record<EvidenceGroup, string>> = {
  'brokers-ui': 'Каталог Inzhur і папір FIX у портфелі ICU',
  'ordinary-bond-spread': 'Приклад спреду на екрані ICU',
  'screenshot-broker-requisites': 'Екрани гаманця й поповнення Inzhur',
  'screenshot-payment-flow': 'Форма переказу за IBAN у Приват24',
  'screenshot-sale-withdrawal': 'Форми продажу в ICU та виведення в Inzhur',
}
const collapseLabel = computed(() => collapsedGroups[props.group])
</script>
