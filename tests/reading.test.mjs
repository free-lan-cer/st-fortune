import test from 'node:test'
import assert from 'node:assert/strict'
import { calculate, initial } from '../src/calendar.ts'
import { currentWindow, matches, monthsFor, payload, periodLabel } from '../src/reading.ts'
import terms from '../src/terms.json' with { type: 'json' }

test('소한과 입춘 경계에서 월운과 세운이 서로 다른 날에 바뀐다', () => {
  const [minorCold, spring] = terms[2027 - 1899].map((s) => s * 1000)
  assert.deepEqual(currentWindow(minorCold - 1), { year: 2026, month: 12 })
  assert.deepEqual(currentWindow(minorCold), { year: 2026, month: 1 })
  assert.deepEqual(currentWindow(spring - 1), { year: 2026, month: 1 })
  assert.deepEqual(currentWindow(spring), { year: 2027, month: 2 })
  assert.match(periodLabel(currentWindow(minorCold)), /2027년 1월/)
  assert.equal(monthsFor(2026).at(-1), 1)
  assert.equal(monthsFor(2162).at(-1), 12)
})

test('시주와 대운을 임의로 채우지 않고 출생 정보는 요청에서 제외한다', () => {
  const r = calculate({ ...initial, year: '2024', month: '02', day: '04', unknown: true })
  const body = payload(
    r,
    r.luck.map((v) => v.year),
    { year: 2020, month: null },
  )
  assert.deepEqual(body, { chart: ['癸卯', '乙丑', '戊戌'], year: 2020, month: null, decade: null })
})

test('이듬해 1월의 대운과 세운은 입춘 전 값을 사용하고 다른 시기의 응답은 거부한다', () => {
  const r = { chart: ['甲辰', '乙巳', '丙午'], luck: [{ p: '己巳' }, { p: '庚午' }] }
  const req = payload(r, [2017, 2027], { year: 2026, month: 1 })
  assert.equal(req.year, 2027)
  assert.equal(req.decade, '己巳')
  const data = {
    version: '1.0.0',
    period: { ...req, 대운: '己巳', 세운: '丙午', 월운: '辛丑' },
    profile: {},
    overview: {},
    topics: Array(5),
    timeline: Array(3),
    notes: [],
    stores: [],
    views: [],
    relations: [],
  }
  assert.ok(matches(data, req))
  assert.ok(!matches(data, { ...req, month: 2 }))
  assert.ok(!matches(data, { ...req, decade: '庚午' }))
  assert.ok(!matches({ ...data, period: { ...data.period, 세운: '丁未' } }, req))
  assert.equal(payload(r, [2017, 2027], { year: 2027, month: null }).decade, '庚午')
})
