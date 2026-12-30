import { createContext, useContext, useState, useEffect, useRef } from 'react'
import { ArrowRight, ChevronDown, Sparkles, X } from 'lucide-react'
import { Balance } from './Balance'
import {
  contrast,
  domains,
  pairs,
  pct,
  poles,
  stamp,
  typeLabel,
  type SavedTest,
  type Stage,
  type Estimate,
} from './personality'
import type { Report } from './reading'

export const TestsContext = createContext<{
  tests: SavedTest[]
  compareId?: number
  pending: boolean
  requestCompare: (value: boolean) => void
  alias?: string
  pickTest: (id: number) => void
}>({ tests: [], pickTest: () => {}, pending: false, requestCompare: () => {} })

function Movement({ base, stage }: { base: Stage; stage: Stage }) {
  if (stage === base)
    return <p>원국은 출생 명식만으로 본 성향이에요. 대운이나 세운의 영향은 더하지 않았어요.</p>
  const shifts = stage.scores.map((v, i) => v - base.scores[i])
  const i = shifts.reduce((best, n, j) => (Math.abs(n) > Math.abs(shifts[best]) ? j : best), 0)
  if (Math.abs(shifts[i]) < 0.1) return <p>원국과 네 축의 점수가 거의 같아요.</p>
  const pole = pairs[i][shifts[i] > 0 ? 0 : 1]
  const ideas: Record<string, string> = {
    E: '아이디어를 사람들과 주고받고 싶을 때가 늘었나요?',
    I: '혼자 생각을 정리할 시간이 더 필요해졌나요?',
    S: '새로운 계획을 세울 때 실제 사례나 비용부터 찾아보나요?',
    N: '눈앞의 일에서 다른 가능성을 떠올리는 일이 많아졌나요?',
    T: '어려운 결정을 할 때 판단 기준을 먼저 적어 보나요?',
    F: '선택이 주변 사람에게 어떤 영향을 줄지 먼저 떠올리나요?',
    J: '일정을 미리 정해 두면 더 마음이 놓이나요?',
    P: '일정에 여유를 두고 그때그때 조절하는 게 더 편한가요?',
  }
  return (
    <p>
      원국에서 가장 크게 달라진 부분은{' '}
      <em>
        {poles[pole]}({pole}) 쪽이에요.
      </em>{' '}
      {Math.round(Math.abs(shifts[i]) * 10) / 10}%p 높아졌어요. {ideas[pole]}
    </p>
  )
}

const messages = [
  [
    '이야기를 꺼내면서 생각이 풀리는지 살펴보세요.',
    '혼자 정리할 시간이 있을 때 대화가 더 편한지 살펴보세요.',
    '사람을 만나는 즐거움과 혼자 충전하는 시간이 모두 중요할 수 있어요.',
  ],
  [
    '예시를 직접 본 뒤 전체 흐름을 잡는 쪽에 가까워요.',
    '전체 구도를 먼저 그리고 세부를 맞춰 가는 쪽에 가까워요.',
    '큰 그림을 먼저 보면서 실행할 때는 구체적인 사례를 찾을 수도 있어요.',
  ],
  [
    '선택지를 비교할 때 같은 기준을 적용하는 쪽에 가까워요.',
    '결정이 각 사람에게 미칠 영향을 살피는 쪽에 가까워요.',
    '조건을 따질 때와 사람의 사정을 고려할 때가 다를 수 있어요.',
  ],
  [
    '미리 정한 순서가 있으면 한결 편할 수 있어요.',
    '여지를 두고 그때그때 조절하는 편이 맞을 수 있어요.',
    '큰 일정은 잡아 두고 세부 일정에는 여유를 둘 수 있어요.',
  ],
]

function delta(pair: string, score: number, previous: number) {
  const n = Math.round((score - previous) * 10)
  return n === 0 ? '변화 없음' : poles[pair[n > 0 ? 0 : 1]] + ' 쪽으로 ' + Math.abs(n) / 10 + '%p'
}
function Picker({ saved }: { saved?: SavedTest }) {
  const { tests, pickTest } = useContext(TestsContext)
  if (!tests.length) return null
  return (
    <label className="ms-selector">
      비교할 검사 기록
      <select value={saved?.id ?? 0} onChange={(e) => pickTest(Number(e.target.value))}>
        <option value={0}>사주만 보기</option>
        {tests.map((t) => (
          <option value={t.id} key={t.id}>
            {stamp(t)}
          </option>
        ))}
      </select>
    </label>
  )
}
function Breakdown({
  model,
  stage,
  report,
  saved,
  close,
}: {
  model: Estimate
  stage: Stage
  report: Report
  saved?: SavedTest
  close: () => void
}) {
  const dialog = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const node = dialog.current!
    node.showModal()
    const leave = () => node.close()
    window.addEventListener('hashchange', leave)
    return () => {
      window.removeEventListener('hashchange', leave)
      node.close()
    }
  }, [])
  const base = model.stages[0]
  const previous = model.stages[model.stages.indexOf(stage) - 1]
  const near = pairs.flatMap((pair, i) =>
    Math.abs(stage.scores[i] - 50) <= 5 ? [pair.split('').join('/')] : [],
  )
  const active = model.sources.filter((s) => stage.weights[s.label])
  const source = active.at(-1)!
  const period =
    stage.key === 'base'
      ? '출생 명식'
      : stage.key === 'decade'
        ? source.pillar + ' 대운'
        : report.period.solarYear + '년 ' + source.pillar + ' 세운'
  return (
    <dialog
      className="ms-popup"
      ref={dialog}
      onClose={close}
      aria-labelledby="ms-pop-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) dialog.current?.close()
      }}
    >
      <div>
        <div className="ms-pop-head">
          <h2 id="ms-pop-title">{stage.label} · 성향 분석표</h2>
          <button aria-label="분석표 닫기" onClick={() => dialog.current?.close()}>
            <X />
          </button>
        </div>
        <div className="ms-pop-body">
          <div className="ms-pop-title">
            <span>{period}</span>
            <b>{typeLabel(stage.type)}</b>
          </div>
          <div className="ms-weights">
            {Object.entries(stage.weights)
              .map(([k, v]) => k + ' ' + v + '%')
              .join(' + ')}
          </div>
          <p>
            {source.label}에서 가장 비중이 큰 십성은 <em>{source.dominant}</em>이에요. {source.note}에
            빗대어 볼 수 있어요.
          </p>
          <Movement base={base} stage={stage} />
          {near.length > 0 && (
            <p className="ms-caution">
              양쪽이 가까운 축은 {near.join(', ')}예요. 작은 점수 차이로 글자가 바뀔 수 있어요.
            </p>
          )}
          <Picker saved={saved} />
          {saved && <p>{contrast(stage, saved)}</p>}
          {pairs.map((pair, i) => {
            const score = stage.scores[i]
            const side = Math.abs(score - 50) <= 5 ? 2 : score > 50 ? 0 : 1
            return (
              <article className="ms-axis" key={pair}>
                <h3>
                  {domains[i]}
                  {side === 2 && <small>{score === 50 ? '동점' : '근소한 차이'}</small>}
                </h3>
                <Balance label="사주" pair={pair} score={score} />
                {saved && <Balance label="검사" pair={pair} score={saved.result.axes[i].score} />}
                {previous && (
                  <div className="ms-change">
                    <div>원국 대비 · {delta(pair, score, base.scores[i])}</div>
                    {previous !== base && (
                      <div>세운만 추가하면 · {delta(pair, score, previous.scores[i])}</div>
                    )}
                  </div>
                )}
                <p>{messages[i][side]}</p>
              </article>
            )
          })}
          <details className="ms-other">
            <summary>
              십성과 점수 계산 근거
              <ChevronDown />
            </summary>
            <p>
              월지에 가장 큰 비중을 두고 천간과 지장간의 십성을 함께 봤어요. 각 십성에 정한 점수를 비중대로
              평균한 다음 원국과 운의 비율을 적용했어요.
            </p>
            {active.map((s) => (
              <div className="ms-source" key={s.label}>
                <b>
                  {s.label} {s.pillar} · {s.dominant}
                </b>
                <p>{s.note}</p>
                <small>{s.scores.map((n, i) => pairs[i][0] + ' ' + pct(n)).join(' · ')}</small>
              </div>
            ))}
            <p>
              각 수치는 E·S·T·J 쪽 비율이에요. 반대쪽은 100%에서 이 값을 빼면 돼요. 검사 기록은 사주 점수
              계산에 쓰지 않아요.
            </p>
          </details>
          <p className="ms-caption">
            십성의 의미를 성향에 빗댄 my star의 자체 기준이에요. 심리학적으로 검증된 성격 예측은 아니에요.
          </p>
          <button className="ms-close" onClick={() => dialog.current?.close()}>
            닫기
          </button>
        </div>
      </div>
    </dialog>
  )
}

export function StarCompare({ report }: { report?: Report }) {
  const { tests, compareId, pending, requestCompare, alias } = useContext(TestsContext)
  const panel = useRef<HTMLDetailsElement>(null)
  useEffect(() => {
    if (!pending || !panel.current) return
    panel.current.open = true
    panel.current.scrollIntoView({ block: 'start' })
    if (report) requestCompare(false)
  }, [pending, report, requestCompare])
  const [selection, select] = useState<string>()
  const model = report?.personality
  const stage = model?.stages.find((s) => s.key === selection)
  const saved =
    compareId === undefined
      ? (tests.find((t) => t.name === alias) ?? tests[0])
      : tests.find((t) => t.id === compareId)
  return (
    <details ref={panel} id="star-compare" className="ms-compare">
      <summary>
        <Sparkles />
        <span>사주로 보는 MBTI</span>
        <small>{saved ? '내 검사와 비교' : '성향 추정'}</small>
        <ChevronDown />
      </summary>
      {report && model && model.stages.length ? (
        <>
          <p className="ms-caption">
            {report.period.solarYear}년 · {report.period.대운 ? '대운 ' + report.period.대운 + ' · ' : ''}
            세운 {report.period.세운} 기준
          </p>
          <div role="group" aria-label="시기별 성향 분석표" className="ms-stages">
            {model.stages.map((s) => (
              <button key={s.key} aria-haspopup="dialog" onClick={() => select(s.key)}>
                <span>{s.label}</span>
                <b className={s.type.includes('X') ? 'ms-both' : ''}>{typeLabel(s.type)}</b>
                <small>
                  분석표 <ArrowRight />
                </small>
              </button>
            ))}
          </div>
          {tests.length ? (
            <Picker saved={saved} />
          ) : (
            <div className="ms-pick">
              <a href="#mbti">
                100문항 검사 결과를 저장하고 비교하기 <ArrowRight />
              </a>
            </div>
          )}
          <p className="ms-caption">
            카드를 누르면 축별 점수와 풀이가 열려요. 45~55%는 양쪽이 가까운 축이고, 정확히 동점일 때는 두
            글자를 함께 표시해요.
          </p>
          {stage && (
            <Breakdown
              stage={stage}
              model={model}
              report={report}
              saved={saved}
              close={() => select(undefined)}
            />
          )}
        </>
      ) : (
        <p>
          {report
            ? '이 풀이에는 성향 비교가 없어요.'
            : '사주 풀이가 연결되면 이곳에서 성향을 비교할 수 있어요.'}
        </p>
      )}
    </details>
  )
}
