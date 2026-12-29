import test from 'node:test'
import assert from 'node:assert/strict'
import { initial, calculate } from '../src/calendar.ts'
import { nameOf, shuffle, spreads, promptFor } from '../src/tarot.ts'
import { readFileSync } from 'node:fs'

const sample = {
  ...initial,
  year: '2024',
  month: '02',
  day: '04',
  hour: '17',
  minute: '26',
  adjust: false,
}
const read = (patch = {}) => calculate({ ...sample, ...patch })

test('입춘 전후 년주와 월주가 함께 바뀌며 경도 보정은 절입 판정에 영향을 주지 않는다', () => {
  assert.deepEqual(read().chart.slice(0, 3), ['癸卯', '乙丑', '戊戌'])
  const next = read({ minute: '28', adjust: true })
  assert.deepEqual(next.chart, ['甲辰', '丙寅', '戊戌', '庚申'])
  assert.equal(next.luck[0].p, '丁卯')
  assert.equal(read({ minute: '28', sex: '여성' }).luck[0].p, '乙丑')
  const noon = read({ unknown: true })
  assert.equal(noon.chart.length, 3)
  assert.ok(noon.boundary)
})
test('자시와 경도 보정에 따른 날짜 변경', () => {
  assert.equal(read({ hour: '23' }).day, '戊戌')
  assert.equal(read({ hour: '23', lateZi: true }).day, '己亥')
  assert.equal(read({ hour: '00', minute: '05', adjust: true }).day, '丁酉')
})
test('한국 음력 윤달과 잘못된 날짜', () => {
  assert.equal(read({ calendar: '윤달', year: '2023', day: '1' }).solar, '2023.03.22')
  assert.throws(() => read({ calendar: '윤달' }))
  assert.throws(() => read({ year: '2023', day: '29' }))
})
test('서머타임으로 건너뛴 시각을 거부한다', () => {
  assert.throws(() => read({ year: '1988', month: '05', day: '08', hour: '02' }), /시계 변경/)
})
test('카드 78장과 양자택일 순서, 역방향 표기', () => {
  const deck = shuffle(false)
  assert.equal(new Set(deck.map((c) => c.id)).size, 78)
  for (const { id, reversed } of deck) {
    assert.equal(reversed, false)
    assert.equal(readFileSync('public/cards/' + id + '.jpg').readUInt16BE(), 0xffd8)
  }
  assert.equal(new Set(deck.map((c) => nameOf(c.id))).size, 78)
  const text = promptFor({
    spread: '양자택일',
    question: '선택',
    labels: spreads.양자택일,
    cards: [0, 22, 36, 50, 77].map((id) => ({ id, reversed: id === 77 })),
  })
  assert.match(text, /A의 과정 : Ace of Wands/)
  assert.match(text, /B의 결과 : King of Pentacles .*역방향/)
})
