import { Guide, useReading } from './Guide'
import { currentWindow, monthsFor, type Selection } from './reading'
import { analyze, forecast } from './analysis'
import { Insights, PeriodCard } from './Insights'
import { useState, useEffect, useRef } from 'react'
import { createRoot } from 'react-dom/client'
import {
  MoonStar,
  History,
  Orbit,
  Layers,
  ArrowRight,
  CalendarDays,
  Clock3,
  MapPin,
  UserRound,
  ChevronDown,
  Copy,
  Check,
  Trash2,
  X,
  ArrowLeft,
  RotateCcw,
  Shuffle,
  Sparkles,
  Settings2,
  Bookmark,
  Compass,
} from 'lucide-react'
import '@fontsource/nanum-myeongjo/700.css'
import '@fontsource-variable/noto-sans-kr'
import './style.css'
import {
  initial,
  cities,
  calculate,
  korean,
  element,
  elements,
  monthly,
  annual,
  describe,
  pad,
  type Birth,
  type Reading,
} from './calendar'
import { shuffle, spreads, nameOf, ratios, promptFor, type Spread, type Draw } from './tarot'

type Entry = { id: number; birth: Birth; name?: string } | { id: number; draw: Draw }
const storageKey = 'wolha-history-v1'
function getHistory(): Entry[] {
  try {
    return JSON.parse(localStorage.getItem(storageKey) || '[]')
  } catch {
    return []
  }
}
const top = () => window.scrollTo(0, 0)
function App() {
  const [page, setPage] = useState(location.hash === '#tarot' ? 'tarot' : 'saju')
  const [birth, setBirth] = useState(initial)
  const [showSaved, toggleSaved] = useState(false)
  const [reading, setReading] = useState<Reading>()
  const [draw, setDraw] = useState<Draw>()
  const [records, setRecords] = useState(getHistory)
  const [message, notify] = useState('')
  const dialog = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    function route() {
      setPage(location.hash === '#tarot' ? 'tarot' : 'saju')
      top()
    }
    window.addEventListener('hashchange', route)
    return () => window.removeEventListener('hashchange', route)
  }, [])
  useEffect(() => {
    if (message) {
      const id = setTimeout(() => notify(''), 2300)
      return () => clearTimeout(id)
    }
  }, [message])
  function persist(entries: Entry[]) {
    try {
      localStorage.setItem(storageKey, JSON.stringify(entries))
      setRecords(entries)
      return true
    } catch {
      notify('브라우저 저장 공간을 확인해 주세요.')
      return false
    }
  }
  function save() {
    const name = birth.name?.trim().slice(0, 30) || '나의 명식'
    const entry =
      page === 'saju' ? { id: Date.now(), birth: { ...birth }, name } : { id: Date.now(), draw: draw! }
    const rest =
      page === 'saju'
        ? records.filter(
            (e) =>
              !('birth' in e) ||
              Object.keys(initial).some((k) => e.birth[k as keyof Birth] !== birth[k as keyof Birth]),
          )
        : records
    if (persist([entry, ...rest].slice(0, 50))) notify('이 브라우저에 저장했어요.')
  }
  function open(e: Entry) {
    if ('birth' in e) {
      toggleSaved(false)
      setBirth({ ...e.birth, name: e.name || e.birth.name || '' })
      setReading(calculate(e.birth))
      location.hash = 'saju'
    } else {
      setDraw(e.draw)
      location.hash = 'tarot'
    }
    dialog.current?.close()
    top()
  }
  return (
    <>
      <header>
        <div className="bar">
          <a className="brand" href="#saju" onClick={() => setReading(undefined)}>
            <MoonStar size={33} strokeWidth={1.4} />
            월하
          </a>
          <nav>
            {[
              ['saju', '사주 만세력'],
              ['tarot', '타로'],
            ].map(([id, label], i) => (
              <a key={id} href={'#' + id} aria-current={page === id ? 'page' : undefined}>
                {i ? <Layers /> : <Orbit />}
                {label}
              </a>
            ))}
          </nav>
          <button className="records" onClick={() => dialog.current?.showModal()}>
            <History />내 기록
          </button>
        </div>
      </header>
      <main>
        <div hidden={page !== 'saju'}>
          {reading && (
            <div className="quick-saved">
              <button aria-expanded={showSaved} onClick={() => toggleSaved(!showSaved)}>
                <Bookmark />
                저장한 명식 <ChevronDown />
              </button>
              <button
                onClick={() => {
                  setBirth(initial)
                  setReading(undefined)
                  toggleSaved(false)
                  top()
                }}
              >
                새 명식 입력
              </button>
            </div>
          )}
          {(!reading || showSaved) && (
            <section className="saved-charts surface" aria-label="저장한 명식">
              <div className="line">
                <h2>
                  <Bookmark />
                  저장한 명식
                </h2>
                {!reading && (
                  <button
                    onClick={() => {
                      setBirth(initial)
                      setReading(undefined)
                    }}
                  >
                    새 명식 입력
                  </button>
                )}
              </div>
              <small>이 브라우저에 저장돼요. 다른 기기나 주소에서는 따로 저장해 주세요.</small>
              {records.some((e) => 'birth' in e) ? (
                <div className="saved-chart-list">
                  {records.map(
                    (e) =>
                      'birth' in e && (
                        <div className="saved-chart" key={e.id}>
                          <button onClick={() => open(e)}>
                            <b>{e.name || '저장한 명식'}</b>
                            <small>
                              {e.birth.calendar} {e.birth.year}.{e.birth.month}.{e.birth.day} ·{' '}
                              {e.birth.unknown
                                ? '생시 미상'
                                : e.birth.hour + ':' + (e.birth.minute || '00')}{' '}
                              · {e.birth.sex}
                            </small>
                          </button>
                          <button
                            aria-label={(e.name || '명식') + ' 삭제'}
                            onClick={() => {
                              if (confirm('저장한 명식을 삭제할까요?'))
                                persist(records.filter((item) => item.id !== e.id))
                            }}
                          >
                            <Trash2 />
                          </button>
                        </div>
                      ),
                  )}
                </div>
              ) : (
                <p>명식을 조회한 뒤 ‘명식 저장’을 누르면 여기에서 바로 열 수 있어요.</p>
              )}
            </section>
          )}
          {reading ? (
            <Results
              key={JSON.stringify(birth)}
              b={birth}
              r={reading}
              save={save}
              edit={() => {
                setReading(undefined)
                top()
              }}
            />
          ) : (
            <Form
              b={birth}
              set={setBirth}
              show={(r) => {
                setReading(r)
                top()
              }}
            />
          )}
        </div>
        <div hidden={page !== 'tarot'}>
          {draw ? (
            <Cards
              key={JSON.stringify(draw)}
              draw={draw}
              save={save}
              reset={() => {
                setDraw(undefined)
                top()
              }}
            />
          ) : (
            <Tarot
              onDraw={(d) => {
                setDraw(d)
                top()
              }}
            />
          )}
        </div>
      </main>
      <footer>
        월하 <span>✦</span> 사주와 타로는 자기 이해를 위한 참고 자료예요.
      </footer>
      <dialog
        ref={dialog}
        onClick={(e) => {
          if (e.target === e.currentTarget) dialog.current?.close()
        }}
      >
        <div className="panel">
          <div className="line">
            <h2>내 기록</h2>
            <button aria-label="닫기" onClick={() => dialog.current?.close()}>
              <X />
            </button>
          </div>
          <p>직접 저장한 최근 50건을 이 브라우저에 보관해요.</p>
          {!records.length && <p className="empty">아직 저장한 기록이 없어요.</p>}
          {records.map((e) => (
            <div className="line entry" key={e.id}>
              <button onClick={() => open(e)}>
                {'birth' in e
                  ? `${e.name || '사주'} · ${e.birth.calendar} ${e.birth.year}.${e.birth.month}.${e.birth.day} · ${e.birth.city}`
                  : `타로 · ${e.draw.spread} · ${e.draw.question || '질문 없음'}`}
                <small>{new Date(e.id).toLocaleString('ko-KR')}</small>
              </button>
              <button
                aria-label="기록 삭제"
                onClick={() => {
                  if (confirm('이 기록을 삭제할까요?')) persist(records.filter((item) => item !== e))
                }}
              >
                <Trash2 />
              </button>
            </div>
          ))}
        </div>
      </dialog>
      {message && (
        <div role="status" className="toast">
          {message}
        </div>
      )}
    </>
  )
}

function Form({ b, set, show }: { b: Birth; set: (b: Birth) => void; show: (r: Reading) => void }) {
  const [error, fail] = useState('')
  function change(p: Partial<Birth>) {
    set({ ...b, ...p })
    fail('')
  }
  function number(
    field: 'year' | 'month' | 'day' | 'hour' | 'minute',
    label: string,
    placeholder: string,
    next?: string,
  ) {
    const length = field === 'year' ? 4 : 2
    return (
      <label className="digit">
        <input
          id={field}
          aria-label={field === 'year' ? '출생 연도' : label}
          autoComplete="off"
          inputMode="numeric"
          placeholder={placeholder}
          maxLength={length}
          value={b[field]}
          onChange={(e) => {
            const value = e.target.value.replace(/\D/g, '')
            change({ [field]: value })
            if (value.length === length && next && b[field].length < length)
              document.getElementById(next)?.focus()
          }}
          onBlur={(e) => {
            if (e.target.value.length === 1 && length === 2) change({ [field]: pad(+e.target.value) })
          }}
        />
        {label}
      </label>
    )
  }
  return (
    <section className="home surface">
      <div className="art">
        <div className="caption">
          <div className="ornament">✦</div>
          <h1>사주 만세력</h1>
          <p>
            태어난 순간의 네 기둥으로
            <br />
            나의 기질과 운의 흐름을 살펴보세요.
          </p>
        </div>
      </div>
      <form
        onSubmit={(e) => {
          e.preventDefault()
          try {
            show(calculate(b))
          } catch (err) {
            fail((err as Error).message)
          }
        }}
      >
        <h2>
          <Sparkles />
          출생 정보
        </h2>
        <div className="group">
          <label htmlFor="birth-name">
            <UserRound />
            이름 · 별칭
          </label>
          <input
            id="birth-name"
            className="birth-name"
            autoComplete="off"
            maxLength={30}
            placeholder="실명 대신 별칭을 써도 좋아요"
            value={b.name || ''}
            onChange={(e) => change({ name: e.target.value })}
          />
        </div>
        <div className="group">
          <div className="line">
            <strong>
              <CalendarDays />
              생년월일
            </strong>
            <div className="seg small">
              {(['양력', '음력', '윤달'] as const).map((c) => (
                <button
                  key={c}
                  type="button"
                  aria-pressed={b.calendar === c}
                  onClick={() => change({ calendar: c })}
                >
                  {c}
                </button>
              ))}
            </div>
          </div>
          <div className="row date">
            {number('year', '년', 'YYYY', 'month')}
            {number('month', '월', 'MM', 'day')}
            {number('day', '일', 'DD')}
          </div>
        </div>
        <div className="group">
          <div className="line">
            <strong>
              <Clock3 />
              태어난 시간
            </strong>
            <label>
              <input
                type="checkbox"
                checked={b.unknown}
                onChange={(e) => change({ unknown: e.target.checked })}
              />
              시간 모름
            </label>
          </div>
          <fieldset className="row" disabled={b.unknown}>
            {number('hour', '시', '00 ~ 23', 'minute')}
            {number('minute', '분', '00')}
          </fieldset>
        </div>
        <div className="group">
          <strong>
            <UserRound />
            성별
          </strong>
          <div className="row sex">
            {(['남성', '여성'] as const).map((sex) => (
              <button key={sex} type="button" aria-pressed={b.sex === sex} onClick={() => change({ sex })}>
                {b.sex === sex && <Check />}
                {sex}
              </button>
            ))}
          </div>
        </div>
        <div className="group">
          <div className="line">
            <strong>
              <MapPin />
              출생 지역
            </strong>
            <label title="출생지 경도를 기준으로 지역 평균태양시를 계산해요.">
              <input
                className="toggle"
                type="checkbox"
                checked={b.adjust}
                onChange={(e) => change({ adjust: e.target.checked })}
              />
              지역 시차 보정
            </label>
          </div>
          <div className="select">
            <select
              aria-label="출생 지역"
              value={b.city}
              onChange={(e) => change({ city: e.target.value })}
            >
              {Object.keys(cities).map((c) => (
                <option key={c}>{c}</option>
              ))}
              <option value="직접 입력">기타 지역 · 경도 직접 입력</option>
            </select>
            <ChevronDown />
          </div>
          {b.city === '직접 입력' && b.adjust && (
            <input
              aria-label="동경"
              placeholder="동경 124~132°"
              inputMode="decimal"
              value={b.longitude}
              onChange={(e) => change({ longitude: e.target.value })}
            />
          )}
        </div>
        <details className="options">
          <summary>
            <Settings2 />
            계산 기준 설정 <ChevronDown />
          </summary>
          <label>
            <input
              type="checkbox"
              checked={b.lateZi}
              onChange={(e) => change({ lateZi: e.target.checked })}
            />
            23시부터 다음 날 일주 적용 (기본 0시)
          </label>
          <p>
            한국 출생, 양력 1900~2050년 기준입니다. 입춘과 절입은 실제 시각으로 비교해요. 보정 시 경도와
            당시 한국 표준시를 반영하며 균시차는 제외해요. 분을 비우면 00분으로 계산해요.
          </p>
        </details>
        <small className="transmission">
          생활 풀이에는 명식과 선택한 운만 월하 API로 보내요. 입력한 생년월일시와 출생 지역은 서버로 보내지
          않아요.
        </small>
        {error && <p role="alert">{error}</p>}
        <button className="primary">
          만세력 보기
          <ArrowRight />
        </button>
      </form>
    </section>
  )
}

function Prompt({ value }: { value: string }) {
  const [status, set] = useState('')
  useEffect(() => set(''), [value])
  const field = useRef<HTMLTextAreaElement>(null)
  async function copy() {
    try {
      await navigator.clipboard.writeText(value)
      set('복사했어요')
    } catch {
      field.current?.focus()
      field.current?.select()
      set(document.execCommand('copy') ? '복사했어요' : '선택된 내용을 직접 복사해 주세요.')
    }
  }
  return (
    <section className="panel surface">
      <h2>
        <Sparkles />
        AI 해석 프롬프트
      </h2>
      <textarea aria-label="AI 해석 프롬프트" ref={field} readOnly value={value} rows={7} />
      <button className="primary" onClick={copy}>
        <Copy />
        프롬프트 복사
      </button>
      <div role="status">{status}</div>
    </section>
  )
}
function Toolbar({
  back,
  label,
  save,
  saveLabel = '기록 저장',
}: {
  back: () => void
  label: string
  save: () => void
  saveLabel?: string
}) {
  return (
    <div className="line toolbar">
      <button onClick={back}>
        <ArrowLeft />
        {label}
      </button>
      <button onClick={save}>
        <Bookmark />
        {saveLabel}
      </button>
    </div>
  )
}
function Glyph({ c }: { c: string }) {
  return (
    <b className={'glyph e' + element(c)}>
      {c}
      <small>{korean(c)}</small>
    </b>
  )
}
function Results({ b, r, edit, save }: { b: Birth; r: Reading; edit: () => void; save: () => void }) {
  const [selected, select] = useState<Selection>(() => currentWindow())
  const { year, month } = selected
  const choose = (y: number) => select({ year: y, month: null })
  const [elapsed, setElapsed] = useState(false)
  const [sheet, setSheet] = useState(0)
  const ages = r.luck.map((l) => (elapsed ? l.elapsedYear : l.year))
  const remote = useReading(r, ages, selected)
  const names = ['시주', '일주', '월주', '년주']
  const columns = b.unknown ? [null, ...r.columns] : r.columns
  const analysis = analyze(r)
  const flow = forecast(r, ages, year)
  const decadeStart = ages.find((start) => year >= start && year < start + 10)
  const annualInfo = describe(r.day, annual(year))
  const startText = `${r.pivot} ${r.pivotTime} 기준 · 만 ${Math.floor(r.ageMonths / 12)}년 ${r.ageMonths % 12}개월 후 (${r.start}경)`
  return (
    <div className="stack">
      <Toolbar back={edit} label="정보 수정" save={save} saveLabel="명식 저장" />
      {b.name?.trim() && <h1 className="reading-name">{b.name.trim()}님의 명식</h1>}
      <Guide selected={selected} select={select} elapsed={elapsed} remote={remote} boundary={r.boundary} />
      <section className="surface panel technical">
        <h2>만세력 상세</h2>
        <div className="analysis-tabs" role="group" aria-label="만세력 상세 항목">
          {['명식표', '강약·용신', '대운·세운'].map((label, i) => (
            <button key={label} aria-pressed={sheet === i} onClick={() => setSheet(i)}>
              {label}
            </button>
          ))}
        </div>
        {sheet === 0 && (
          <div>
            <h1>
              {korean(r.day)}일주 <em>{r.day}</em>
            </h1>
            <p>
              양력 {r.solar} · 음력 {r.lunar} · {b.sex} ·{' '}
              {b.city === '직접 입력' ? (b.adjust ? b.longitude + '°E' : '한국') : b.city}
            </p>
            <p>
              {b.unknown
                ? '생시 미상 · 정오로 계산한 대운 추정치'
                : `출생 ${pad(+b.hour)}:${pad(+b.minute)} · ${b.adjust ? '지역시' : '표준시'} ${r.clock} (${r.delta}분)`}{' '}
              · 일주 변경 {b.lateZi ? '23' : '00'}시
            </p>
            {r.ambiguous && <p role="alert">시계 변경으로 중복되는 시각 중 첫 번째를 적용했어요.</p>}
            {r.boundary && (
              <p role="alert">
                절입일이에요. 정오 기준으로 표시한 년주·월주와 대운이 생시에 따라 달라질 수 있어요.
              </p>
            )}
            <table>
              <thead>
                <tr>
                  <th>원국</th>
                  {names.map((n) => (
                    <th key={n}>{n}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {['십성', '천간', '지지', '십성', '지장간', '12운성', '12신살'].map((name, j) => (
                  <tr key={j}>
                    <th>{name}</th>
                    {columns.map((c, i) => (
                      <td key={i}>
                        {c
                          ? [
                              i === 1 ? '일간' : c.upper,
                              <Glyph c={c.p[0]} />,
                              <Glyph c={c.p[1]} />,
                              c.lower,
                              c.hidden,
                              c.stage,
                              c.star,
                            ][j]
                          : '—'}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
            <small>12신살은 일지, 12운성은 일간 기준 · 지장간은 본기부터 표시</small>
            <h3>오행 분포</h3>
            <div className="row">
              {r.counts.map((count, i) => (
                <span key={i} className={'count e' + i}>
                  {elements[i]} {count}
                </span>
              ))}
            </div>
            <p>천간과 지지의 대표 오행을 한 글자씩 세었어요.</p>
            <h3>격국 후보 · {r.pattern.name}</h3>
            <p>
              {r.pattern.reason} {b.unknown && '시주에 따라 달라질 수 있어요.'}
            </p>
            <h3>합과 충 · 형파해</h3>
            <div className="chips">
              {r.relations.map((item) => (
                <span key={item}>{item}</span>
              ))}
              {!r.relations.length && '해당 관계 없음'}
            </div>
            <small>글자 조합만 표시하며 삼형은 두 글자도 포함해요.</small>
          </div>
        )}
        {sheet === 1 && <Insights a={analysis} />}
        {sheet === 2 && (
          <div>
            <h2>
              <Compass />
              대운 · {r.forward ? '순행' : '역행'}
            </h2>
            <p>{startText}</p>
            <div className="seg">
              {['세는나이', '경과 시간'].map((s, i) => (
                <button key={s} aria-pressed={elapsed === !!i} onClick={() => setElapsed(!!i)}>
                  {s}
                </button>
              ))}
            </div>
            <p>
              {elapsed
                ? '절입까지 3일을 1년으로 환산하고 월 단위로 반올림한 시작 연도예요.'
                : '대운수를 정수로 반올림해 세는나이로 표시해요. 최소 1세부터 시작해요.'}
            </p>
            <div className="cycles">
              {r.luck.map((l, i) => (
                <button
                  key={l.p}
                  aria-pressed={year >= ages[i] && year < ages[i] + 10}
                  onClick={() => choose(ages[i])}
                >
                  {elapsed ? ages[i] + '년' : l.age + '세'}
                  <Glyph c={l.p[0]} />
                  <Glyph c={l.p[1]} />
                  <small>
                    {l.upper}·{l.lower}
                  </small>
                  {!elapsed && <small>{l.year}년</small>}
                </button>
              ))}
            </div>
            {flow.decade ? (
              <PeriodCard label={flow.range} v={flow.decade} />
            ) : (
              <p>선택 연도가 위 대운 범위 밖이에요. 대운을 눌러 해당 시기의 해석을 확인하세요.</p>
            )}
            <button
              className="outline see-guide"
              onClick={() => document.getElementById('guide')?.scrollIntoView()}
            >
              선택한 시기의 생활 풀이 보기
            </button>
            <div className="line year">
              <h3>세운 · 월운</h3>
              <select aria-label="세운 연도" value={year} onChange={(e) => choose(+e.target.value)}>
                {Array.from({ length: 263 }, (_, i) => (
                  <option key={i} value={1900 + i}>
                    {1900 + i}년
                  </option>
                ))}
              </select>
            </div>
            {decadeStart && (
              <div className="years">
                {Array.from({ length: 10 }, (_, i) => decadeStart + i).map((y) => (
                  <button key={y} aria-pressed={year === y} onClick={() => choose(y)}>
                    {y}
                    <b>{annual(y)}</b>
                  </button>
                ))}
              </div>
            )}
            <PeriodCard label={year + '년 세운 · 입춘 이후'} v={flow.yearly} />
            <p>
              입춘 이후 {annualInfo.p} ({korean(annualInfo.p)}) · {annualInfo.upper} / {annualInfo.lower} ·
              월운은 각 월 절입 이후 기준이에요. 월을 누르면 해당 생활 풀이로 이동해요.
            </p>
            <div className="months">
              {monthsFor(year).map((m) => {
                const civil = year + Number(m === 1)
                const p = monthly(civil, m)
                return (
                  <button
                    key={m}
                    aria-pressed={month === m}
                    aria-label={civil + '년 ' + m + '월 생활 풀이'}
                    onClick={() => {
                      select({ year, month: m })
                      document.getElementById('guide')?.scrollIntoView()
                    }}
                  >
                    {m === 1 ? '다음 해 ' : ''}
                    {m}월<b>{p}</b>
                    {korean(p)}
                  </button>
                )
              })}
            </div>
          </div>
        )}
      </section>
    </div>
  )
}

function Tarot({ onDraw }: { onDraw: (draw: Draw) => void }) {
  const [spread, setSpread] = useState<Spread>('3카드')
  const [labels, setLabels] = useState(spreads[spread])
  const [question, ask] = useState('')
  const [a, setA] = useState(''),
    [b, setB] = useState('')
  const [reverse, setReverse] = useState(false)
  const [deck, setDeck] = useState(() => shuffle(false))
  const [picked, setPicked] = useState<number[]>([])
  const choice = spread === '양자택일'
  const count = labels.length
  const positions = labels.map((value, i) => {
    const label = value.trim() || spreads[spread][i]
    if (!choice || !i) return label
    return (i % 2 === 1 ? a.trim() || 'A' : b.trim() || 'B') + ' · ' + label
  })
  function reset(s: Spread, rev: boolean) {
    if (s !== spread) {
      setSpread(s)
      setLabels(spreads[s])
    }
    setReverse(rev)
    setPicked([])
    setDeck(shuffle(rev))
  }
  function finish() {
    const indices = [...picked, ...deck.map((_, i) => i).filter((i) => !picked.includes(i))].slice(0, count)
    onDraw({
      cards: indices.map((i) => deck[i]),
      spread,
      question,
      labels: positions,
    })
  }
  return (
    <section className="stack surface panel tarot">
      <div className="line">
        <h1>타로 리딩</h1>
        <label>
          <input
            className="toggle"
            type="checkbox"
            checked={reverse}
            onChange={(e) => reset(spread, e.target.checked)}
          />
          역방향 포함
        </label>
      </div>
      <div className="spreads">
        {(Object.keys(spreads) as Spread[]).map((s) => (
          <button key={s} aria-pressed={spread === s} onClick={() => reset(s, reverse)}>
            {s}
          </button>
        ))}
      </div>
      <input
        aria-label="질문"
        placeholder="어떤 고민이 있나요? (선택)"
        value={question}
        maxLength={500}
        onChange={(e) => ask(e.target.value)}
      />
      {choice && (
        <div className="row">
          <input
            aria-label="선택 A"
            placeholder="선택 A"
            value={a}
            maxLength={50}
            onChange={(e) => setA(e.target.value)}
          />
          <input
            aria-label="선택 B"
            placeholder="선택 B"
            value={b}
            maxLength={50}
            onChange={(e) => setB(e.target.value)}
          />
        </div>
      )}
      <details className="options">
        <summary>
          <Settings2 />
          자리 설정
          <ChevronDown />
        </summary>
        <div className="positions">
          {labels.map((l, i) => (
            <label key={i}>
              {i + 1}
              <input
                aria-label={i + 1 + '번 자리'}
                value={l}
                maxLength={50}
                onChange={(e) => setLabels(labels.map((v, j) => (i === j ? e.target.value : v)))}
              />
            </label>
          ))}
        </div>
      </details>
      <div className="line">
        <strong>
          {picked.length === count
            ? '카드를 모두 골랐어요'
            : picked.length + 1 + '번째 · ' + positions[picked.length]}
        </strong>
        <button onClick={() => reset(spread, reverse)}>
          <Shuffle />
          다시 섞기
        </button>
      </div>
      <div className="deck">
        {deck.map((card, i) => {
          const n = picked.indexOf(i)
          return (
            <button
              className="back"
              aria-label={i + 1 + '번 카드'}
              key={card.id}
              aria-pressed={n >= 0}
              disabled={n < 0 && picked.length === count}
              onClick={() => setPicked(n >= 0 ? picked.filter((x) => x !== i) : [...picked, i])}
            >
              {n >= 0 ? n + 1 : <MoonStar />}
            </button>
          )
        })}
      </div>
      <div className="row">
        <button
          className="outline"
          disabled={!picked.length}
          onClick={() => setPicked(picked.slice(0, -1))}
        >
          선택 취소
        </button>
        <button className="primary" onClick={finish}>
          {picked.length === count ? '결과 보기' : picked.length ? '나머지 자동 뽑기' : '자동 뽑기'} (
          {picked.length}/{count})<ArrowRight />
        </button>
      </div>
    </section>
  )
}

function Cards({ draw, save, reset }: { draw: Draw; save: () => void; reset: () => void }) {
  const [zoom, select] = useState(0)
  const modal = useRef<HTMLDialogElement>(null)
  const active = draw.cards[zoom]
  return (
    <div className="stack">
      <Toolbar label="새로 뽑기" back={reset} save={save} />
      <section className="panel surface reading">
        <h1>{draw.spread} 리딩</h1>
        <p>{draw.question}</p>
        <div className={'spread ' + (draw.spread === '양자택일' ? 'choice' : 'n' + draw.cards.length)}>
          {draw.cards.map((c, i) => (
            <button
              key={c.id}
              onClick={() => {
                select(i)
                modal.current?.showModal()
              }}
            >
              <span>
                {i + 1}. {draw.labels[i]}
              </span>
              <img
                className={c.reversed ? 'rev' : ''}
                alt={nameOf(c.id)}
                src={'./cards/' + c.id + '.jpg'}
              />
              <b>{nameOf(c.id)}</b>
              {c.reversed && <em>역방향</em>}
            </button>
          ))}
        </div>
        <p>{ratios(draw.cards)}</p>
        <button className="outline" onClick={reset}>
          <RotateCcw />
          다시 뽑기
        </button>
      </section>
      <dialog ref={modal} className="zoom" onClick={() => modal.current?.close()}>
        <button aria-label="닫기">
          <X />
        </button>
        <img
          className={active.reversed ? 'rev' : ''}
          src={'./cards/' + active.id + '.jpg'}
          alt={nameOf(active.id)}
        />
        <p>
          {nameOf(active.id, true)} · {active.reversed ? '역방향' : '정방향'}
        </p>
      </dialog>
      <Prompt value={promptFor(draw)} />
    </div>
  )
}
createRoot(document.getElementById('root')!).render(<App />)
