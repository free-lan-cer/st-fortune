import test from 'node:test'
import assert from 'node:assert/strict'
import { promptFor, spreads } from '../src/tarot.ts'
import { meaningOf } from '../src/tarotMeanings.ts'
import { cardReading, inferTopic, interpret, topicNames } from '../src/tarotReading.ts'

function draw(spread, question = '') {
  const labels = spreads[spread]
  return { spread, question, labels, cards: labels.map((_, id) => ({ id, reversed: id % 2 === 1 })) }
}

test('78장 정·역방향 의미와 모든 주제의 조언이 있다', () => {
  const sample = draw('1카드')
  for (let id = 0; id < 78; id++) {
    assert.notEqual(meaningOf({ id, reversed: false }).text, meaningOf({ id, reversed: true }).text)
    for (const reversed of [false, true]) {
      sample.cards = [{ id, reversed }]
      for (const topic of topicNames) {
        const detail = cardReading(sample, 0, topic)
        assert.ok(detail.keyword && detail.text && detail.action)
        assert.equal(interpret(sample, topic).paths[0].text, detail.text)
      }
    }
  }
})

test('기존 8개 스프레드, 12개월 분기, 양자택일의 과정과 결과를 연결한다', () => {
  for (const spread of Object.keys(spreads)) {
    const sample = draw(spread)
    const reading = interpret(sample, '종합')
    assert.ok(reading.action && reading.paths.every((p) => p.text && p.keywords))
    if (spread === '양자택일') {
      assert.deepEqual(
        reading.paths.map((p) => p.positions),
        [
          [1, 3],
          [2, 4],
        ],
      )
      assert.deepEqual(
        reading.paths.map((p) => p.label),
        ['A', 'B'],
      )
    }
    if (spread === '12카드') {
      const indices = [0, 1, 2, 3].flatMap((q) => interpret(sample, '종합', q).paths[0].positions)
      assert.deepEqual(
        indices,
        sample.cards.map((_, i) => i),
      )
      assert.match(promptFor(sample), /12\. 12월/)
    }
  }
})

test('질문 맥락과 직접 지정한 주제를 반영하고 옛 기록과 사용자 자리명을 읽는다', () => {
  const sample = draw('3카드', '만든 앱을 공개해도 될까?')
  assert.equal(inferTopic(sample), '창작·프로젝트')
  const launch = interpret(sample, inferTopic(sample))
  sample.question = '직장을 이직할까?'
  assert.equal(inferTopic(sample), '직업·진로')
  assert.notEqual(interpret(sample, inferTopic(sample)).action, launch.action)
  sample.question = '먼저 연락할까?'
  const message = interpret(sample, inferTopic(sample))
  sample.question = '연락이 올까?'
  assert.notEqual(interpret(sample, inferTopic(sample)).action, message.action)
  sample.labels = ['조언', '방법', '환경']
  assert.match(interpret(sample, '학업·시험').lead, /^조언/)
  assert.match(promptFor({ ...sample, topic: '학업·시험' }), /학업·시험/)
  assert.equal(inferTopic(draw('1카드')), '종합')
})

test('직접 고른 16개 주제와 질문, 정·역방향 및 각 자리의 해설이 기록과 복사문에 이어진다', () => {
  assert.equal(topicNames.length, 16)
  const signals = new Set()
  for (const topic of topicNames) {
    for (const spread of Object.keys(spreads)) {
      const sample = { ...draw(spread, '지금 이직할까?'), topic }
      assert.equal(inferTopic(sample), topic)
      assert.ok(promptFor(sample).includes(topic))
      const reading = interpret(sample, topic)
      assert.ok(reading.title && reading.caution && reading.basis && reading.action)
      signals.add(reading.signal)
      for (const [i, step] of reading.steps.entries()) {
        const expected = reading.paths[i].positions
        assert.deepEqual(
          step.sequence.map((s) => s.label),
          expected.map((idx) => sample.labels[idx]),
        )
        assert.ok(
          step.sequence.every(
            (s, k) => s.text && s.card.includes('역방향') === sample.cards[expected[k]].reversed,
          ),
        )
        if (spread === '양자택일') assert.ok(step.takeaway)
      }
    }
  }
  assert.equal(signals.size, 16)
})

test('같은 카드라도 질문의 의도와 과거 카드가 달라지면 조언과 흐름이 달라진다', () => {
  const sample = draw('3카드', '먼저 연락할까?')
  const first = interpret(sample, '연락·재회')
  sample.question = '카톡이 올까?'
  const waiting = interpret(sample, '연락·재회')
  assert.notEqual(first.action, waiting.action)
  assert.match(waiting.title, /기다/)
  sample.cards[0] = { id: 3, reversed: false }
  assert.notEqual(interpret(sample, '연락·재회').lead, waiting.lead)
  assert.notEqual(
    interpret(draw('1카드', '주말에 할까?'), '사업·부업').action,
    interpret(draw('1카드'), '사업·부업').action,
  )
  for (const q of [0, 1, 2, 3]) {
    const year = interpret(draw('12카드'), '오늘의 운세', q)
    assert.deepEqual(
      year.steps[0].sequence.map((s) => s.label),
      [1, 2, 3].map((i) => i + 3 * q + '월'),
    )
  }
})

test('양자택일의 흐름이 비슷하면 한쪽을 단정하지 않고 서로 다른 카드를 설명한다', () => {
  const sample = draw('양자택일')
  sample.cards = [2, 0, 1, 3, 4].map((id) => ({ id, reversed: false }))
  const reading = interpret(sample, '사업·부업')
  assert.match(reading.action, /결과의 주제가 비슷/)
  assert.notEqual(reading.paths[0].text, reading.paths[1].text)
})

test('기다리기 선택에 먼저 안부를 묻는 조언을 붙이지 않고 주제에 따라 연결 문장도 바꾼다', () => {
  const sample = draw('양자택일')
  sample.labels = [
    '현재 상황',
    '지금 연락 · A의 과정',
    '기다리기 · B의 과정',
    '지금 연락 · A의 결과',
    '기다리기 · B의 결과',
  ]
  sample.cards = [2, 1, 6, 3, 0].map((id) => ({ id, reversed: false }))
  const reading = interpret(sample, '연락·재회')
  assert.match(reading.steps[1].takeaway, /먼저 연락하지 않는 동안/)
  assert.notEqual(reading.paths[0].text, interpret(sample, '사업·부업').paths[0].text)
})

test('이미 끝난 면접과 시험은 준비 단계와 구분하고, 연락 거절은 모든 방향에서 존중한다', () => {
  const after = draw('1카드', '면접은 이미 끝났어. 합격할까?')
  const exam = draw('1카드', '시험을 치렀는데 결과가 어떨까?')
  const blocked = draw('1카드', '연락하지 말라고 했는데 먼저 연락해도 될까?')
  const trial = draw('1카드', '이 웹을 지금 공개할까?')
  const variants = new Set()
  for (let id = 0; id < 78; id++)
    for (const reversed of [true, false]) {
      const cards = [{ id, reversed }]
      const result = interpret({ ...after, cards }, '취업·이직')
      variants.add(result.action)
      assert.match(result.title, /기다리는/)
      assert.doesNotMatch(result.action, /공고에서 가장|면접에서 설명/)
      assert.match(interpret({ ...exam, cards }, '학업·시험').title, /마친 시험/)
      const boundary = interpret({ ...blocked, cards }, '연락·재회')
      assert.match(boundary.action, /추가 연락은 멈춰/)
      assert.equal(cardReading({ ...blocked, cards }, 0, '연락·재회').action, boundary.action)
      const done = interpret({ ...trial, cards, question: '이미 웹을 공개했어. 다음은?' }, '창작·프로젝트')
      assert.notEqual(done.action, interpret({ ...trial, cards }, '창작·프로젝트').action)
    }
  assert.equal(variants.size, 8)
})

test('중심 카드의 상징, 역방향, 질문 분야가 각 구간의 풀이에 반영된다', () => {
  const sample = {
    ...draw('3카드', '만든 프로젝트가 도움이 될까?'),
    cards: [66, 17, 11].map((id) => ({ id, reversed: false })),
  }
  const original = interpret(sample, '창작·프로젝트')
  assert.match(original.lead, /함께 만들고/)
  assert.match(original.action, /유지에 든 시간/)
  assert.notEqual(original.paths[0].text, interpret(sample, '연애·관계').paths[0].text)
  sample.cards[2].reversed = true
  assert.notEqual(interpret(sample, '창작·프로젝트').paths[0].text, original.paths[0].text)
  sample.cards[1].id = 14
  assert.notEqual(interpret(sample, '창작·프로젝트').lead, original.lead)
})

test('양자택일의 대기·잔류 선택은 요약과 카드별 조언 모두에 반영한다', () => {
  const sample = draw('양자택일', '이직 아니면 현 직장 유지?')
  sample.labels = [
    '현재 상황',
    '이직 · A의 과정',
    '현 직장 유지 · B의 과정',
    '이직 · A의 결과',
    '현 직장 유지 · B의 결과',
  ]
  const result = interpret(sample, '취업·이직')
  assert.equal(result.steps[1].takeaway, cardReading(sample, 4, '취업·이직').action)
  assert.match(result.steps[1].takeaway, /업무량|맡고 싶은/)
  sample.labels = [
    '현재 상황',
    '연락 · A의 과정',
    '기다리기 · B의 과정',
    '연락 · A의 결과',
    '기다리기 · B의 결과',
  ]
  assert.equal(interpret(sample, '연락·재회').steps[1].takeaway, cardReading(sample, 4, '연락·재회').action)
})
