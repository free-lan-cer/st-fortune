import { useState } from 'react'
import { ChevronDown, Sparkles } from 'lucide-react'
import { annual, monthly, describe, korean, type Reading } from './calendar'
import type { Report, Selection } from './reading'

const twelve: Record<string, [string, string, string]> = {
  겁살: [
    '지킬 것과 바꿀 것',
    '내 뜻대로 되지 않는 조건과 자원 배분을 돌아보는 상징이에요.',
    '함께 쓰는 돈과 물건은 소유·책임 범위를 먼저 적어 둬요.',
  ],
  재살: [
    '규칙 안에서 풀기',
    '움직일 수 있는 범위와 제약을 점검하는 상징이에요.',
    '절차가 막히면 예외를 짐작하기보다 담당자에게 가능한 경로를 물어봐요.',
  ],
  천살: [
    '외부 조건에 적응하기',
    '날씨나 제도처럼 내가 통제하기 어려운 조건을 떠올려요.',
    '중요한 일정에는 여유 시간과 대체안을 남겨 둬요.',
  ],
  지살: [
    '새로운 환경 탐색',
    '낯선 장소·방식에 발을 들이는 모습으로 읽어요.',
    '큰 변화를 결정하기 전에 짧게 체험하고 맞는지 확인해요.',
  ],
  년살: [
    '관심과 표현',
    '도화라고도 부르며 타인에게 보이는 모습과 교류를 상징해요.',
    '내가 보여 주고 싶은 모습과 편안한 관계의 거리를 생각해 봐요.',
  ],
  월살: [
    '속도 조절과 점검',
    '빛이 선명하지 않을 때처럼 정보를 다시 살피는 비유예요.',
    '진도가 더딜 때는 능력을 탓하기 전에 빠진 정보와 지원을 찾아봐요.',
  ],
  망신살: [
    '드러나는 역할',
    '잘한 일과 미흡한 점이 함께 눈에 띄는 모습으로 읽어요.',
    '공유하기 전 사실·동의·공개 범위를 확인하면 오해를 줄일 수 있어요.',
  ],
  장성살: [
    '중심 역할과 책임',
    '한 일을 이끌고 자기 기준을 세우는 상징이에요.',
    '맡을 책임과 함께 결정 권한도 분명히 해 둬요.',
  ],
  반안살: [
    '기반과 숙련 활용',
    '익숙해진 자리에서 경험과 지원을 활용하는 모습이에요.',
    '잘 작동하는 방법을 기록해서 다음에도 재사용해 봐요.',
  ],
  역마살: [
    '이동과 활동 범위',
    '장소·업무·교류의 범위가 움직이는 상징이에요.',
    '변화가 필요하면 이동 비용과 회복 시간을 함께 계산해요.',
  ],
  육해살: [
    '얽힌 조건 조율',
    '역할과 기대가 여러 갈래로 얽힌 상황을 떠올려요.',
    '부탁을 받을 때 가능한 시간과 도울 범위를 먼저 알려 줘요.',
  ],
  화개살: [
    '몰입과 내적 정리',
    '예술·탐구·회고처럼 안으로 깊이 들어가는 상징이에요.',
    '혼자 쌓은 생각을 짧은 글이나 작은 결과물로 꺼내 봐요.',
  ],
}
const nobles: Record<string, [string, string]> = {
  천을귀인: [
    '도움을 주고받는 연결',
    '어려운 일을 함께 풀 수 있는 조언자·동료를 떠올리는 상징이에요. 필요한 도움을 구체적으로 요청해 보세요.',
  ],
  문창: [
    '배움과 설명',
    '배운 것을 정리하고 글이나 말로 전달하는 상징이에요. 관심 분야를 나만의 설명으로 정리해 보세요.',
  ],
  월덕: [
    '신뢰와 중재',
    '일상의 약속과 원만한 협력을 떠올려요. 갈등에서는 상대와 공유할 수 있는 기준부터 찾아봐요.',
  ],
  천덕: [
    '배려와 보호',
    '주변의 배려를 알아보고 관계를 돌보는 상징이에요. 도움받은 일을 기억하고 작은 방식으로 돌려주세요.',
  ],
  월덕합: [
    '협력의 접점',
    '서로 다른 입장에서 합의점을 찾는 모습으로 읽어요. 동의한 조건은 말로 확인하고 기록해 둬요.',
  ],
  천덕합: [
    '관계를 이어 주는 배려',
    '관계를 부드럽게 이어 가는 상징이에요. 호의를 받을 때 기대와 부담도 함께 확인해요.',
  ],
  금여: [
    '안정된 생활 기반',
    '쓸 수 있는 자원과 편안한 생활 환경을 돌보는 상징이에요. 지금 가진 지원과 도구를 먼저 점검해요.',
  ],
}

export function SpiritDetails({
  reading: r,
  report,
  selected,
  ages,
}: {
  reading: Reading
  report?: Report
  selected: Selection
  ages: number[]
}) {
  const [scope, setScope] = useState<'natal' | 'luck'>('natal')
  const positions = ['연주', '월주', '일주', '시주']
  const natal = r.chart.map((p, i) => ({ label: positions[i], ...describe(r.day, p) }))
  const year = report?.period.solarYear ?? selected.year
  const index = ages.findIndex((start) => selected.year >= start && selected.year < start + 10)
  const luck = [
    ...(index >= 0 ? [{ label: '대운', ...describe(r.day, r.luck[index].p) }] : []),
    { label: year + '년 세운', ...describe(r.day, report?.period.세운 ?? annual(year)) },
    ...(selected.month
      ? [
          {
            label: '선택 월운',
            ...describe(
              r.day,
              report?.period.월운 ?? monthly(selected.year + Number(selected.month === 1), selected.month),
            ),
          },
        ]
      : []),
  ]
  const rows = scope === 'natal' ? natal : luck
  const found = report?.spirits?.rows.filter((row) =>
    row.matches.some((m) => (m.scope === '원국') === (scope === 'natal')),
  )
  return (
    <section className="spirit-details">
      <h3>
        <Sparkles />
        12신살과 귀인
      </h3>
      <p>
        명식의 특징을 다른 관점에서 읽는 보조 해석이에요. 아래에서 해당 자리와 생활 속 의미를 살펴보세요.
      </p>
      <div className="spirit-scope" role="group" aria-label="신살 풀이 범위">
        <button aria-pressed={scope === 'natal'} onClick={() => setScope('natal')}>
          원국
        </button>
        <button aria-pressed={scope === 'luck'} onClick={() => setScope('luck')}>
          선택한 운
        </button>
      </div>
      <h3>
        12신살 · {scope === 'natal' ? '명식의 각 자리' : '대운·세운' + (selected.month ? '·월운' : '')}
      </h3>
      <p className="spirit-basis">
        일지 {r.day[1]}({korean(r.day[1])}) 기준 · 같은 기준으로 각 지지를 읽어요.
      </p>
      <div className="spirit-grid">
        {rows.map((row) => {
          const info = twelve[row.star]
          return (
            <article key={row.label}>
              <small>
                {row.label} {row.p}
              </small>
              <h4>
                {row.star}
                {row.star === '년살' ? ' · 도화' : ''}
              </h4>
              <b>{info[0]}</b>
              <p>{info[1]}</p>
              <details>
                <summary>
                  생활에서 활용하기
                  <ChevronDown />
                </summary>
                <p>{info[2]}</p>
              </details>
            </article>
          )
        })}
      </div>
      <h3>귀인 · 도움과 강점을 살피는 관점</h3>
      <p>
        귀인이 있다는 것은 해당 표의 글자가 있다는 뜻이에요. 실제 도움은 서로 존중하고 신뢰를 쌓는 관계에서
        찾아봐요.
      </p>
      {!report?.spirits ? (
        <p className="spirit-basis">
          귀인 계산을 불러오면 이곳에 표시돼요. 위 12신살은 바로 확인할 수 있어요.
        </p>
      ) : (
        <>
          {!found?.length && (
            <p className="spirit-empty">
              이 범위에서는 적용한 7개 귀인 표에 해당하는 글자가 없어요. 도움이나 재능의 유무를 판단하는
              기준은 아니에요.
            </p>
          )}
          <div className="spirit-grid">
            {found?.map((row) => {
              const info = nobles[row.name]
              const matches = row.matches.filter((m) => (m.scope === '원국') === (scope === 'natal'))
              return (
                <article key={row.name}>
                  <h4>
                    {row.label} · {info[0]}
                  </h4>
                  <p className="spirit-basis">{row.basis} 기준</p>
                  <div className="spirit-positions">
                    {matches.map((m) => (
                      <span key={m.position}>
                        {m.position} {m.pillar}
                      </span>
                    ))}
                  </div>
                  <p>{info[1]}</p>
                </article>
              )
            })}
          </div>
          <details className="spirit-reference">
            <summary>
              산출 기준과 확인한 귀인 전체
              <ChevronDown />
            </summary>
            <p>{report.spirits.rules}</p>
            {report.spirits.rows.map((row) => (
              <p key={row.name}>
                <b>{row.label}</b> · {row.basis} ·{' '}
                {row.matches
                  .filter((m) => (m.scope === '원국') === (scope === 'natal'))
                  .map((m) => m.position + ' ' + m.pillar)
                  .join(', ') || '해당 자리 없음'}
              </p>
            ))}
          </details>
        </>
      )}
      <details className="spirit-reference">
        <summary>
          12신살 이름과 뜻 한눈에
          <ChevronDown />
        </summary>
        <p>
          ‘살’이라는 이름으로 불리지만 특정 사건을 예고하는 표는 아니에요. 연지 기준으로 보는 관법과 결과가
          다를 수 있어요.
        </p>
        <dl>
          {Object.entries(twelve).map(([name, info]) => (
            <div key={name}>
              <dt>
                {name}
                {name === '년살' ? '(도화)' : ''}
              </dt>
              <dd>
                {info[0]} · {info[1]}
              </dd>
            </div>
          ))}
        </dl>
      </details>
      {r.chart.length === 3 && (
        <p className="spirit-basis">생시 미상으로 시주의 신살과 귀인은 포함하지 않았어요.</p>
      )}
    </section>
  )
}
