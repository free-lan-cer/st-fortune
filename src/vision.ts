import { annual, calculate, describe, korean, monthly, type Birth, type Reading } from './calendar.ts'
import { periodLabel, type Selection } from './reading.ts'
import { profileSummary } from './strategy.ts'
import { frameName, typeLabel, type Assessment, type Frame, type SavedTest } from './personality.ts'
import { inferTopic, interpret } from './tarotReading.ts'
import type { Draw } from './tarot.ts'
import type { Motif } from './tarotMeanings.ts'

export type Entry = { id: number; birth: Birth; name?: string } | { id: number; draw: Draw }
export const areas = {
  work: '일과 진로',
  create: '창작',
  learn: '배움',
  money: '돈과 생활',
  people: '관계',
  care: '건강과 휴식',
  travel: '여행',
  life: '일상',
}
export type Area = keyof typeof areas
export const states = { plan: '계획', active: '실천 중', pause: '잠시 보류', done: '이뤘어요' }
export const kinds = ['saju', 'mbti', 'tarot'] as const
export const names = { saju: '사주', mbti: 'MBTI', tarot: '타로' }
export type Kind = (typeof kinds)[number]
type Signals = {
  saju: { upper: string; lower: string; period?: string }
  tarot: Motif
  mbti: { type: string; frame: Frame | 'unknown' }
}
export type Source = {
  [K in Kind]: { kind: K; label: string; summary: string; action: string; signal: Signals[K]; area?: Area }
}[Kind]
export type Links = Partial<Record<Kind, Source>>
export type Goal = {
  id: string
  title: string
  area: Area
  why: string
  step: string
  due: string
  state: keyof typeof states
  theme: string
  photo?: string
  links: Links
  created: number
  completed?: number
  beforeDone?: Exclude<Goal['state'], 'done'>
  journal: { at: number; text: string }[]
}
export type Board = {
  year: number
  revision: number
  motto: string
  goals: Goal[]
  focus?: string
}
export const dateKey = (ms: number) => new Date(ms + 9 * 3600_000).toISOString().slice(0, 10)
export const thisYear = () => Number(dateKey(Date.now()).slice(0, 4))
export const blankBoard = (year: number): Board => ({ year, revision: 0, motto: '', goals: [] })
export function sajuSource(
  r: Reading,
  focus?: { selected: Selection; topic: string; key: string; action: string },
): Source {
  const { upper, lower } = describe(r.day, r.chart[1])
  const { strength, work } = profileSummary(r)
  const label = korean(r.day) + '일주'
  if (focus) {
    const { selected, topic, key, action } = focus
    const { year, month } = selected
    const pillar = month ? monthly(year + Number(month === 1), month) : annual(year)
    const area: Record<string, Area> = {
      work: 'work',
      money: 'money',
      love: 'people',
      docs: 'work',
      pace: 'care',
    }
    return {
      kind: 'saju',
      label: label + ' · ' + periodLabel(selected) + ' · ' + topic,
      summary: strength,
      action,
      area: area[key],
      signal: { upper, lower, period: describe(r.day, pillar).upper },
    }
  }
  return { kind: 'saju', label, summary: strength, action: work, signal: { upper, lower } }
}
export function mbtiSource(data: Assessment, frame?: Frame): Source {
  const axes = [...data.axes].sort((a, b) => Math.abs(b.score - 50) - Math.abs(a.score - 50))
  return {
    kind: 'mbti',
    label: typeLabel(data.type) + ' · ' + frameName(frame),
    summary: data.portrait?.talent || axes[0].note,
    action: data.portrait?.experiment || axes[1].note,
    signal: {
      type: data.axes.map((a, i) => (Math.abs(a.score - 50) <= 5 ? 'X' : data.type[i])).join(''),
      frame: frame ?? 'unknown',
    },
  }
}
export function tarotSource(draw: Draw, quarter = 0): Source {
  const topic = inferTopic(draw)
  const result = interpret(draw, topic, quarter)
  const label = topic + ' · ' + (draw.spread === '12카드' ? quarter + 1 + '분기' : draw.spread)
  const area: Area = /창작/.test(topic)
    ? 'create'
    : /금전|자산/.test(topic)
      ? 'money'
      : /친구|썸|연애|연락|결혼/.test(topic)
        ? 'people'
        : /직업|취업|사업/.test(topic)
          ? 'work'
          : /학업/.test(topic)
            ? 'learn'
            : /마음/.test(topic)
              ? 'care'
              : 'life'
  return {
    kind: 'tarot',
    label,
    area,
    summary: draw.spread === '양자택일' ? '두 선택을 비교할 기준' : result.title + ' · ' + result.basis,
    action: result.action,
    signal: result.motif,
  }
}
export type Choice = { id: string; title: string; source: Source }
export function choicesFor(records: Entry[], tests: SavedTest[]) {
  const choices: Choice[] = []
  for (const e of records) {
    try {
      if ('birth' in e) {
        const source = sajuSource(calculate(e.birth))
        choices.push({
          id: 's' + e.id,
          title: (e.name || e.birth.name || '명식') + ' · ' + source.label,
          source,
        })
      } else {
        const count = e.draw.spread === '12카드' ? 4 : 1
        for (let q = 0; q < count; q++) {
          const source = tarotSource(e.draw, q)
          choices.push({
            id: 't' + e.id + '-' + q,
            title: [source.label, e.draw.question.slice(0, 35), dateKey(e.id)].filter(Boolean).join(' · '),
            source,
          })
        }
      }
    } catch {
      /* Invalid old records must not make the rest of the board unavailable. */
    }
  }
  for (const t of tests) {
    const source = mbtiSource(t.result, t.frame)
    choices.push({ id: 'm' + t.id, title: [t.name, source.label, dateKey(t.id)].join(' · '), source })
  }
  return choices
}
export function newGoal(links: Links): Goal {
  const area = links.tarot?.area ?? links.saju?.area ?? 'life'
  const themes: Record<Area, string> = {
    create: 'dawn',
    learn: 'stars',
    money: 'peaks',
    care: 'forest',
    people: 'dawn',
    travel: 'peaks',
    work: 'stars',
    life: 'forest',
  }
  return {
    id: crypto.randomUUID(),
    created: Date.now(),
    title: '',
    area,
    why: '',
    step: '',
    due: '',
    state: 'plan',
    theme: themes[area],
    links,
    journal: [],
  }
}
export function saveGoal(board: Board, draft: Goal, note: string, now = Date.now()): Board {
  const existing = board.goals.find((g) => g.id === draft.id)
  const goal = {
    ...draft,
    title: draft.title.trim(),
    step: draft.step.trim(),
    why: draft.why.trim(),
    beforeDone:
      draft.state === 'done'
        ? existing?.state === 'done'
          ? existing.beforeDone
          : existing?.state
        : undefined,
    completed: draft.state === 'done' ? (existing?.completed ?? now) : undefined,
    journal: note.trim() ? [{ at: now, text: note.trim() }, ...draft.journal] : draft.journal,
  }
  return {
    ...board,
    goals: existing ? board.goals.map((g) => (g.id === goal.id ? goal : g)) : [goal, ...board.goals],
  }
}
export function removeGoal(board: Board, id: string): Board {
  return {
    ...board,
    focus: board.focus === id ? undefined : board.focus,
    goals: board.goals.filter((g) => g.id !== id),
  }
}
export type Plan = {
  combination?: string
  label: string
  action: string
  review: string
  lenses: { source: Kind; text: string }[]
}
// Explicit allowlist. Never serialize the entire goal, photo, history or question.
export function planInput(goal: Goal) {
  const { saju, tarot, mbti } = goal.links
  return {
    area: goal.area,
    state: goal.state,
    ...(saju && { saju: saju.signal }),
    ...(tarot && { tarot: tarot.signal }),
    ...(mbti && { mbti: mbti.signal }),
  }
}
