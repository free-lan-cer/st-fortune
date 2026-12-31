import { VisionPin } from './VisionHub'
import { sajuSource } from './vision'
import { useEffect, useState, type ReactNode } from 'react'
import {
  BriefcaseBusiness,
  Wallet,
  Heart,
  Files,
  Leaf,
  ChevronDown,
  Compass,
  CalendarDays,
} from 'lucide-react'
import { matches, monthsFor, payload, periodLabel, type Report, type Selection } from './reading'
import { korean, type Reading } from './calendar'
import { Compare } from './Compare'
import './guide.css'
import { profileSummary, topicQuestion } from './strategy'
import { Outlook } from './Outlook'

import { apiRoot } from './starApi'
import { StarCompare } from './StarCompare'

const endpoint = apiRoot + '/reading'

export function useReading(r: Reading, ages: number[], selection: Selection) {
  const body = JSON.stringify(payload(r, ages, selection))
  const [attempt, reload] = useState(0)
  const [state, set] = useState<{
    body: string
    attempt: number
    report?: Report
    profile?: Report['profile']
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
          set((last) => ({
            body,
            attempt,
            profile: last?.report?.profile ?? last?.profile,
            error: '분야별 풀이를 불러오지 못했어요. 위의 운세 요약과 아래 명식은 바로 볼 수 있어요.',
          }))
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
    profile: state?.report?.profile ?? state?.profile,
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

function Profile({
  reading,
  profile: p,
  detail,
}: {
  reading: Reading
  profile?: Report['profile']
  detail: ReactNode
}) {
  const [index, pick] = useState(0)
  const talents = p?.talents ?? []
  const t = talents[index]
  const day = reading.day
  const plain = profileSummary(reading)
  return (
    <section className="day-intro">
      <small>나의 일주</small>
      <h2>
        {korean(day)}일주 <em>{day}</em>
        {p && <span>{p.image.split(' · ')[1]}</span>}
      </h2>
      <details className="why pairing day-detail">
        <summary>
          일주·명식 자세히 <ChevronDown />
        </summary>
        {p && (
          <>
            <p>{p.dayDescription ?? p.question}</p>
            <p>{p.dayGround}</p>
          </>
        )}
        {detail}
      </details>
      <div className="traits">
        <h3>기질과 적성</h3>
        <dl>
          <dt>강점</dt>
          <dd>{plain.strength}</dd>
          <dt>잘 맞는 일</dt>
          <dd>{plain.work}</dd>
        </dl>
        {p && (
          <details className="pairing why">
            <summary>
              {t ? '재능 ' + talents.length + '가지와 기질 자세히 보기' : '기질 자세히 보기'}{' '}
              <ChevronDown />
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
        )}
        <VisionPin source={sajuSource(reading)} label="강점을 비전보드에 담기" />
      </div>
    </section>
  )
}

function Detail({
  report,
  topic,
  pick,
  question,
}: {
  report: Report
  topic: number
  pick: (n: number) => void
  question?: string
}) {
  const { topics } = report
  const chosen = topics[topic]
  const { plan, focus } = chosen
  return (
    <>
      <div className="topic-switch" role="group" aria-label="생활 주제">
        {topics.map((t, i) => {
          const Icon = icons[i]
          return (
            <button key={t.key} aria-label={t.name} aria-pressed={topic === i} onClick={() => pick(i)}>
              <Icon />
              {t.key === 'docs' ? '계약' : t.name.split('·')[0]}
            </button>
          )
        })}
      </div>
      <article className="topic" aria-live="polite">
        <h3>{chosen.question ?? question ?? chosen.title}</h3>
        <dl className="plain-points">
          <dt>유리한 점</dt>
          <dd>{chosen.opportunity}</dd>
          <dt>주의할 점</dt>
          <dd>{chosen.caution.replace('식상생재의 연결에서도 ', '')}</dd>
        </dl>
        <p className="action-box">
          <b>해볼 일</b> {chosen.action}
        </p>
        {plan && (
          <details className="plan pairing why plan-example" key={chosen.key}>
            <summary>
              상황별 예시와 판단 기준 <ChevronDown />
            </summary>
            <h4 className="example-case">{plan.situation.replace(/다면$/, '다면?')}</h4>
            <ol>
              {plan.steps.map((s) => (
                <li key={s}>{s}</li>
              ))}
            </ol>
            <div className="example">{plan.example}</div>
            <p>
              <b>판단 기준</b> {plan.check}
            </p>
          </details>
        )}
        <details className="pairing why" key={chosen.key + '-reason'}>
          <summary>
            이 조언이 나온 이유 <ChevronDown />
          </summary>
          {focus && focus.question !== chosen.action && (
            <p>
              <b>함께 살필 점</b> {focus.question}
            </p>
          )}
          {focus && focus.groups.length > 0 && (
            <p>
              {focus.period}을 반영하면 {focus.groups.join('·')} 비중이 직전 단계에서 {focus.delta}%p
              늘어요. 이 수치는 명식 안에서 달라지는 비중이에요.
            </p>
          )}
          <p>
            <b>{chosen.title}</b> {chosen.reason}
          </p>
          <Evidence items={chosen.evidence} />
        </details>
      </article>
    </>
  )
}

type GuideProps = {
  detail: ReactNode
  reading: Reading
  ages: number[]
  selected: Selection
  select: (v: Selection) => void
  remote: ReturnType<typeof useReading>
  elapsed: boolean
  boundary: boolean
  decadeStart?: number
}
export function Guide({
  detail,
  reading,
  ages,
  selected,
  select,
  remote: { report, profile, error, retry },
  elapsed,
  boundary,
  decadeStart,
}: GuideProps) {
  const [topic, pick] = useState(0)
  const [custom, showCustom] = useState(false)
  const { year, month } = selected
  return (
    <section className="panel surface guide">
      <Profile reading={reading} profile={profile} detail={detail} />
      <div>
        <div className="guide-heading">
          <h2>
            <Compass />
            운세 한눈에
          </h2>
          <button className="back-now" aria-expanded={custom} onClick={() => showCustom(!custom)}>
            <CalendarDays />
            다른 시기
          </button>
        </div>
        {custom && (
          <div className="time-options">
            <div className="guide-controls">
              <select
                aria-label="풀이 연도"
                value={year}
                onChange={(e) => {
                  const year = Number(e.target.value)
                  select({ year, month: year === 2162 && month === 1 ? null : month })
                }}
              >
                {Array.from({ length: 263 }, (_, i) => (
                  <option key={i} value={1900 + i}>
                    {1900 + i}년
                  </option>
                ))}
              </select>
              <select
                aria-label="풀이 월"
                value={month ?? 0}
                onChange={(e) => select({ year, month: Number(e.target.value) || null })}
              >
                <option value={0}>한 해 전체</option>
                {monthsFor(year).map((m) => (
                  <option key={m} value={m}>
                    {m === 1 ? '이듬해 ' : ''}
                    {m}월
                  </option>
                ))}
              </select>
            </div>
            <p>한 해는 입춘부터 다음 입춘 전까지예요. 1월은 다음 해 1월을 가리켜요.</p>
          </div>
        )}
        <Outlook
          reading={reading}
          ages={ages}
          selected={selected}
          report={report}
          select={(value) => {
            select(value)
            showCustom(false)
          }}
        />
        {boundary && (
          <p className="uncertain">
            절입일에 태어나 생시에 따라 연주·월주·대운이 달라질 수 있어요. 정오 기준의 잠정 풀이예요.
          </p>
        )}
        {report?.notes
          .filter((n) => !n.includes('대운이 지정'))
          .map((n) => (
            <p className="uncertain" key={n}>
              {n}
            </p>
          ))}
      </div>
      <StarCompare report={report} />
      <section id="guide" className="life-reading">
        <h2>
          분야별 운세 <small>{periodLabel(selected)}</small>
        </h2>
        {report ? (
          <>
            <Detail
              report={report}
              topic={topic}
              pick={pick}
              question={topicQuestion(reading.day, selected, report.topics[topic].key)}
            />
            <VisionPin
              source={sajuSource(reading, {
                selected,
                topic: report.topics[topic].name,
                key: report.topics[topic].key,
                action: report.topics[topic].action,
              })}
              label="이 조언을 비전보드에 담기"
            />
            <details className="detailed-fortune" key={periodLabel(selected)}>
              <summary>
                대운·세운과 풀이 근거 <ChevronDown />
              </summary>
              <small>
                대운은 10년, 세운은 1년, 월운은 한 달의 흐름이에요. 대운은{' '}
                {elapsed ? '경과 시간' : '세는나이'} 기준이에요.
              </small>
              {!report.period.대운 && (
                <p>이 시기는 계산한 10년 주기 범위 밖이라 연도와 선택한 월을 기준으로 읽었어요.</p>
              )}
              <Compare report={report} decadeStart={decadeStart} />
            </details>
          </>
        ) : error ? (
          <div role="status" className="guide-failure">
            <p>{error}</p>
            <button className="outline" onClick={retry}>
              다시 불러오기
            </button>
          </div>
        ) : (
          <p role="status" className="guide-loading">
            선택한 시기의 분야별 풀이를 불러오고 있어요…
          </p>
        )}
      </section>
    </section>
  )
}
