import { useState } from 'react'
import { ChevronDown } from 'lucide-react'
import type { Report } from './reading'

type Stage = Report['timeline'][number]
const roles: Record<string, string> = {
  비겁: '자율·협력',
  식상: '표현·제작',
  재성: '돈·관리',
  관성: '책임·기준',
  인성: '학습·회복',
}
const interpretations: Record<string, string> = {
  비겁: '혼자 정할 일과 사람들과 나눌 일에 주목해요.',
  식상: '익힌 것을 말이나 결과물로 보여 주는 활동에 주목해요.',
  재성: '시간과 돈을 들인 만큼 무엇이 남는지 살펴봐요.',
  관성: '새로 맡는 책임에 맞춰 권한도 늘어나는지 확인해요.',
  인성: '배우는 시간과 쉬는 시간을 어디서 확보할지 살펴봐요.',
}
function difference(n: number) {
  return (n > 0 ? '+' : '') + Number(n.toFixed(1)) + '%p'
}
const scopeNames: Record<string, string> = {
  원국: '태어난 때',
  대운: '10년 흐름',
  세운: '한 해',
  월운: '한 달',
}
const linkNames: Record<string, string> = {
  천간합: '역할이 엮임',
  육합: '조율',
  삼합: '목표가 모임',
  반합: '일부 연결',
  방합: '한 방향으로 집중',
  천간충: '기준의 차이',
  충: '방향 전환',
  형: '기대와 부담',
  파: '약속의 빈틈',
  해: '엇갈린 전제',
  반복: '익숙한 주제',
}
const titleFor: Record<string, string> = {
  비겁: '나와 동료',
  식상: '표현과 생산',
  재성: '자원 관리',
  관성: '책임과 기준',
  인성: '배움과 회복',
}
function Comparison({ timeline }: { timeline: Stage[] }) {
  const [stage, set] = useState('선택한 운')
  const baseline = timeline[0].state
  const target = timeline.find((t) => t.label === stage) ?? timeline[timeline.length - 1]
  const now = target.state
  const rows = Object.keys(roles).map((key) => ({
    key,
    a: baseline.groups[key],
    b: now.groups[key],
    delta: Math.round((now.groups[key] - baseline.groups[key]) * 10) / 10,
  }))
  const strongest = Math.max(...rows.map((v) => v.a))
  const original = rows.filter((v) => v.a === strongest).map((v) => titleFor[v.key])
  const max = Math.max(...rows.map((v) => v.delta))
  const peaks = rows.filter((v) => v.delta === max && max > 0)
  const layer = timeline.slice(1, timeline.indexOf(target) + 1)
  return (
    <div className="compare">
      <div className="stage-picks" role="group" aria-label="원국과 비교할 단계">
        {timeline.slice(1).map((t) => (
          <button key={t.label} aria-pressed={target === t} onClick={() => set(t.label)}>
            <b>
              {t.label} {t.pillar}
            </b>
            <small>{scopeNames[t.label]}</small>
          </button>
        ))}
      </div>
      <small>태어날 때의 구성에 {layer.map((t) => scopeNames[t.label]).join(' · ')} 흐름을 더해 비교해요.</small>
      <div className="shift">
        <p>태어날 때는 <strong>{original.join(' · ')}</strong> 비중이 가장 커요.</p>
        {peaks.length ? (
          <>
            <b>{peaks.map((v) => titleFor[v.key]).join(' · ')} 비중이 가장 많이 늘어요</b>
            <p>{interpretations[peaks[0].key]}</p>
          </>
        ) : (
          '표시한 비중에 변화가 없어요.'
        )}
      </div>
      <details className="comparison-numbers pairing why" key={target.label}>
        <summary>수치와 명리 근거 보기 <ChevronDown /></summary>
        <div className="group-chart" role="table" aria-label="원국 대비 십성별 비중 변화">
          <div role="row">
            {['생활 주제', '원국', target.label + '까지', '차이'].map((v) => (
              <span role="columnheader" key={v}>
                {v}
              </span>
            ))}
          </div>
          {rows.map(({ key, a, b, delta }) => (
            <div role="row" key={key}>
              <span role="cell">
                {roles[key]}
                <small>{key}</small>
              </span>
              <span role="cell">
                {a}%<i style={{ width: a + '%' }} />
              </span>
              <span role="cell">
                {b}%<i style={{ width: b + '%' }} />
              </span>
              <span role="cell" className={delta > 0 ? 'rise' : delta < 0 ? 'fall' : ''}>
                {difference(delta)}
              </span>
            </div>
          ))}
        </div>
        <small>비중이 커질수록 해당 주제를 더 살펴봐요. 증감은 길흉이나 성공 확률을 뜻하지 않아요.</small>
        <div className="before-after">
          {(
            [
              ['돕는 힘', baseline.support + '%', now.support + '%'],
              ['강약', baseline.level, now.level],
              ['한열', baseline.climate.split(' · ')[0], now.climate.split(' · ')[0]],
              ['조습', baseline.climate.split(' · ')[1], now.climate.split(' · ')[1]],
            ] as string[][]
          ).map(([key, a, b]) => (
            <div key={key}>
              <small>{key}</small>
              <span>{a}</span>
              {a === b ? (
                <small>그대로</small>
              ) : (
                <>
                  <span>→</span>
                  <b>{b}</b>
                </>
              )}
            </div>
          ))}
        </div>
        <p>
          <b>{target.title}</b> · {target.text}
        </p>
      </details>
      <details className="why pairing">
        <summary>
          비율과 용어 읽는 법 <ChevronDown />
        </summary>
        <p>
          돕는 힘은 비겁과 인성을 합한 상대 비중이에요. 한열은 차고 더운 쪽, 조습은 마르고 습한 쪽으로
          기우는 정도를 뜻해요. 20%에서 25%가 되면 5%p 늘었다고 표시해요.
        </p>
        <p>
          원국을 그대로 두고 대운 20, 세운 14, 월운 8을 단계별로 더해 비중을 다시 계산해요. 월운의 계절값은
          40%를 더해요. 각 항목은 반올림해 합계에 작은 차이가 날 수 있어요.
        </p>
      </details>
    </div>
  )
}
function Lenses({ report }: { report: Report }) {
  const { references: r, views, overview } = report
  const [view, set] = useState(0)
  const questions = ['어떤 역할에서 힘을 쓰나', '무엇이 나를 받쳐 주나', '계절의 치우침을 어떻게 보나']
  const flags = r?.gains
  const hints = [
    r?.pattern?.name ? r.pattern.name + ' 후보' : '시주 미상 · 격국 유보',
    flags?.level ? flags.level + ' · 억부 후보 ' + r?.balance.join('·') : '시주 미상 · 강약 판정 유보',
    r?.climateStems.length ? '조후 후보 ' + r.climateStems.join('·') : '조후 후보 유보',
  ]
  return (
    <div>
      <div className="stage-picks" role="group" aria-label="명리 관점">
        {['격국', '억부', '조후'].map((label, i) => (
          <button key={label} aria-pressed={i === view} onClick={() => set(i)}>
            {label}
          </button>
        ))}
      </div>
      <h4>{questions[view]}</h4>
      {r && <em>{hints[view]}</em>}
      <p>{views[view]?.text}</p>
      {view === 1 && flags && (
        <div className="guide-evidence">
          {(['득령', '득지', '득세'] as const).map((key, i) => (
            <span key={key}>
              {['월지', '일지', '주변 지원'][i]} · {key} {flags[key] ? '있음' : '없음'}
            </span>
          ))}
        </div>
      )}
      <details className="pairing">
        <summary>
          세 관점을 종합하면 <ChevronDown />
        </summary>
        <p>{overview.text}</p>
        <small>{overview.evidence.join(' / ')}</small>
      </details>
    </div>
  )
}
function Links({ report }: { report: Report }) {
  const [scope, set] = useState('전체')
  const links = report.relations
  const list = links.filter((x) => scope === '전체' || scope === x.scope)
  return (
    <>
      <div className="stage-picks" role="group" aria-label="관계가 나타난 단계">
        {['전체', ...report.timeline.map((t) => t.label)].map((s) => (
          <button key={s} aria-pressed={s === scope} onClick={() => set(s)}>
            {s}
            <small>{s === '전체' ? links.length : links.filter((l) => l.scope === s).length}건</small>
          </button>
        ))}
      </div>
      <small>운에서 새로 만나는 자리부터 표시해요. 같은 자리에 합과 충이 함께 있을 수 있어요.</small>
      {[...list]
        .sort((a, b) => Object.keys(scopeNames).indexOf(b.scope) - Object.keys(scopeNames).indexOf(a.scope))
        .map((rel) => (
          <details key={rel.label} className="pairing link">
            <summary>
              <span>
                {linkNames[rel.kind] ?? rel.kind}
                <small>{rel.label}</small>
              </span>
              <ChevronDown />
            </summary>
            <p>{rel.reading}</p>
          </details>
        ))}
      {!list.length && <p>이 단계에 해당하는 관계가 없어요.</p>}
    </>
  )
}
function Earth({ report }: { report: Report }) {
  return (
    <>
      <p>같은 흙이라도 계절과 품은 기운이 달라요. 묘고는 저장의 비유예요.</p>
      {report.stores.map((s) => (
        <article className="soil" key={s.branch}>
          <b>
            {s.branch} · {s.season} · {s.store}
          </b>
          <small>
            {s.positions.join('·')}　/　{s.hidden}
          </small>
          <p>
            ‘{s.image}’의 모습이에요. {s.action}
          </p>
        </article>
      ))}
      {!report.stores.length && <small>원국과 선택한 운에 진·술·축·미가 없어요.</small>}
    </>
  )
}

export function Compare({ report }: { report: Report }) {
  const [tab, set] = useState(0)
  return (
    <section className="analysis-panel">
      <h2>태어날 때와 선택한 시기 비교</h2>
      <div role="group" aria-label="분석 항목" className="analysis-tabs">
        {['변화 요약', '세 관점', '합·충 등', '흙의 역할'].map((v, i) => (
          <button key={v} aria-pressed={tab === i} onClick={() => set(i)}>
            {v}
          </button>
        ))}
      </div>
      {tab === 0 ? (
        <Comparison timeline={report.timeline} />
      ) : tab === 1 ? (
        <Lenses report={report} />
      ) : tab === 2 ? (
        <Links report={report} />
      ) : (
        <Earth report={report} />
      )}
      <small className="guide-notice">{report.notice}</small>
    </section>
  )
}
