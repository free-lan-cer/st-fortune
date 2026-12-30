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
