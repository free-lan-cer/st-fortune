import { elements } from './calendar'
import { analyze, period } from './analysis'
import './insights.css'

export function Insights({ a }: { a: ReturnType<typeof analyze> }) {
  return (
    <section className="panel surface insights">
      <small>월령 · 통근 · 투간</small>
      <h2>
        일간의 힘 <em>{a.base.level}</em>
      </h2>
      {a.pillars.length === 3 && (
        <p>생시를 제외한 여섯 글자로 본 추정이에요. 시주에 따라 강약과 용신 후보가 달라질 수 있어요.</p>
      )}
      <div className="forces">
        <span>
          돕는 힘 <b>{a.base.support}%</b>
        </span>
        <span>
          쓰고 제어하는 힘 <b>{100 - a.base.support}%</b>
        </span>
      </div>
      <div className="strength">
        <div style={{ width: a.base.support + '%' }} />
      </div>
      <div className="bars">
        {a.bars.map((v) => (
          <div key={v.name} className={'e' + v.idx}>
            <span>
              {elements[v.idx]} · {v.name}
            </span>
            <div>
              <i style={{ width: v.value + '%' }} />
            </div>
            <b>{v.value.toFixed(1)}%</b>
          </div>
        ))}
      </div>
      <small>일간을 제외한 가중 비중이에요. 유파에 따라 판단이 달라질 수 있어요.</small>
      <h3>월주가 미치는 영향</h3>
      <p>{a.monthText}</p>
      <p>
        태어난 계절을 나타내는 월지에 가장 큰 비중을 뒀어요. 월지 가중치를 12에서 30으로 높이면 비겁·인성
        비중이 {a.alt.support}%({a.alt.level})에서 {a.base.support}%({a.base.level})로 계산돼요.
      </p>
      <h3>지장간과 뿌리</h3>
      {a.pillars
        .slice()
        .reverse()
        .map((v) => (
          <div className="hiddenStems" key={v.name}>
            <b>
              {v.name}지 {v.p[1]}
            </b>
            <div>
              {v.parts.map((part) => (
                <span key={part.c}>
                  {part.c} {part.god} {Math.round(part.ratio * 100)}% {part.root && <em>통근</em>}{' '}
                  {part.visible && <em>투간</em>}
                </span>
              ))}
            </div>
          </div>
        ))}
      <p>
        {a.rootText}
        <br />
        {a.helpText}
      </p>
      <details>
        <summary>강약 계산 기준 보기</summary>
        <p>
          년간 10 · 년지 12 · 월간 12 · 월지 30 · 일지 14 · 시간 10 · 시지 12. 생시 미상은 나머지
          가중치로 다시 비율을 구해요. 지지별 지장간은 표의 순서로 100, 70·30 또는 60·30·10%를
          배분합니다. 통근은 일간과 같은 오행, 투간은 일간 외 천간과 같은 글자를 표시해요.
        </p>
        <p>
          비겁과 인성의 합을 반올림해 35% 미만은 신약, 35~44%는 신약 쪽, 45~55%는 중화권, 56~65%는 신강
          쪽, 66% 이상은 신강으로 읽어요. 월령의 사령 일수, 합화나 종격은 따로 점수화하지 않아요.
          my star에서 비교를 위해 정한 기준입니다.
        </p>
      </details>
      <h3>억부용신 후보 · {a.candidate}</h3>
      <p>{a.balance}</p>
      <h3>조후 · 한난조습</h3>
      <em>{a.climate}</em>
      <p>{a.climateText}</p>
      <small>
        월지의 계절에 화·수의 상대 비중과 습토·조토를 더한 추정이에요. 조후는 온도와 습도, 억부는 일간의
        힘을 기준으로 봐요.
      </small>
      <h3>격국에서 보는 균형</h3>
      <p>{a.geok}</p>
    </section>
  )
}
export function PeriodCard({ v, label }: { v: ReturnType<typeof period>; label: string }) {
  return (
    <article className="period">
      <small>{label}</small>
      <h3>{v.title}</h3>
      <p>{v.text}</p>
      <small>{v.detail}</small>
      {v.hits.length > 0 && (
        <div className="chips">
          {v.hits.map((h) => (
            <span key={h}>{h}</span>
          ))}
        </div>
      )}
      <p>{v.focus}</p>
    </article>
  )
}
