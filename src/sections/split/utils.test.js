import { describe, it, expect } from 'vitest'
import { splitAmount, formatEGP, pricePerPlayer, missingPlayers, joinError, makeToken } from './utils'

describe('splitAmount', () => {
  it('يقسم بالتساوي', () => {
    expect(splitAmount(250, 10)).toEqual([25, 25, 25, 25, 25, 25, 25, 25, 25, 25])
  })

  it('الكسور: الباقي يروح للمنظم والمجموع مظبوط', () => {
    expect(splitAmount(250, 3)).toEqual([83.34, 83.33, 83.33])
  })

  it('يرفض صفر أو سالب أو كسر', () => {
    expect(() => splitAmount(250, 0)).toThrow()
    expect(() => splitAmount(250, -2)).toThrow()
    expect(() => splitAmount(250, 2.5)).toThrow()
  })
})

describe('formatEGP و pricePerPlayer', () => {
  it('عرض المبلغ', () => {
    expect(formatEGP(25)).toBe('25 ج')
    expect(formatEGP(83.5)).toBe('83.50 ج')
  })
  it('سعر الحصة يتقرب لفوق', () => {
    expect(pricePerPlayer(250, 12)).toBe(21)
  })
})

describe('اللوبي', () => {
  const lobby = { organizerId: 'u1', capacity: 3, players: ['u1', 'u2'] }

  it('ناقص لاعب واحد', () => {
    expect(missingPlayers(lobby)).toBe(1)
  })
  it('لاعب جديد يقدر ينضم', () => {
    expect(joinError(lobby, 'u3')).toBe(null)
  })
  it('المنظم ما ينضمش للوبي بتاعه', () => {
    expect(joinError(lobby, 'u1')).not.toBe(null)
  })
  it('نفس اللاعب ما ينضمش مرتين', () => {
    expect(joinError(lobby, 'u2')).not.toBe(null)
  })
  it('اللوبي المليان مرفوض', () => {
    expect(joinError({ ...lobby, players: ['u1', 'u2', 'u4'] }, 'u3')).not.toBe(null)
  })
})

it('makeToken بيطلع 12 حرف', () => {
  expect(makeToken()).toHaveLength(12)
})
