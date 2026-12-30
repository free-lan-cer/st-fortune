import { ChevronDown } from 'lucide-react'
import { pairs, pct, poles, domains, type Stage, type Estimate } from './personality'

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
        월지 30, 월간 24를 기본 비중으로 두고 다른 자리와 함께 봐요. 지장간은 본기부터 60·30·10% 또는
        70·30%로 시작해요. 원국에서 같은 글자가 천간에 드러나고 지장간에도 뿌리를 두면 1.25배로 반영해요.
        지지 안의 비율은 다시 합계 100%로 맞춰요.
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
                    {row.activated && row.stemWeight > 0 ? ' · 뿌리 있음' : ''}
                  </span>
                  <span>{row.stemWeight ? weight(row.stemWeight) : '기준'}</span>
                </div>
                {row.hidden.map((h) => (
                  <div key={h.stem}>
                    <span>
                      {row.pillar[1]} 속 {h.stem} {h.god} ({h.percent}%){h.activated ? ' · 투간' : ''}
                    </span>
                    <span>{weight(h.weight)}</span>
                  </div>
                ))}
              </div>
            ))}
            {s.axisEvidence && (
              <details className="ms-axis-evidence">
                <summary>
                  성격 축마다 달라지는 반영 비중
                  <ChevronDown />
                </summary>
                <p>
                  생활에서 자원을 관리하는 모습과 생각을 받아들이는 방식을 각각 살펴봐요. 내외향·정보
                  처리에는 인성, 결정·일정에는 재성과 관성을 더 반영했어요.
                </p>
                {s.axisEvidence.map((axis, i) => (
                  <div key={axis.pair}>
                    <h3>{domains[i]}</h3>
                    <table className="ms-stem-table">
                      <caption>
                        {s.label} · {axis.pair} 계산
                      </caption>
                      <thead>
                        <tr>
                          <th>십성</th>
                          <th>축 가중</th>
                          <th>이 축 비중</th>
                          <th>{axis.pair[0]} 기준값</th>
                        </tr>
                      </thead>
                      <tbody>
                        {axis.gods.map((g) => (
                          <tr key={g.god}>
                            <th scope="row">{g.god}</th>
                            <td>{g.relevance}배</td>
                            <td>{pct(g.percent)}</td>
                            <td>{g.coordinate}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                ))}
                <p className="ms-caption">
                  각 축의 기준값을 이 축 비중대로 평균한 값이에요. 축 가중과 기준값은 my star에서 설정한
                  해석 가설이에요.
                </p>
              </details>
            )}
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
