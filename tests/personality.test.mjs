import test from 'node:test'
import assert from 'node:assert/strict'
import {
  pairs,
  latest,
  previous,
  totalFor,
  typeLabel,
  contrast,
  pct,
  getDraft,
  validQuiz,
  validResult,
  writeLocal,
  loadTests,
  testsKey,
} from '../src/personality.ts'

const revision = 'star-96-v1'
const items = Array.from({ length: 96 }, (_, i) => ({
  id: 'q' + String(i + 1).padStart(2, '0'),
  text: '문항 ' + i,
}))
const result = {
  revision,
  type: 'XXXX',
  axes: pairs.map((pair) => ({
    pair,
    score: 50,
    note: '동점',
    letter: 'X',
    near: true,
    facets: Array.from({ length: 4 }, () => ({ name: '장면', text: '응답', score: 50 })),
  })),
  portrait: null,
  flags: [],
  alternatives: [],
  neutral: 96,
}
const entry = { name: '테스트', id: 1, result }

test('문항과 임시 저장은 번호와 점수 범위를 지키고 중간 응답 0도 유지한다', () => {
  assert.ok(validQuiz({ revision, items }))
  assert.ok(!validQuiz({ revision, items: items.slice(1) }))
  assert.ok(!validQuiz({ revision, items: [items[1], ...items.slice(1)] }))
  const sample = { revision, answers: { q01: 0, q90: -3, q96: 3 } }
  assert.deepEqual(getDraft(sample), sample)
  for (const answers of [{ q97: 0 }, { q00: 1 }, { q01: 3.1 }, { q12: false }, { q50: -4 }, {}])
    assert.equal(getDraft({ revision, answers }), undefined)
})
test('저장 결과 불러오기는 동점과 손상된 기록을 구분하고 저장 오류를 알린다', () => {
  const data = new Map()
  const old = Object.getOwnPropertyDescriptor(globalThis, 'localStorage')
  Object.defineProperty(globalThis, 'localStorage', {
    configurable: true,
    value: {
      getItem: (k) => data.get(k),
      setItem: (k, v) => data.set(k, v),
      removeItem: (k) => data.delete(k),
    },
  })
  try {
    assert.equal(validResult(result), true)
    assert.equal(validResult({ ...result, axes: result.axes.slice().reverse() }), false)
    assert.ok(writeLocal(testsKey, [entry, {}, null, { ...entry, result: {} }]))
    assert.deepEqual(loadTests(), [entry])
    assert.ok(writeLocal(testsKey, null))
    assert.deepEqual(loadTests(), [])
    localStorage.setItem = () => {
      throw Error('quota')
    }
    assert.equal(writeLocal(testsKey, entry), false)
  } finally {
    if (old) Object.defineProperty(globalThis, 'localStorage', old)
    else delete globalThis.localStorage
  }
})
test('사주와 검사 비교는 축의 방향을 맞추고 양쪽 수치의 반올림을 처리한다', () => {
  assert.equal(pct(100 - 82.3), '17.7%')
  assert.match(contrast({ scores: [49, 64.4, 55, 48] }, entry), /감각 쪽이 14.4%p/)
  assert.match(contrast({ scores: [51, 52, 37, 49] }, entry), /감정 쪽이 13%p/)
  assert.match(contrast({ scores: [50, 50, 50, 51] }, entry), /5%p 미만/)
})

test('100개 상황은 두 선택지를 모두 요구하고 과거 임시 기록과 섞이지 않는다', () => {
  const items = Array.from({ length: 100 }, (_, i) => ({
    id: 'q' + String(i + 1).padStart(2, '0'),
    text: '장면' + i,
    a: '가',
    b: '나',
  }))
  assert.ok(validQuiz({ revision: latest, items }))
  assert.equal(totalFor(latest), 100)
  assert.ok(!validQuiz({ revision, items }))
  assert.ok(!validQuiz({ revision: latest, items: [...items.slice(0, 99), { id: 'q100', text: '끝' }] }))
  const saved = { revision: latest, frame: 'past', answers: { q01: -3, q96: 2, q99: 0, q100: 3 } }
  assert.deepEqual(getDraft(saved), saved)
  assert.equal(getDraft({ ...saved, revision }), undefined)
  assert.equal(getDraft({ ...saved, frame: 'bad' }), undefined)
  assert.equal(getDraft({ ...saved, answers: { q101: 1 } }), undefined)
  assert.equal(typeLabel('IXTJ'), 'I(S/N)TJ')
  assert.equal(typeLabel('ENTJ'), 'ENTJ')
  assert.equal(typeLabel('XXXX'), '4축 동점')
})

test('개정 전 응답은 이전 문항으로만 이어서 풀고 저장 결과의 동점 근거를 검증한다', () => {
  assert.notEqual(previous, latest)
  assert.equal(totalFor(previous), 100)
  const draft = { revision: previous, answers: { q100: 2 }, frame: 'past' }
  assert.deepEqual(getDraft(draft), draft)
  const saved = {
    ...result,
    revision: latest,
    axes: result.axes.map((a) => ({ ...a, tieReason: '5개 중 3개', facets: [...a.facets, a.facets[0]] })),
  }
  assert.ok(validResult(saved))
  assert.ok(validResult({ ...saved, revision: previous }))
  assert.ok(!validResult({ ...saved, axes: saved.axes.map((a) => ({ ...a, tieReason: {} })) }))
})
