import { useEffect, useState } from 'react'
import {
  BriefcaseBusiness,
  Wallet,
  Heart,
  Files,
  Leaf,
  ChevronDown,
  Compass,
  RefreshCw,
} from 'lucide-react'
import {
  currentWindow,
  jie,
  matches,
  monthsFor,
  payload,
  periodLabel,
  type Report,
  type Selection,
} from './reading'
import { korean, type Reading } from './calendar'
import { Compare } from './Compare'
import './guide.css'

const endpoint =
  (import.meta.env.VITE_SAJU_API || 'https://st-future-api.play00.workers.dev').replace(/\/$/, '') +
  '/v1/reading'

export function useReading(r: Reading, ages: number[], selection: Selection) {
  const body = JSON.stringify(payload(r, ages, selection))
  const [attempt, reload] = useState(0)
  const [state, set] = useState<{
    body: string
    attempt: number
    report?: Report
    error?: string
  }>()
  useEffect(() => {
    const controller = new AbortController()
    let active = true
    const timer = window.setTimeout(() => controller.abort(), 12000)
    async function run() {
      try {
        const response = await fetch(endpoint, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body,
          signal: controller.signal,
          referrerPolicy: 'no-referrer',
          credentials: 'omit',
        })
        if (!response.ok) throw Error()
        const report: Report = await response.json()
        if (!matches(report, JSON.parse(body))) throw Error()
        if (active) set({ body, attempt, report })
      } catch {
        if (active)
          set({
            body,
            attempt,
            error: '지금은 생활 풀이를 불러오기 어려워요. 아래 명식과 대운은 그대로 볼 수 있어요.',
          })
      } finally {
        window.clearTimeout(timer)
      }
    }
    void run()
    return () => {
      active = false
      window.clearTimeout(timer)
      controller.abort()
    }
  }, [body, attempt])
  const current = state?.body === body && state.attempt === attempt ? state : undefined
  return {
    report: current?.report,
    profile: state?.report?.profile,
    error: current?.error,
    retry: () => reload((n) => n + 1),
  }
}

const icons = [BriefcaseBusiness, Wallet, Heart, Files, Leaf]

function Evidence({ items }: { items: string[] }) {
  return (
    <div className="guide-evidence">
      {items.map((item) => (
        <span key={item}>{item}</span>
      ))}
    </div>
  )
}

function Profile({ profile: p }: { profile: Report['profile'] }) {
  const [index, pick] = useState(0)
  const talents = p.talents ?? []
  const t = talents[index]
  const day = p.dayPillar ?? p.image.split(' · ')[0]
  return (
    <section className="day-intro">
      <small>나의 일주</small>
      <h2>
        {korean(day)}일주 <em>{day}</em>
        <span>{p.image.split(' · ')[1]}</span>
      </h2>
      <details className="why pairing">
        <summary>
          일주 풀이 <ChevronDown />
        </summary>
        <p>{p.dayDescription ?? p.question}</p>
        <p>{p.dayGround}</p>
      </details>
      <div className="traits">
        <h3>기질과 적성</h3>
        <dl>
          <dt>기질</dt>
          <dd>{p.strengths?.join(' · ') ?? p.trait}</dd>
          <dt>적성</dt>
          <dd>{p.work ?? p.aptitude}</dd>
        </dl>
        <details className="pairing why">
          <summary>
            {t ? '재능 ' + talents.length + '가지와 기질 자세히 보기' : '기질 자세히 보기'} <ChevronDown />
          </summary>
          <p>
            {p.trait} {p.watch}
          </p>
          {t && (
            <>
              <select value={index} aria-label="재능 선택" onChange={(e) => pick(Number(e.target.value))}>
                {talents.map((item, i) => (
                  <option key={item.name} value={i}>
                    {item.name} · {item.title}
                  </option>
                ))}
              </select>
              <h4>{t.title}</h4>
              <p>
                {t.text} {t.practice}
              </p>
              <small>
                {t.status} · {t.condition}
              </small>
              <Evidence items={t.evidence} />
            </>
          )}
        </details>
      </div>
    </section>
  )
}

function Detail({ report, topic, pick }: { report: Report; topic: number; pick: (n: number) => void }) {
  const { overview, topics } = report
  const chosen = topics[topic]
  const { plan, focus } = chosen
  return (
    <>
      <div className="guide-overview">
        <b>{overview.title}</b>
        <details className="why pairing">
          <summary>
            전체 흐름 <ChevronDown />
          </summary>
          <p>{overview.text}</p>
          <Evidence items={overview.evidence} />
        </details>
      </div>
      <div className="topic-switch" role="group" aria-label="생활 주제">
        {topics.map((t, i) => {
          const Icon = icons[i]
          return (
            <button key={t.key} aria-label={t.name} aria-pressed={topic === i} onClick={() => pick(i)}>
              <Icon />
              {t.name.split('·')[0]}
            </button>
          )
        })}
      </div>
      <article className="topic" aria-live="polite">
        <h3>{chosen.title}</h3>
        {focus && (
          <p className="focus-question">
            <b>{focus.period === '월운' ? '이달' : '이 해'}의 질문</b>
            {focus.question}
          </p>
        )}
        <dl>
          <dt>기회</dt>
          <dd>{chosen.opportunity}</dd>
          <dt>주의</dt>
          <dd>{chosen.caution}</dd>
        </dl>
        {plan ? (
          <div className="plan">
            <h4>{plan.situation}</h4>
            <ol>
              {plan.steps.map((s) => (
                <li key={s}>{s}</li>
              ))}
            </ol>
            <div className="example">
              <b>예시</b>
              {plan.example}
            </div>
            <p>
              <b>다음 판단</b> {plan.check}
            </p>
          </div>
        ) : (
          <p>{chosen.action}</p>
        )}
        <details className="pairing why" key={chosen.key}>
          <summary>
            이렇게 읽은 이유 <ChevronDown />
          </summary>
          {focus && focus.groups.length > 0 && (
            <p>
              {focus.period}을 더했을 때 직전 단계보다 {focus.groups.join('·')} 비중이 {focus.delta}%p 늘어
              이 주제를 질문에 반영했어요.
            </p>
          )}
          <p>{chosen.reason}</p>
          <Evidence items={chosen.evidence} />
        </details>
      </article>
      <Compare report={report} />
    </>
  )
}

type GuideProps = {
  selected: Selection
  select: (v: Selection) => void
  remote: ReturnType<typeof useReading>
  elapsed: boolean
  boundary: boolean
}
export function Guide({
  selected,
  select,
  remote: { report, profile, error, retry },
  elapsed,
  boundary,
}: GuideProps) {
  const [topic, pick] = useState(0)
  const { year, month } = selected
  return (
    <section className="panel surface guide">
      {profile && <Profile profile={profile} />}
      <div id="guide">
        <div className="guide-heading">
          <h2>
            <Compass />
            생활 풀이
          </h2>
          <button className="back-now" onClick={() => select(currentWindow())}>
            <RefreshCw />
            현재 절기
          </button>
        </div>
        <div className="guide-controls">
          <select
            aria-label="풀이 세운"
            value={year}
            onChange={(e) => {
              const year = Number(e.target.value)
              select({ year, month: year === 2162 && month === 1 ? null : month })
            }}
          >
            {Array.from({ length: 263 }, (_, i) => (
              <option key={i} value={1900 + i}>
                {1900 + i}년 세운
              </option>
            ))}
          </select>
          <select
            aria-label="풀이 월운"
            value={month ?? 0}
            onChange={(e) => select({ year, month: Number(e.target.value) || null })}
          >
            <option value={0}>한 해 전체</option>
            {monthsFor(year).map((m) => (
              <option key={m} value={m}>
                {m === 1 ? '이듬해 ' : ''}
                {m}월 · {jie[m - 1]}
              </option>
            ))}
          </select>
        </div>
        <small>
          {periodLabel(selected)}　/　대운은 {elapsed ? '경과 시간' : '세는나이'} 기준
        </small>
        {boundary && (
          <p className="uncertain">
            절입일에 태어나 생시에 따라 연주·월주·대운이 달라질 수 있어요. 정오 기준의 잠정 풀이예요.
          </p>
        )}
        {report?.notes.map((n) => (
          <p className="uncertain" key={n}>
            {n}
          </p>
        ))}
      </div>
      {report ? (
        <Detail report={report} topic={topic} pick={pick} />
      ) : error ? (
        <div role="status" className="guide-failure">
          <p>{error}</p>
          <button className="outline" onClick={retry}>
            다시 불러오기
          </button>
        </div>
      ) : (
        <p role="status" className="guide-loading">
          명식에 선택한 운을 겹쳐 보고 있어요…
        </p>
      )}
    </section>
  )
}
