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
import type { Reading } from './calendar'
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

function Detail({ report, topic, pick }: { report: Report; topic: number; pick: (i: number) => void }) {
  const { overview, profile, timeline, views, relations, stores, topics } = report
  const chosen = topics[topic]
  return (
    <>
      <section className="beginner day-intro">
        <small>나의 일주</small>
        <h2>
          {profile.dayPillar ?? profile.image.split(' · ')[0]} · {profile.image.split(' · ')[1]}
        </h2>
        <p>{profile.dayDescription ?? profile.question}</p>
        {profile.dayGround && <p>{profile.dayGround}</p>}
      </section>
      <section className="beginner">
        <h2>기질과 적성</h2>
        <p>{profile.trait}</p>
        <p>{profile.aptitude}</p>
        <h3>재능을 발휘하는 방식</h3>
        {profile.talents?.length ? (
          profile.talents.map((t) => (
            <article className="talent" key={t.name}>
              <h4>{t.title}</h4>
              <p>{t.text}</p>
              <p>{t.practice}</p>
              <details className="pairing why">
                <summary>
                  {t.name} · 성립 조건과 근거 <ChevronDown />
                </summary>
                <p>
                  {t.status}. {t.condition}
                </p>
                <Evidence items={t.evidence} />
              </details>
            </article>
          ))
        ) : (
          <p>
            이 명식에서는 특정 조합의 이름을 서둘러 붙이기보다 위의 월주 강점을 실제 활동에서 확인해 봐요.
          </p>
        )}
      </section>
      <div className="guide-overview">
        <small>
          {timeline
            .slice(1)
            .map((t) => t.label + ' ' + t.pillar)
            .join('　·　')}
        </small>
        <h2>{overview.title}</h2>
        <p>{overview.text}</p>
        <details className="pairing why">
          <summary>
            명리 근거 보기 <ChevronDown />
          </summary>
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
        <small>{chosen.name}</small>
        <h3>{chosen.title}</h3>
        <dl>
          <dt>기회</dt>
          <dd>{chosen.opportunity}</dd>
          <dt>주의</dt>
          <dd>{chosen.caution}</dd>
        </dl>
        <p className="practice">
          <b>해볼 일</b>
          {chosen.action}
        </p>
        <details className="pairing why" key={chosen.key}>
          <summary>
            이렇게 읽은 이유 <ChevronDown />
          </summary>
          {chosen.reason && <p>{chosen.reason}</p>}
          <Evidence items={chosen.evidence} />
        </details>
      </article>
      <details className="guide-section">
        <summary>
          원국과 선택한 운의 차이 <ChevronDown />
        </summary>
        <p>태어난 계절을 기준으로 운을 하나씩 더했어요. 비율은 나를 돕는 기운인 비겁과 인성의 합이에요.</p>
        <div className="guide-stages">
          {timeline.map((t) => (
            <div key={t.label}>
              <div className="guide-heading">
                <b>
                  {t.label} {t.pillar}
                </b>
                <em>
                  {t.state.support}% · {t.state.level}
                </em>
              </div>
              <div className="guide-meter">
                <i style={{ width: t.state.support + '%' }} />
              </div>
              <small>
                {t.state.climate}
                {t.gods && '　/　' + t.gods}
              </small>
              {t.text && (
                <>
                  <h4>{t.title}</h4>
                  <p>{t.text}</p>
                </>
              )}
            </div>
          ))}
        </div>
        <small>
          원국에 대운 20, 세운 14, 월운 8의 가중치를 차례로 더해 비중을 다시 구해요. 월운의 계절은 40%만
          더해요. 월하의 비교용 기준이며 운이 원국을 바꾼다는 뜻은 아니에요.
        </small>
      </details>
      <details className="guide-section">
        <summary>
          격국·억부·조후를 함께 보면 <ChevronDown />
        </summary>
        {views.map((v) => (
          <div key={v.name}>
            <h4>{v.name}</h4>
            <p>{v.text}</p>
          </div>
        ))}
        <small>
          격국은 월령과 투출, 억부는 일간을 돕고 쓰는 힘, 조후는 한난조습을 중심으로 봐요. 아래 기본 명식의
          간이 기준과 다를 수 있어요.
        </small>
      </details>
      <details className="guide-section">
        <summary>
          합·충·형·파·해와 진술축미 <ChevronDown />
        </summary>
        <p>원국과 선택한 운에서 만나는 자리예요. 합이 생겨도 원래 오행은 그대로 두었어요.</p>
        {timeline
          .slice()
          .reverse()
          .map((t) => {
            const list = relations.filter((rel) => rel.scope === t.label)
            return (
              list.length > 0 && (
                <div key={t.label}>
                  <h4>
                    {t.label} {t.pillar}
                  </h4>
                  {list.map((rel) => (
                    <details className="pairing" key={rel.label}>
                      <summary>
                        {rel.label}
                        <ChevronDown />
                      </summary>
                      <p>{rel.reading}</p>
                    </details>
                  ))}
                </div>
              )
            )
          })}
        {!relations.length && <p>이 기준에서 별도로 짚을 관계가 없어요.</p>}
        {stores.length > 0 && (
          <>
            <h4>진·술·축·미가 품은 기운</h4>
            <small>묘고는 기운을 저장하는 모습에 빗댄 표현이에요. 실제 재산의 크기와는 구별해요.</small>
            {stores.map((s) => (
              <div className="soil" key={s.branch}>
                <b>
                  {s.branch} · {s.store}　{s.season}
                </b>
                <small>
                  {s.positions.join('·')}　/　{s.hidden}
                </small>
                <p>
                  ‘{s.image}’의 모습이에요. {s.action}
                </p>
              </div>
            ))}
          </>
        )}
      </details>
      <small className="guide-notice">{report.notice}</small>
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
  remote: { report, error, retry },
  elapsed,
  boundary,
}: GuideProps) {
  const [topic, pick] = useState(0)
  const { year, month } = selected
  return (
    <section className="panel surface guide" id="guide">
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
