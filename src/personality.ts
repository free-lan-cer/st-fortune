export const pairs = ['EI', 'SN', 'TF', 'JP'] as const
export const poles: Record<string, string> = {
  E: '외향',
  I: '내향',
  S: '감각',
  N: '직관',
  T: '사고',
  F: '감정',
  J: '판단',
  P: '인식',
}
export const domains = [
  '에너지를 얻는 방식',
  '정보를 받아들이는 방식',
  '결정할 때의 기준',
  '일상을 꾸리는 방식',
]
export const choices = [
  '전혀 그렇지 않다',
  '그렇지 않다',
  '약간 그렇지 않다',
  '어느 쪽도 아니다',
  '약간 그렇다',
  '그렇다',
  '매우 그렇다',
]
export type AnswerMap = Record<string, number>
export type Quiz = { revision: string; items: { id: string; text: string }[] }
export type Draft = { revision: string; answers: AnswerMap }
export type Portrait = {
  type: string
  title: string
  talent: string
  social: string
  watch: string
  experiment: string
}
export type Axis = {
  pair: string
  letter: string
  score: number
  note: string
  near: boolean
  facets: { name: string; text: string; score: number }[]
}
export type Assessment = {
  revision: string
  type: string
  axes: Axis[]
  portrait: Portrait | null
  alternatives: Portrait[]
  flags: string[]
  neutral: number
}
export type SavedTest = { id: number; name: string; result: Assessment }
export type Stage = {
  key: string
  label: string
  type: string
  weights: Record<string, number>
  scores: number[]
}
export type Estimate = {
  stages: Stage[]
  sources: { label: string; pillar: string; dominant: string; note: string; scores: number[] }[]
}
export const testsKey = 'my-star-profiles-v1'
export const draftKey = 'my-star-quiz-v1'

export function readLocal(key: string): unknown {
  try {
    return JSON.parse(localStorage.getItem(key) || 'null')
  } catch {
    return null
  }
}
export function writeLocal(key: string, value: unknown) {
  try {
    if (value === null) localStorage.removeItem(key)
    else localStorage.setItem(key, JSON.stringify(value))
    return true
  } catch {
    return false
  }
}
export function validQuiz(data: Quiz) {
  return (
    typeof data?.revision === 'string' &&
    !!data.revision &&
    Array.isArray(data.items) &&
    data.items.length === 96 &&
    new Set(data.items.map((q) => q.id)).size === 96 &&
    data.items.every((q) => /^q(0[1-9]|[1-8]\d|9[0-6])$/.test(q.id) && typeof q.text === 'string' && q.text)
  )
}
export function getDraft(data: unknown): Draft | undefined {
  const d = data as Draft
  if (
    !d?.revision ||
    typeof d.revision !== 'string' ||
    !d.answers ||
    typeof d.answers !== 'object' ||
    Array.isArray(d.answers)
  )
    return
  const items = Object.entries(d.answers)
  if (
    items.length &&
    items.every(
      ([key, value]) =>
        /^q(0[1-9]|[1-8]\d|9[0-6])$/.test(key) && Number.isInteger(value) && Math.abs(value) <= 3,
    )
  )
    return d
}
function validPercent(n: number) {
  return Number.isFinite(n) && n >= 0 && n <= 100
}
function validPortrait(p: Portrait) {
  return (
    !!p && [p.title, p.type, p.talent, p.social, p.watch, p.experiment].every((v) => typeof v === 'string')
  )
}
export function validResult(r: Assessment) {
  return (
    typeof r?.revision === 'string' &&
    /^[EIX][SNX][TFX][JPX]$/.test(r.type) &&
    Array.isArray(r.axes) &&
    r.axes.length === 4 &&
    r.axes.every(
      (a, i) =>
        a?.pair === pairs[i] &&
        validPercent(a.score) &&
        typeof a.note === 'string' &&
        Array.isArray(a.facets) &&
        a.facets.length === 4 &&
        a.facets.every(
          (f) => typeof f?.name === 'string' && typeof f.text === 'string' && validPercent(f.score),
        ),
    ) &&
    (r.portrait === null || validPortrait(r.portrait)) &&
    Array.isArray(r.alternatives) &&
    r.alternatives.every(validPortrait) &&
    Array.isArray(r.flags) &&
    r.flags.every((f) => typeof f === 'string')
  )
}
export function loadTests(): SavedTest[] {
  const data = readLocal(testsKey)
  return Array.isArray(data)
    ? data.filter((s) => Number.isFinite(s?.id) && typeof s.name === 'string' && validResult(s.result))
    : []
}
export function stamp(s: SavedTest) {
  const date = new Date(s.id)
  return (
    s.name +
    ' · ' +
    s.result.type +
    ' · ' +
    date.toLocaleString('ko-KR', {
      year: '2-digit',
      month: 'numeric',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    })
  )
}
export const pct = (n: number) => Math.round(10 * n) / 10 + '%'

const situations = [
  ['대화를 하면서 생각을 정리할 때', '혼자 생각한 뒤 대화에 나설 때'],
  ['익숙한 사례를 보고 따라 해 볼 때', '전체 원리와 가능성을 먼저 그릴 때'],
  ['같은 기준으로 조건을 비교할 때', '사람마다 다른 사정을 헤아릴 때'],
  ['기한과 순서를 미리 정할 때', '선택지를 열어 두고 조정할 때'],
]
export function contrast(stage: Stage, saved: SavedTest) {
  const d = stage.scores.map((score, i) => score - saved.result.axes[i].score)
  const i = d.reduce((best, n, index) => (Math.abs(n) > Math.abs(d[best]) ? index : best), 0)
  const gap = Math.abs(d[i])
  if (gap < 5)
    return '네 축 모두 점수 차이가 5%p 미만이에요. 구체적인 생활 모습은 직접 답한 검사의 세부 항목에서 확인해 보세요.'
  const j = d[i] > 0 ? 0 : 1
  const sides = situations[i]
  return (
    domains[i] +
    '에서 차이가 가장 커요. 검사보다 사주 풀이에서 ' +
    poles[pairs[i][j]] +
    ' 쪽이 ' +
    Math.round(gap * 10) / 10 +
    '%p 더 높아요. ' +
    sides[j] +
    '와 ' +
    sides[1 - j] +
    ' 중 요즘 어느 쪽이 더 편한가요?'
  )
}
