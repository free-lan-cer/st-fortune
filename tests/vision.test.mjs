import test from 'node:test'
import assert from 'node:assert/strict'
import { calculate, initial, describe, monthly } from '../src/calendar.ts'
import { spreads } from '../src/tarot.ts'
import { interpret } from '../src/tarotReading.ts'
import {
  blankBoard,
  choicesFor,
  dateKey,
  mbtiSource,
  newGoal,
  planInput,
  removeGoal,
  sajuSource,
  saveGoal,
  tarotSource,
} from '../src/vision.ts'

const birth = { ...initial, year: '1993', month: '04', day: '15', hour: '15', minute: '12', name: '테스트' }
const testResult = { type: 'INFJ', axes: [33, 45, 52, 72].map((score) => ({ score, note: '테스트' })) }
const draw = {
  spread: '12카드',
  question: '개인 질문',
  topic: '창작·프로젝트',
  labels: spreads['12카드'],
  cards: Array.from({ length: 12 }, (_, id) => ({ id, reversed: id % 2 === 0 })),
}

test('새해 경계와 목표 기록은 한국 날짜를 쓰고 완료를 취소해도 회고는 남는다', () => {
  assert.equal(dateKey(Date.parse('2026-12-31T15:01:00Z')), '2027-01-01')
  const blank = blankBoard(2027)
  const goal = { ...newGoal({}), title: ' 그림책 ', state: 'pause' }
  const board = saveGoal(blank, goal, '밑그림', 100)
  const done = saveGoal(board, { ...board.goals[0], state: 'done' }, '완성', 200)
  assert.equal(done.goals[0].title, '그림책')
  assert.equal(done.goals[0].beforeDone, 'pause')
  assert.equal(done.goals[0].completed, 200)
  assert.equal(saveGoal(done, done.goals[0], '', 300).goals[0].completed, 200)
  const undo = saveGoal(done, { ...done.goals[0], state: 'pause' }, '', 400)
  assert.equal(undo.goals[0].completed, undefined)
  assert.deepEqual(
    undo.goals[0].journal.map((n) => n.text),
    ['완성', '밑그림'],
  )
  assert.equal(blank.goals.length, 0)
  assert.equal(removeGoal({ ...undo, focus: goal.id }, goal.id).focus, undefined)
  assert.equal(removeGoal(undo, goal.id).goals.length, 0)
})

test('사진, 검사 원문, 질문, 별칭, 명식과 목표 문장을 빼고 선택한 분류만 전송한다', () => {
  const r = calculate(birth)
  const selected = { year: 2026, month: 1 }
  const saju = sajuSource(r, { selected, key: 'work', topic: '직업', action: '테스트 조언' })
  const mbti = mbtiSource(testResult, 'past')
  const tarot = tarotSource(draw, 2)
  const goal = {
    ...newGoal({ saju, mbti, tarot }),
    title: '개인 목표',
    photo: 'data:image/jpeg;base64,hidden',
    why: '이유',
  }
  const { upper, lower } = describe(r.day, r.chart[1])
  assert.deepEqual(planInput(goal), {
    area: 'create',
    state: 'plan',
    saju: { upper, lower, period: describe(r.day, monthly(2027, 1)).upper },
    mbti: { type: 'IXXJ', frame: 'past' },
    tarot: interpret(draw, draw.topic, 2).motif,
  })
  assert.deepEqual(planInput(newGoal({})), { area: 'life', state: 'plan' })
})

test('저장한 타로는 분기별로 선택할 수 있고 명식과 성향 검사는 별개로 남는다', () => {
  const data = choicesFor(
    [
      { id: 10, birth },
      { id: 11, draw },
    ],
    [{ id: 12, name: '테스트', result: testResult }],
  )
  assert.equal(data.length, 6)
  assert.equal(data[0].source.kind, 'saju')
  assert.equal(data[5].source.signal.frame, 'unknown')
  for (let i = 0; i < 4; i++) {
    const source = data[i + 1].source
    assert.ok(source.label.includes(i + 1 + '분기'))
    assert.equal(source.action, interpret(draw, draw.topic, i).action)
    assert.equal(source.signal, interpret(draw, draw.topic, i).motif)
  }
})

test('방향이 바뀌면 실천 주제도 바뀌고 양자택일은 어느 한쪽도 자동으로 고르지 않는다', () => {
  const one = { ...draw, spread: '1카드', labels: spreads['1카드'], cards: [{ id: 0, reversed: false }] }
  assert.equal(tarotSource(one).signal, 'begin')
  assert.equal(tarotSource({ ...one, cards: [{ id: 0, reversed: true }] }).signal, 'review')
  assert.equal(
    tarotSource({ ...draw, spread: '양자택일', labels: spreads.양자택일, cards: draw.cards.slice(0, 5) })
      .signal,
    'review',
  )
})
