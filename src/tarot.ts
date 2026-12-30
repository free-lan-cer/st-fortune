import type { Topic } from './tarotReading.ts'

export const spreads = {
  '1카드': ['핵심 메시지'],
  '2카드': ['현재', '조언'],
  '3카드': ['과거', '현재', '미래'],
  '4카드': ['상황', '장애물', '조언', '결과'],
  '5카드': ['현 상황', '원인', '장애물', '조언', '결과'],
  '7카드': ['과거', '현재', '가까운 미래', '조언', '외부 영향', '장애물', '결과'],
  '12카드': Array.from({ length: 12 }, (_, i) => i + 1 + '월'),
  양자택일: ['현재 상황', 'A의 과정', 'B의 과정', 'A의 결과', 'B의 결과'],
}
export type Spread = keyof typeof spreads
export type Card = { id: number; reversed: boolean }
export type Draw = { spread: Spread; question: string; labels: string[]; cards: Card[]; topic?: Topic }
const major =
  '광대 마법사 여사제 여황제 황제 교황 연인 전차 힘 은둔자 운명의수레바퀴 정의 매달린사람 죽음 절제 악마 탑 별 달 태양 심판 세계'.split(
    ' ',
  )
major[10] = '운명의 수레바퀴'
major[12] = '매달린 사람'
const majorEn =
  'The Fool|The Magician|The High Priestess|The Empress|The Emperor|The Hierophant|The Lovers|The Chariot|Strength|The Hermit|Wheel of Fortune|Justice|The Hanged Man|Death|Temperance|The Devil|The Tower|The Star|The Moon|The Sun|Judgement|The World'.split(
    '|',
  )
export const suits = ['완드', '컵', '소드', '펜타클']
export function nameOf(id: number, english = false) {
  if (id < 22) return (english ? majorEn : major)[id]
  const s = Math.floor((id - 22) / 14),
    n = (id - 22) % 14
  const rank =
    n >= 1 && n < 10
      ? String(n + 1)
      : (english ? ['Ace', 'Page', 'Knight', 'Queen', 'King'] : ['에이스', '시종', '기사', '여왕', '왕'])[
          n === 0 ? 0 : n - 9
        ]
  return english ? rank + ' of ' + ['Wands', 'Cups', 'Swords', 'Pentacles'][s] : suits[s] + ' ' + rank
}
function random(limit: number) {
  const bytes = new Uint8Array(1)
  do {
    crypto.getRandomValues(bytes)
  } while (bytes[0] >= 256 - (256 % limit))
  return bytes[0] % limit
}
export function shuffle(reverse: boolean) {
  const deck = Array.from({ length: 78 }, (_, id) => ({ id, reversed: reverse && random(2) === 1 }))
  for (let i = deck.length - 1; i > 0; i--) {
    const j = random(i + 1)
    ;[deck[i], deck[j]] = [deck[j], deck[i]]
  }
  return deck
}
export function ratios(cards: Card[]) {
  const majors = cards.filter((c) => c.id < 22).length
  const parts = ['메이저 ' + majors + '장', '마이너 ' + (cards.length - majors) + '장']
  suits.forEach((s, i) => {
    const n = cards.filter((c) => Math.floor((c.id - 22) / 14) === i).length
    if (n) parts.push(s + ' ' + n + '장')
  })
  return parts.join(' · ')
}
export function promptFor(draw: Draw) {
  const { cards, spread, question, labels } = draw
  return [
    `## 질문 : ${question.trim() || '전반적인 흐름과 조언'}`,
    '',
    ...(draw.topic ? ['## 해석 주제', draw.topic, ''] : []),
    '## 카드 구성',
    ratios(cards),
    '',
    '## ' + spread + ' 스프레드',
    ...cards.map(
      (c, i) =>
        `${i + 1}. ${labels[i]} : ${nameOf(c.id, true)} (${nameOf(c.id)}, ${c.reversed ? '역방향' : '정방향'})`,
    ),
    '',
    '## 해석 요청',
    '카드의 자리와 방향을 반영하고, 카드 간 연결과 전체 흐름을 중심으로 한국어로 해석해 줘.',
    spread === '양자택일'
      ? '두 선택의 과정과 결과, 각각의 장단점을 같은 기준으로 비교해 줘.'
      : '질문에 맞게 핵심 메시지와 실천할 수 있는 조언을 정리해 줘.',
    '상대의 속마음이나 미래를 확정하지 말고 가능한 해석으로 설명해 줘.',
  ].join('\n')
}
