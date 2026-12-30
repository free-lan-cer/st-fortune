import { ChevronDown } from 'lucide-react'
import type { Reading } from './calendar'
import { periodLabel, type Selection, type Report } from './reading'
import { quickPeriods, periodPreview, strategy, yearTransition } from './strategy'
import './outlook.css'

type Props = {
  reading: Reading
  ages: number[]
  selected: Selection
  select: (date: Selection) => void
  report?: Report
}
export function Outlook({ reading, ages, selected, select, report }: Props) {
  const options = quickPeriods()
  const year = options.find(({ label }) => label === '올해')?.selection.year
  const annualPlan = year && year < 2162 ? yearTransition(reading, ages, year) : undefined
  const plan = strategy(reading, ages, selected, report)
  const isCurrent = options.some(
    ({ selection: s }) => s.year === selected.year && s.month === selected.month,
  )
  return (
    <section className="outlook" aria-label="운세 한눈에">
      <div className="outlook-picks" role="group" aria-label="운세 시기">
        {options.map(({ label, selection: s }) => (
          <button
            key={label}
            type="button"
            onClick={() => select(s)}
            aria-pressed={s.year === selected.year && s.month === selected.month}
          >
            <b>{label}</b>
            <span>{periodPreview(reading.day, s)}</span>
          </button>
        ))}
      </div>
      <article className="gameplan" aria-live="polite">
        <small>{periodLabel(selected)}</small>
        <h3>{plan.headline}</h3>
        <dl className="plain-points">
          <dt>유리한 점</dt>
          <dd>{plan.advantage}</dd>
          <dt>주의할 점</dt>
          <dd>{plan.risk}</dd>
          <dt>먼저 할 일</dt>
          <dd>{plan.action}</dd>
        </dl>
        <details className="pairing why" key={periodLabel(selected)}>
          <summary>
            진행할지 멈출지 판단하는 법 <ChevronDown />
          </summary>
          <p>{plan.check}</p>
          {plan.check !== plan.followUp && <p>{plan.followUp}</p>}
          {plan.pace && <p>{plan.pace}</p>}
          {plan.context && <p>{plan.context}</p>}
          {plan.condition && <p>{plan.condition}</p>}
          <div className="guide-evidence">
            {plan.evidence.map((item) => (
              <span key={item}>{item}</span>
            ))}
          </div>
        </details>
      </article>
      {annualPlan && year !== undefined && isCurrent && (
        <details className="year-bridge pairing why">
          <summary>
            <span>
              내년 준비{' '}
              <small>
                {year} {annualPlan.from} → {year + 1} {annualPlan.to}
              </small>
            </span>
            <ChevronDown />
          </summary>
          <p>{annualPlan.action}</p>
          {annualPlan.turning && <p>{annualPlan.turning}</p>}
        </details>
      )}
    </section>
  )
}
