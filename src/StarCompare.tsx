import { createContext, useContext, useState, useEffect, useRef } from 'react'
import { ArrowRight, ChevronDown, Sparkles } from 'lucide-react'
import { Balance } from './Balance'
import { contrast, domains, pairs, pct, poles, stamp, type SavedTest, type Stage } from './personality'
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
    return <p>원국은 출생 명식만으로 본 성향이에요. 다른 시기를 눌러 어느 쪽이 달라지는지 살펴보세요.</p>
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

export function StarCompare({ report }: { report?: Report }) {
  const { tests, compareId, pickTest, pending, requestCompare, alias } = useContext(TestsContext)
  const panel = useRef<HTMLDetailsElement>(null)
  useEffect(() => {
    if (!pending || !panel.current) return
    panel.current.open = true
    panel.current.scrollIntoView({ block: 'start' })
    if (report) requestCompare(false)
  }, [pending, report, requestCompare])
  const [selection, select] = useState('year')
  const model = report?.personality
  const stage = model?.stages.find((s) => s.key === selection) ?? model?.stages.at(-1)
  const saved =
    compareId === undefined
      ? (tests.find((t) => t.name === alias) ?? tests[0])
      : tests.find((s) => s.id === compareId)
  const base = model?.stages[0]
  return (
    <details ref={panel} id="star-compare" className="ms-compare">
      <summary>
        <Sparkles />
        <span>사주로 보는 MBTI</span>
        <small>{saved ? '내 검사와 비교' : '성향 추정'}</small>
        <ChevronDown />
      </summary>
      {report && stage && model && base ? (
        <>
          <p className="ms-caption">
            {report.period.solarYear}년 · {report.period.대운 ? '대운 ' + report.period.대운 + ' · ' : ''}
            세운 {report.period.세운} 기준이에요. 월운은 반영하지 않아요.
          </p>
          <div role="group" aria-label="사주 추정 범위" className="ms-stages">
            {model.stages.map((s) => (
              <button key={s.key} aria-pressed={s === stage} onClick={() => select(s.key)}>
                <span>{s.label}</span>
                <b>{s.type}</b>
              </button>
            ))}
          </div>
          <div className="ms-weights">
            {Object.entries(stage.weights)
              .map(([k, v]) => k + ' ' + v + '%')
              .join(' + ')}
          </div>
          <Movement stage={stage} base={base} />
          <div className="ms-pick">
            {tests.length ? (
              <>
                <label htmlFor="ms-selection">비교할 검사 기록</label>
                <select
                  id="ms-selection"
                  value={saved?.id ?? 0}
                  onChange={(e) => pickTest(Number(e.target.value))}
                >
                  <option value={0}>사주만 보기</option>
                  {tests.map((t) => (
                    <option value={t.id} key={t.id}>
                      {stamp(t)}
                    </option>
                  ))}
                </select>
                {saved && <p>{contrast(stage, saved)}</p>}
              </>
            ) : (
              <a href="#mbti">
                96문항 검사 결과를 저장하고 비교하기
                <ArrowRight />
              </a>
            )}
          </div>
          <div className="ms-charts">
            {pairs.map((pair, i) => (
              <article className="ms-axis" key={pair}>
                <h3>{domains[i]}</h3>
                <Balance label="사주" score={stage.scores[i]} pair={pair} />
                {saved && <Balance label="검사" score={saved.result.axes[i].score} pair={pair} />}
              </article>
            ))}
          </div>
          <p className="ms-caption">
            사주 점수는 십성을 성격에 빗대어 만든 참고용 수치예요. 심리학적으로 검증된 예측은 아니에요.
            사주에서는 48~52%를 X로, 검사에서는 정확히 동점일 때 X로 표시해요.
          </p>
          <details className="ms-other">
            <summary>
              왜 이렇게 나왔을까?
              <ChevronDown />
            </summary>
            <p>
              월지의 비중을 크게 두고, 겉으로 보이는 천간과 지지 안에 숨은 지장간을 함께 봤어요. 아래는 각
              시기에서 비중이 가장 큰 십성과 그 의미예요.
            </p>
            {model.sources
              .filter((s) => stage.weights[s.label])
              .map((s) => (
                <div className="ms-source" key={s.label}>
                  <b>
                    {s.label} {s.pillar} · {s.dominant}
                  </b>
                  <p>{s.note}</p>
                  <small>{s.scores.map((v, i) => pairs[i][0] + ' ' + pct(v)).join(' · ')}</small>
                </div>
              ))}
            <p>
              십성마다 네 축의 점수를 정하고 각 십성의 비중대로 평균을 냈어요. 그다음 위에 표시한 원국·운
              비율로 합쳤어요. 수치는 my star에서 정한 가정이에요. 내 검사 응답은 이 계산에 쓰지 않아요.
            </p>
          </details>
        </>
      ) : (
        <p>
          {report
            ? '이 버전의 사주 풀이에는 성향 비교가 없어요.'
            : '사주 풀이가 연결되면 이곳에서 성향을 비교할 수 있어요.'}
        </p>
      )}
    </details>
  )
}
