import { pct, poles } from './personality'
export function Balance({ score, pair, label }: { score: number; pair: string; label?: string }) {
  return (
    <div className="ms-balance">
      <div>
        <span className={score > 50 ? 'ms-left' : ''}>
          {pair[0]} {poles[pair[0]]} {pct(score)}
        </span>
        {label && <small>{label}</small>}
        <span className={score < 50 ? 'ms-right' : ''}>
          {pct(100 - score)} {poles[pair[1]]} {pair[1]}
        </span>
      </div>
      <div className="ms-line" aria-hidden="true">
        <i style={{ width: pct(score) }} />
      </div>
    </div>
  )
}
