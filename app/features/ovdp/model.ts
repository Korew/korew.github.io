import data from './data.json'

export const ovdp = data
export type Scenario = 'base' | 'pro'

export function readNumber(input: number | string): number {
  if (typeof input === 'string' && !input.trim()) {
    return NaN
  }

  return Number(input)
}

export function calculateIncome(
  creditLimit: number,
  cardCount: number,
  scenario: Scenario
) {
  if (
    !Number.isFinite(creditLimit) ||
    creditLimit < 0 ||
    !Number.isInteger(cardCount) ||
    cardCount < 0 ||
    (creditLimit > 0 && cardCount === 0)
  ) {
    return null
  }

  const settings = data.calculator
  const bondCount = Math.floor(creditLimit / settings.bondPrice)
  const remainder = creditLimit - bondCount * settings.bondPrice
  const fees = cardCount * settings.monthlyFeePerCard
  const { dailyAccrualPerBond, investedDaysPerMonth } = settings[scenario]
  const residualReturn =
    scenario === 'pro'
      ? (remainder * settings.pro.residualAnnualTotalReturn) / 12
      : 0
  const monthly =
    bondCount * dailyAccrualPerBond * investedDaysPerMonth +
    residualReturn -
    fees
  const annual = monthly * 12

  if (!Number.isFinite(annual)) {
    return null
  }

  const annualizedPercent =
    creditLimit > 0 ? (annual / creditLimit) * 100 : null

  return { bondCount, remainder, fees, monthly, annual, annualizedPercent }
}

export function calculateFundingFees(amount: number) {
  if (!Number.isFinite(amount) || amount < 0) {
    return null
  }

  const fees = data.fundingFees

  return {
    diia: amount * fees.diiaUkrgasbankRate,
    portmone: amount * fees.icuPortmoneRate,
    privat:
      amount > 0
        ? Math.min(
            fees.privatGatewayMax,
            Math.max(fees.privatGatewayMin, amount * fees.privatGatewayRate)
          )
        : 0,
  }
}

type BankLimit = {
  bank: string
  partner?: string
  limit: number
  cardCount: number
}

const banks = new Map<string, BankLimit>()
for (const card of data.cards) {
  const bank = banks.get(card.bank)
  if (bank) {
    bank.limit += card.limit
    bank.cardCount++
  } else {
    banks.set(card.bank, {
      bank: card.bank,
      partner: card.partner,
      limit: card.limit,
      cardCount: 1,
    })
  }
}
export const bankLimits = [...banks.values()].sort((a, b) => b.limit - a.limit)
export const allocationTotal = data.portfolioAllocationRounded.reduce(
  (sum, row) => sum + row.amount,
  0
)

const whole = new Intl.NumberFormat(data.locale, { maximumFractionDigits: 0 })
const precise = new Intl.NumberFormat(data.locale, {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
})
const ratio = new Intl.NumberFormat(data.locale, { maximumFractionDigits: 3 })
const date = new Intl.DateTimeFormat(data.locale, {
  dateStyle: 'long',
  timeZone: 'UTC',
})
const month = new Intl.DateTimeFormat(data.locale, {
  month: 'long',
  timeZone: 'UTC',
})
const shortMonth = new Intl.DateTimeFormat(data.locale, {
  month: 'short',
  timeZone: 'UTC',
})

export const number = (value: number) => whole.format(value)
export const uah = (value: number, exact = false) =>
  `${(exact ? precise : whole).format(value)}\u00a0грн`
export const percent = (value: number) => `${ratio.format(value)}%`
export const formatDate = (value: string) => date.format(new Date(value))
export const formatMonth = (value: string, short = false) =>
  (short ? shortMonth : month).format(new Date(`${value}-01`))
