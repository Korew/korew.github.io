import { describe, expect, it } from 'vitest'
import {
  allocationTotal,
  bankLimits,
  calculateFundingFees,
  calculateIncome,
  ovdp,
  readNumber,
} from '../../app/features/ovdp/model'

describe('OVDP income model', () => {
  it.each([
    [0, 0, 0, 0, 0, 0],
    [50000, 1, 47, 885, 480.6, 584.52],
    [100000, 1, 95, 725, 999.0, 1194.87],
    [200000, 2, 191, 405, 2008.8, 2388.56],
    [500000, 5, 478, 490, 5027.4, 5970.81],
    [845000, 10, 808, 640, 8456.4, 10048.61],
    [1000000, 10, 956, 980, 10054.8, 11941.63],
  ])(
    'matches the Base and PRO fixtures at %s грн and %s cards',
    (limit, cards, bonds, remainder, base, pro) => {
      const baseResult = calculateIncome(limit, cards, 'base')!
      const proResult = calculateIncome(limit, cards, 'pro')!
      expect(baseResult.bondCount).toBe(bonds)
      expect(proResult.remainder).toBe(remainder)
      expect(baseResult.monthly).toBeCloseTo(base, 2)
      expect(proResult.monthly).toBeCloseTo(pro, 2)
      expect(proResult.annual).toBe(proResult.monthly * 12)
    }
  )

  it('only counts whole bonds and can show net costs', () => {
    expect(calculateIncome(1044, 1, 'base')).toMatchObject({
      bondCount: 0,
      monthly: -27,
    })
    expect(calculateIncome(1045, 1, 'base')).toMatchObject({
      bondCount: 1,
      remainder: 0,
    })
    expect(calculateIncome(0, 2, 'pro')).toMatchObject({
      monthly: -54,
      annualizedPercent: null,
    })
    expect(calculateIncome(0, 0, 'pro')).toMatchObject({
      monthly: 0,
      annualizedPercent: null,
    })
  })

  it.each([
    [-1, 1],
    [1000, 0],
    [1000, -1],
    [1000, 1.5],
    [NaN, 2],
    [Infinity, 2],
    [1000, Infinity],
  ])('rejects invalid inputs %s / %s', (limit, cards) =>
    expect(calculateIncome(limit, cards, 'base')).toBeNull()
  )

  it('distinguishes blank inputs from zero', () => {
    expect(readNumber(' ')).toBeNaN()
    expect(readNumber('0')).toBe(0)
  })
})

describe('OVDP funding fees', () => {
  it('has no fees for zero and rejects negative and non-finite values', () => {
    expect(calculateFundingFees(0)).toEqual({ diia: 0, portmone: 0, privat: 0 })
    expect(calculateFundingFees(-1)).toBeNull()
    expect(calculateFundingFees(Infinity)).toBeNull()
  })

  it('applies the Privat24 floor, rate and cap', () => {
    expect(calculateFundingFees(100)?.privat).toBe(3)
    expect(calculateFundingFees(600)?.privat).toBe(3)
    expect(calculateFundingFees(1000)?.privat).toBe(5)
    expect(calculateFundingFees(10000)?.privat).toBe(50)
    expect(calculateFundingFees(100000)).toEqual({
      diia: 200,
      portmone: 150,
      privat: 50,
    })
    const fees = calculateFundingFees(199950)!
    expect(fees.diia).toBeCloseTo(399.9, 6)
    expect(fees.portmone).toBeCloseTo(299.925, 6)
    expect(fees.privat).toBe(50)
  })

  it('matches the supplied confirmation quotes', () => {
    for (const quote of ovdp.screenshotEvidence.privatQuotes) {
      const fee = calculateFundingFees(quote.credited)!.privat
      expect(fee).toBe(quote.gatewayFee)
      expect(fee + quote.credited).toBe(quote.total)
    }
  })
})

describe('OVDP article data', () => {
  it('keeps the historical, modeled and rounded values separate', () => {
    expect(ovdp.case.actualBondCount).toBe(824)
    expect(ovdp.case.portfolioValue).toBe(860536.98)
    expect(ovdp.case.dailyPortfolioAccrual).toBe(363.18)
    expect(allocationTotal).toBe(860000)
    expect(ovdp.monthlyProfit.map(row => row.month)).toEqual([
      '2026-02',
      '2026-03',
      '2026-04',
      '2026-05',
      '2026-06',
      '2026-07',
      '2026-08',
      '2026-09',
      '2026-10',
      '2026-11',
    ])
    expect(
      ovdp.monthlyProfit.reduce(
        (sum, row) => sum + Math.round(row.amount * 100),
        0
      )
    ).toBe(5942513)
    expect(ovdp.case.historicalRecordedProfit).toBe(59425.13)
    expect(ovdp.screenshotEvidence.inzhurTrade).toMatchObject({
      quantity: 47,
      saleTotal: 49080.22,
      purchaseTotal: 49080.22,
    })
  })

  it('groups ten cards into seven banks with 845 000 грн of limits', () => {
    expect(ovdp.cards).toHaveLength(10)
    expect(bankLimits).toHaveLength(7)
    expect(bankLimits[0]).toMatchObject({
      bank: 'Sense Bank',
      cardCount: 4,
      limit: 450000,
    })
    expect(bankLimits.reduce((sum, row) => sum + row.limit, 0)).toBe(845000)
    expect(bankLimits.reduce((sum, row) => sum + row.cardCount, 0)).toBe(10)
  })
})
