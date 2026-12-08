import images from './images.json'
import { formatDate, number, ovdp, percent, uah } from './model'

type ImageId = keyof typeof images
type EvidenceItem = { image: ImageId, caption: string }

const { inzhurTrade, privatQuotes, icuCardFunding } = ovdp.screenshotEvidence
const [smallQuote, cappedQuote] = privatQuotes as [
  (typeof privatQuotes)[number],
  (typeof privatQuotes)[number],
]

export const evidence = {
  'brokers-ui': [
    {
      image: 'inzhur-bond-list',
      caption:
        'Каталог Inzhur зі спеціальними та звичайними випусками. Ціни на знімку історичні.',
    },
    {
      image: 'icu-fix-holding',
      caption: 'Позначка FIX у портфелі ICU. На знімку вже придбана облігація.',
    },
  ],
  'inzhur-zero-spread-history': [
    {
      image: 'inzhur-zero-spread-history',
      caption: [
        formatDate(inzhurTrade.date),
        `Купівля ${number(inzhurTrade.quantity)} паперів ${inzhurTrade.isin}`,
        `за ${uah(inzhurTrade.purchaseTotal, true)}.`,
        `Продаж за ${uah(inzhurTrade.saleTotal, true)}. Сторонні операції закрито.`,
      ].join(' '),
    },
  ],
  'ordinary-bond-spread': [
    {
      image: 'icu-ordinary-bond-spread',
      caption:
        'Звичайна ОВДП в ICU. На момент знімка ціни становили 1 057,16 і 1 050,47 грн. ' +
        'Спред становив 6,69 грн за папір.',
    },
  ],
  'privat-fee-quotes': [
    {
      image: 'privat-payment-1000',
      caption: `Приват24 показав ${uah(smallQuote.gatewayFee)} за зарахування ` +
        `${uah(smallQuote.credited)}. Екран перед підтвердженням.`,
    },
    {
      image: 'privat-payment-199950',
      caption: `Приват24 показав ${uah(cappedQuote.gatewayFee)} за зарахування ` +
        `${uah(cappedQuote.credited)}. Разом до списання ${uah(cappedQuote.total)}.`,
    },
  ],
  'icu-funding-evidence': [
    {
      image: 'icu-card-funding',
      caption: `Історичний екран ICU. Комісія ${percent(icuCardFunding.feeRate * 100)}, до ` +
        `${icuCardFunding.maxTransactionsPerMonth} платежів на місяць на загальну суму до ` +
        `${uah(icuCardFunding.maxMonthlyTotal)}.`,
    },
  ],
  'screenshot-broker-requisites': [
    {
      image: 'inzhur-wallet',
      caption:
        'Кнопки поповнення й виведення в гаманці Inzhur. Баланси закрито.',
    },
    {
      image: 'inzhur-funding',
      caption: 'Вибір банку в Inzhur. Реквізити беріть зі свого кабінету.',
    },
  ],
  'screenshot-payment-flow': [
    {
      image: 'privat-iban-form',
      caption:
        'Форма платежу в Приват24. IBAN, дані платника й призначення платежу закрито.',
    },
  ],
  'screenshot-special-offer': [
    {
      image: 'inzhur-bond-details',
      caption:
        'Деталі випуску UA4000239016 у каталозі Inzhur перед створенням заявки.',
    },
  ],
  'screenshot-sale-withdrawal': [
    {
      image: 'icu-fix-sale',
      caption:
        'ICU. Форма заявки на продаж паперу FIX з опцією виведення коштів.',
    },
    {
      image: 'inzhur-withdrawal',
      caption:
        'Inzhur. Форма виведення коштів із закритими реквізитами й балансом.',
    },
  ],
  'pro-liquidity': [
    {
      image: 'pro-liquidity',
      caption: 'Ілюстрація до управління строками та ліквідністю.',
    },
  ],
  'reit-property': [
    {
      image: 'reit-property',
      caption:
        'Ілюстративне зображення комерційної нерухомості; не конкретний об’єкт фонду Inzhur.',
    },
  ],
  'risk-liquidity': [
    {
      image: 'risk-liquidity',
      caption: 'Ілюстрація до ризику затримки коштів перед датою погашення.',
    },
  ],
} satisfies Record<string, EvidenceItem[]>

export type EvidenceGroup = keyof typeof evidence

export const evidenceImages = images
