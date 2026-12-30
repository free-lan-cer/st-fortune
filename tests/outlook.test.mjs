import test from 'node:test'
import assert from 'node:assert/strict'
import { annual, calculate, initial } from '../src/calendar.ts'
import {
  profileSummary,
  periodPreview,
  quickPeriods,
  strategy,
  topicQuestion,
  yearTransition,
} from '../src/strategy.ts'

test('새해 첫날에는 한국 달력 기준으로 올해와 내년만 바뀌고 지금은 절기를 따른다', () => {
  const before = Date.parse('2026-12-31T14:59:59Z')
  assert.deepEqual(
    quickPeriods(before).map((p) => p.selection.year),
    [2026, 2026, 2027],
  )
  assert.deepEqual(
    quickPeriods(before + 1000).map((p) => p.selection),
    [
      { year: 2026, month: 12 },
      { year: 2027, month: null },
      { year: 2028, month: null },
    ],
  )
  assert.deepEqual(quickPeriods(Date.parse('2027-01-20T12:00:00Z'))[0].selection, { year: 2026, month: 1 })
})

test('생시와 대운이 없어도 절기 월과 연도에 맞는 생활 조언을 제공한다', () => {
  const chart = calculate({ ...initial, year: '1994', month: '05', day: '09', unknown: true })
  const selected = { year: 2026, month: 1 }
  const intro = profileSummary(chart)
  assert.ok(intro.strength && intro.work)
  const january = strategy(chart, [], selected)
  assert.match(january.evidence[0], /^辛丑/)
  assert.ok(!january.context?.includes('10년'))
  assert.doesNotMatch(january.evidence.join(' '), /시주|대운|undefined/)
  const next = yearTransition(chart, [2017, 2027], 2026)
  assert.equal(next.from, periodPreview(chart.day, { year: 2026, month: null }))
  assert.equal(next.to, periodPreview(chart.day, { year: 2027, month: null }))
  assert.ok(next.turning && next.action)
  assert.equal(yearTransition(chart, [], 2026).turning, '')
})

test('60개 일주와 운의 모든 조합에 조언, 주의점과 다섯 가지 생활 질문이 있다', () => {
  const themes = new Set()
  for (let i = 0; i < 60; i++) {
    const day = annual(2000 + i)
    const r = { chart: ['壬申', '甲辰', day], day, luck: [] }
    for (let year = 2000; year < 2060; year++) {
      const s = { year, month: null }
      const advice = strategy(r, [], s)
      assert.ok(advice.advantage && advice.risk && advice.action && advice.check)
      const topics = ['work', 'money', 'love', 'docs', 'pace'].map((key) => topicQuestion(day, s, key))
      assert.ok(topics.every((q) => q?.endsWith('?')))
      assert.equal(new Set(topics).size, 5)
      themes.add(periodPreview(day, s))
    }
  }
  assert.equal(themes.size, 10)
})

test('같은 일주와 해라도 월주와 대운의 관계에 따라 주의점과 판단 기준을 달리한다', () => {
  const selected = { year: 2027, month: null }
  const r = { day: '甲寅', chart: ['庚申', '己丑', '甲寅'], luck: [{ p: '乙巳' }] }
  const a = strategy(r, [2020], selected)
  const b = strategy({ ...r, chart: ['庚申', '庚寅', '甲寅'] }, [2020], selected)
  assert.notEqual(a.risk, b.risk)
  assert.ok(a.evidence.some((hit) => hit.includes('월주·세운') && hit.endsWith('충')))
  assert.notEqual(a.context, strategy(r, [], selected).context)
  const timeline = [{ state: { support: 52 } }, { state: { support: 40, climate: '열기 · 건조' } }]
  assert.match(strategy(r, [2020], selected, { timeline }).pace, /쉬는 날/)
})

test('서버가 제공한 시기별 분량 조절을 적용하고 다른 시기의 조언은 섞지 않는다', () => {
  const chart = calculate({ ...initial, year: '1994', month: '05', day: '09', unknown: true })
  const selection = { year: 2027, month: 4 }
  const timing = {
    scope: '월운',
    mode: '분량 조절',
    action: '작은 실험',
    check: '한 번 더',
    explanation: '원국과 운의 관계',
    caution: '조건부터 확인',
    evidence: ['가', '가'],
  }
  const plan = strategy(chart, [], selection, { timing, relations: [] })
  assert.equal(plan.action, timing.action)
  assert.equal(plan.risk, timing.caution)
  assert.equal(plan.check, timing.check)
  assert.equal(plan.pace, timing.explanation)
  assert.equal(plan.evidence.filter((v) => v === '가').length, 1)
  assert.notEqual(strategy(chart, [], { year: 2027, month: null }, { timing }).action, timing.action)
  assert.equal(strategy(chart, [], selection).mode, undefined)
})
