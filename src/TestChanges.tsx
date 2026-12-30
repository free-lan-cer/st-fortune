import { useState } from 'react'
import { ChevronDown } from 'lucide-react'
import { Balance } from './Balance'
import { domains, pairs, stamp, type Frame, type Assessment, type SavedTest } from './personality'

export function TestChanges({
  data,
  frame,
  records,
  entry,
}: {
  data: Assessment
  frame?: Frame
  records: SavedTest[]
  entry?: SavedTest
}) {
  const options = records.filter((t) => t.id !== entry?.id)
  const [id, setId] = useState<number>()
  const other =
    options.find((t) => t.id === id) ??
    options.find((t) => entry && t.name === entry.name && t.frame !== entry.frame) ??
    options[0]
  if (!other) return null
  return (
    <details className="ms-life ms-changes">
      <summary>
        다른 검사 기록과 비교
        <ChevronDown />
      </summary>
      <select
        aria-label="함께 볼 검사 기록"
        value={other.id}
        onChange={(e) => setId(Number(e.target.value))}
      >
        {options.map((t) => (
          <option key={t.id} value={t.id}>
            {stamp(t)}
          </option>
        ))}
      </select>
      <p className="ms-caption">
        {other.result.revision !== data.revision
          ? '두 검사는 문항과 채점 방식이 달라요. 수치의 차이는 참고로만 보세요.'
          : frame === 'past' || other.frame === 'past'
            ? '어릴 때의 응답에는 지금의 기억이 반영돼요. 두 기록에서 다르게 답한 상황을 살펴보세요.'
            : '어떤 상황에서 답이 달라졌는지 살펴보세요.'}
      </p>
      {data.axes.map((axis, i) => (
        <article className="ms-axis" key={axis.pair}>
          <h3>{domains[i]}</h3>
          <Balance pair={pairs[i]} score={axis.score} label="이 결과" />
          <Balance pair={pairs[i]} score={other.result.axes[i].score} label="비교" />
          {data.revision === other.result.revision && (
            <details>
              <summary>
                세부 항목 비교
                <ChevronDown />
              </summary>
              {axis.facets.map((f, j) => (
                <div className="ms-facet" key={f.name}>
                  <b>{f.name}</b>
                  <Balance pair={axis.pair} score={f.score} label="이 결과" />
                  <Balance pair={axis.pair} score={other.result.axes[i].facets[j].score} label="비교" />
                </div>
              ))}
            </details>
          )}
        </article>
      ))}
    </details>
  )
}
