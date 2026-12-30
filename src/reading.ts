import terms from './terms.json' with { type: 'json' }
import { annual, monthly, type Reading } from './calendar.ts'

// Spring year: 寅 starts at 입춘, 丑 ends at the next 입춘.
export type Selection = { year: number; month: number | null }
export const jie = '소한 입춘 경칩 청명 입하 망종 소서 입추 백로 한로 입동 대설'.split(' ')
export const monthsFor = (year: number) =>
  year === 2162 ? [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12] : [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 1]
export function currentWindow(ms = Date.now()): Selection {
  const rows = terms.flat()
  const next = rows.findIndex((t) => t * 1000 > ms)
  const index = (next === -1 ? rows.length : next) - 1
  const month = (index % 12) + 1
  const year = 1899 + Math.floor(index / 12) - Number(month === 1)
  if (year < 1900) return { year: 1900, month: null }
  return { year, month }
}

export function periodLabel({ year, month }: Selection) {
  return month
    ? `${year + Number(month === 1)}년 ${month}월 · ${jie[month - 1]} 이후`
    : `${year}년 · 입춘 이후 한 해`
}

export function payload(r: Reading, ages: number[], { year, month }: Selection) {
  const i = ages.findIndex((start) => year >= start && year < start + 10)
  return {
    chart: r.chart,
    year: year + Number(month === 1),
    month,
    decade: r.luck[i]?.p ?? null,
  }
}

type Topic = {
  question?: string
  key: string
  name: string
  title: string
  opportunity: string
  caution: string
  action: string
  evidence: string[]
  reason?: string
  plan?: { situation: string; steps: string[]; example: string; check: string }
  focus?: { period: string; groups: string[]; delta: number; question: string }
}
export type Report = {
  spirits?: {
    rules: string
    rows: {
      name: string
      label: string
      basis: string
      matches: { position: string; pillar: string; scope: string }[]
    }[]
  }
  personality?: import('./personality').Estimate
  version: string
  timing?: {
    scope: string
    explanation: string
    mode: string
    action: string
    check: string
    caution: string
    evidence: string[]
  }
  period: {
    year: number
    month: number | null
    solarYear: number
    대운?: string
    세운: string
    월운?: string
  }
  profile: {
    strengths?: string[]
    work?: string
    watch?: string
    dayPillar?: string
    dayDescription?: string
    dayGround?: string
    talents?: {
      name: string
      title: string
      text: string
      practice: string
      condition: string
      status: string
      evidence: string[]
    }[]
    image: string
    question: string
    trait: string
    aptitude: string
    evidence: string
  }
  overview: { title: string; text: string; evidence: string[] }
  timeline: {
    label: string
    pillar: string
    title: string
    gods: string
    text: string
    state: {
      support: number
      level: string
      climate: string
      groups: Record<string, number>
    }
  }[]
  views: { name: string; text: string }[]
  references?: {
    pattern: { name: string } | null
    gains: { level: string; 득령: boolean; 득지: boolean; 득세: boolean } | null
    balance: string[]
    climateStems: string[]
  }
  relations: { positions?: string[]; kind: string; label: string; scope: string; reading: string }[]
  stores: {
    branch: string
    positions: string[]
    store: string
    season: string
    hidden: string
    image: string
    action: string
  }[]
  topics: Topic[]
  notes: string[]
  notice: string
}

export function matches(data: Report, request: ReturnType<typeof payload>) {
  const period = data?.period
  const y = request.year - Number(request.month === 1)
  return (
    data?.version?.startsWith('1.') &&
    period?.year === request.year &&
    period.month === request.month &&
    (period.대운 ?? null) === request.decade &&
    period.세운 === annual(y) &&
    (period.월운 ?? null) === (request.month ? monthly(request.year, request.month) : null) &&
    data.profile &&
    data.overview &&
    data.topics?.length === 5 &&
    data.timeline?.length >= 2 &&
    [data.relations, data.stores, data.notes, data.views].every(Array.isArray)
  )
}

export function reportPrompt(report: Report, selected: Selection) {
  return [
    periodLabel(selected) + ' · my star의 참고 해석',
    ...report.notes,
    report.overview.title,
    report.overview.text,
    report.profile.trait,
    report.profile.aptitude,
    ...report.views.map((v) => v.name + ' · ' + v.text),
    ...report.timeline.map(
      (t) => `${t.label} ${t.pillar} 반영 · 비겁·인성 ${t.state.support}% / ${t.state.climate}`,
    ),
    ...report.topics.map(
      (t) => `${t.name} · ${t.action} ${t.reason ?? ''} (근거 ${t.evidence.join(', ')})`,
    ),
    '위 조언이 성립하는 조건과 다른 해석을 함께 검토해 줘. 실제 사건과 상대의 의사는 추측으로 확정하지 마.',
  ]
}
