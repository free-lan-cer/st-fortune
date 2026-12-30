import { useRef } from 'react'
import { Check } from 'lucide-react'
import { choices, type Question } from './personality'

export function ResponseScale({
  item,
  value,
  busy,
  answer,
}: {
  item: Question
  value?: number
  busy: boolean
  answer: (n: number) => void
}) {
  // Mount a fresh control group for every question. Pointer state must not follow it.
  const committed = useRef(false)
  function pick(n: number) {
    if (busy || committed.current) return
    committed.current = true
    answer(n)
    queueMicrotask(() => {
      committed.current = false
    })
  }
  if (!item.a || !item.b)
    return (
      <div role="group" aria-labelledby="question-title" className="ms-choices">
        {choices.map((c, i) => (
          <button key={i} disabled={busy} onClick={() => pick(i - 3)} aria-pressed={value === i - 3}>
            <i
              className={i < 3 ? 'ms-disagree' : i > 3 ? 'ms-agree' : ''}
              style={{ width: 9 + Math.abs(i - 3) * 3, height: 9 + Math.abs(i - 3) * 3 }}
            />
            {c}
            {value === i - 3 && <Check />}
          </button>
        ))}
      </div>
    )
  return (
    <div className="ms-paired" role="group" aria-labelledby="question-title">
      {[item.a, item.b].map((option, i) => {
        const side = i === 0 ? 'A' : 'B'
        return (
          <div
            key={side}
            className={'ms-option ms-option-' + side}
            role="group"
            aria-labelledby={'option-' + side}
          >
            <p id={'option-' + side}>
              <b>{side}</b>
              {option}
            </p>
            <div>
              {['약간', '꽤', '매우'].map((label, index) => {
                const n = (index + 1) * (i === 0 ? -1 : 1)
                return (
                  <button
                    key={n}
                    aria-label={side + ' ' + label}
                    aria-pressed={value === n}
                    disabled={busy}
                    onClick={() => pick(n)}
                  >
                    {label}
                  </button>
                )
              })}
            </div>
          </div>
        )
      })}
      <button disabled={busy} className="ms-even" aria-pressed={value === 0} onClick={() => pick(0)}>
        두 쪽이 비슷해요
      </button>
    </div>
  )
}
