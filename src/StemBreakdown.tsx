import { ChevronDown } from 'lucide-react'
import { pairs, pct, poles, type Stage, type Estimate } from './personality'

export function StemBreakdown({ sources, stage }: { sources: Estimate['sources']; stage: Stage }) {
  const main = stage.mainOnly
  if (!main || !sources.every((s) => s.total && s.rows)) return null
  const shifts = stage.scores.map((v, i) => Math.round((v - main[i]) * 10))
  const at = shifts.reduce((best, v, i) => (Math.abs(v) > Math.abs(shifts[best]) ? i : best), 0)
  const biggest = shifts[at]
  const pole = pairs[at][biggest > 0 ? 0 : 1]
  return (
    <details className="ms-stems">
      <summary>
        지장간까지 반영한 근거 보기
        <ChevronDown />
      </summary>
      <p>
        지지마다 가장 큰 기운인 본기만 썼을 때와, 그 안의 다른 기운까지 나눠 봤을 때를 비교했어요.{' '}
        {biggest ? (
          <>
            가장 큰 차이는{' '}
            <em>
              {poles[pole]}({pole}) 쪽으로 {Math.abs(biggest) / 10}%p
            </em>
            예요.
          </>
        ) : (
          '네 축의 점수가 같아요.'
        )}
      </p>
      <table className="ms-stem-table">
        <caption>지지 계산 방식에 따른 차이</caption>
        <thead>
          <tr>
            <th scope="col">기준</th>
            <th scope="col">본기만</th>
            <th scope="col">지장간 전체</th>
          </tr>
        </thead>
        <tbody>
          {pairs.map((pair, i) => (
            <tr key={pair}>
              <th scope="row">
                {poles[pair[0]]} {pair[0]}
              </th>
              <td>{pct(main[i])}</td>
              <td>{pct(stage.scores[i])}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className="ms-caption">마지막 열이 실제 풀이에 쓴 값이에요. 반대쪽 비율은 100%에서 빼면 돼요.</p>
      <h3>어떤 글자가 얼마나 들어갔을까?</h3>
      <p>
        월지에 가중치 30을 두고, 지장간이 셋이면 본기부터 60·30·10%, 둘이면 70·30%, 하나면 100%로 나눴어요.
        일간은 십성을 정하는 기준으로만 썼어요.
      </p>
      <p className="ms-caption">
        괄호는 한 지지 안의 배분율, 오른쪽은 선택한 단계 전체에서의 비중이에요. 반올림으로 합계가 조금
        달라질 수 있어요.
      </p>
      {sources.map((s) => {
        const weight = (n: number) => pct((n / s.total!) * stage.weights[s.label])
        return (
          <div key={s.label} className="ms-stem-group">
            <h3>
              {s.label} · {stage.weights[s.label]}%
            </h3>
            {s.rows?.map((row) => (
              <div key={row.name} className="ms-stem-row">
                <b>
                  {row.name} {row.pillar}
                </b>
                <div>
                  <span>
                    천간 {row.pillar[0]} {row.upper}
                  </span>
                  <span>{row.stemWeight ? weight(row.stemWeight) : '기준'}</span>
                </div>
                {row.hidden.map((h) => (
                  <div key={h.stem}>
                    <span>
                      {row.pillar[1]} 속 {h.stem} {h.god} ({h.percent}%)
                    </span>
                    <span>{weight(h.weight)}</span>
                  </div>
                ))}
              </div>
            ))}
            <small>{s.scores.map((v, i) => pairs[i][0] + ' ' + pct(v)).join(' · ')}</small>
          </div>
        )
      })}
      <p className="ms-caption">
        비중은 각 십성이 점수에 들어간 비율이에요. 저장된 검사 결과는 이 계산에 사용하지 않아요.
      </p>
    </details>
  )
}

export function StageRelations({ stage }: { stage: Stage }) {
  if (!stage.relations) return null
  const links = stage.relations
  return (
    <details className="ms-other ms-links-detail">
      <summary>
        합·충·형·파·해 {links.length}건 보기
        <ChevronDown />
      </summary>
      <p>이 단계에 포함된 글자끼리의 관계만 살펴봐요. 성향 점수에는 따로 더하거나 빼지 않았어요.</p>
      {!links.length && <p>표시할 관계가 없어요.</p>}
      {Object.keys(stage.weights)
        .reverse()
        .map((scope) => {
          const list = links.filter((r) => r.scope === scope)
          if (!list.length) return null
          return (
            <div key={scope} className="ms-stem-group">
              <h3>{scope === '원국' ? '원국 안의 관계' : scope + '에서 더해진 관계'}</h3>
              {list.map((link, i) => (
                <details key={i}>
                  <summary>
                    {link.label}
                    <ChevronDown />
                  </summary>
                  <p>{link.reading}</p>
                </details>
              ))}
            </div>
          )
        })}
    </details>
  )
}
