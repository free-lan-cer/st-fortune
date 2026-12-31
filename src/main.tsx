import { currentPage } from './CompassHome'
import { VisionHub, VisionPin } from './VisionHub'
import { tarotSource, type Entry } from './vision'
import { Guide, useReading } from './Guide'
import { SpiritDetails } from './SpiritDetails'
import './spirits.css'
import { currentWindow, monthsFor, type Selection } from './reading'
import { analyze, forecast } from './analysis'
import { Insights, PeriodCard } from './Insights'
import { useState, useEffect, useRef } from 'react'
import { createRoot } from 'react-dom/client'
import {
  BookOpen,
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
  ChevronLeft,
  ChevronRight,
  Shuffle,
  Sparkles,
  Settings2,
  Bookmark,
  Compass,
} from 'lucide-react'
import '@fontsource/nanum-myeongjo/700.css'
import '@fontsource-variable/noto-sans-kr'
import './style.css'
import './tarot.css'
import './personality.css'
import './assessment.css'
import './compass.css'
import './vision.css'
import { Personality } from './Personality'
import { TestsContext } from './StarCompare'
import { loadTests, testsKey, writeLocal, frameName, typeLabel, type SavedTest } from './personality'
import { TarotTopics } from './TarotTopics'
import { focusByTopic } from './tarotFocus'
import { cardReading, inferTopic, interpret, topicNames, type Topic } from './tarotReading'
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
  const [page, setPage] = useState(currentPage)
  const [birth, setBirth] = useState(initial)
  const [reading, setReading] = useState<Reading>()
  const [draw, setDraw] = useState<Draw>()
  const [tests, setTests] = useState(loadTests)
  const [viewTest, view] = useState<SavedTest>()
  const [compareId, pickTest] = useState<number>()
  const [comparePending, requestCompare] = useState(false)
  const [records, setRecords] = useState(getHistory)
  const [message, notify] = useState('')
  const dialog = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    function route() {
      if (currentPage() !== 'saju') requestCompare(false)
      setPage(currentPage())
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
  function persistTests(next: SavedTest[]) {
    if (!writeLocal(testsKey, next)) {
      notify('검사 결과를 저장하지 못했어요. 브라우저 저장 공간을 확인해 주세요.')
      return false
    }
    setTests(next)
    return true
  }
  function save(tarotDraw?: Draw) {
    const name = birth.name?.trim().slice(0, 30) || '나의 명식'
    const entry = tarotDraw
      ? { id: Date.now(), draw: tarotDraw }
      : { id: Date.now(), birth: { ...birth }, name }
    const rest = !tarotDraw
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
  function openTest(test: SavedTest) {
    view(test)
    pickTest(test.id)
    location.hash = 'mbti'
    dialog.current?.close()
    top()
  }
  const recordKinds = ['saju', 'tarot', 'mbti']
  const order = recordKinds.includes(page)
    ? [page, ...recordKinds.filter((kind) => kind !== page)]
    : recordKinds
  return (
    <>
      <header>
        <div className="bar">
          <a
            className="brand"
            href="#home"
            aria-label="my star 홈"
            aria-current={page === 'home' ? 'page' : undefined}
          >
            <Sparkles size={33} strokeWidth={1.4} />
            my star
          </a>
          <nav>
            {[
              ['saju', '사주'],
              ['tarot', '타로'],
              ['mbti', 'MBTI'],
              ['vision', '비전보드'],
            ].map(([id, label], i) => (
              <a
                key={id}
                href={'#' + id}
                aria-current={
                  page === id || (id === 'vision' && ['traits', 'potential', 'timeline'].includes(page))
                    ? 'page'
                    : undefined
                }
              >
                {i === 3 ? <BookOpen /> : i === 2 ? <UserRound /> : i ? <Layers /> : <Orbit />}
                <span>
                  {label}
                  {i === 0 && <span className="nav-extra"> 만세력</span>}
                </span>
              </a>
            ))}
          </nav>
          <button aria-label="내 기록" className="records" onClick={() => dialog.current?.showModal()}>
            <History />
            <span>내 기록</span>
          </button>
        </div>
      </header>
      <main>
        <VisionHub
          page={page}
          records={records}
          tests={tests}
          open={open}
          viewTest={openTest}
          notify={notify}
          history={() => dialog.current?.showModal()}
        >
          <TestsContext.Provider
            value={{
              tests,
              compareId,
              pickTest,
              pending: comparePending && page === 'saju',
              requestCompare,
              alias: birth.name?.trim(),
            }}
          >
            <div hidden={page !== 'saju'}>
              {comparePending && !reading && (
                <div className="ms-prompt">
                  <p>사주와 비교할 명식을 입력하거나 저장한 명식을 선택해 주세요.</p>
                  <button onClick={() => dialog.current?.showModal()}>
                    <History />내 기록
                  </button>
                  <button aria-label="비교 취소" onClick={() => requestCompare(false)}>
                    <X />
                  </button>
                </div>
              )}
              {reading ? (
                <Results
                  key={JSON.stringify(birth)}
                  b={birth}
                  r={reading}
                  save={() => save()}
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
          </TestsContext.Provider>
          <div hidden={page !== 'mbti'}>
            <Personality
              view={viewTest}
              open={view}
              records={tests}
              history={() => dialog.current?.showModal()}
              save={(entry) => {
                if (!persistTests([entry, ...tests])) return false
                view(entry)
                pickTest(entry.id)
                notify('내 기록에 검사 결과를 저장했어요.')
                return true
              }}
              compare={(entry) => {
                pickTest(entry.id)
                requestCompare(true)
                location.hash = 'saju'
              }}
            />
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
        </VisionHub>
      </main>
      <footer>
        my star <span>✦</span> 나의 기질과 가능성, 내가 그리는 미래
      </footer>
      <dialog
        ref={dialog}
        aria-labelledby="records-title"
        onClick={(e) => {
          if (e.target === e.currentTarget) dialog.current?.close()
        }}
      >
        <div className="panel">
          <div className="line">
            <h2 id="records-title">내 기록</h2>
            <button aria-label="닫기" onClick={() => dialog.current?.close()}>
              <X />
            </button>
          </div>
          <a className="vb-pin" href="#vision" onClick={() => dialog.current?.close()}>
            <BookOpen />
            비전보드 열기
            <ArrowRight />
          </a>
          {order.map((kind) => {
            if (kind === 'mbti')
              return (
                <section key={kind} className="record-group">
                  <h3>MBTI 검사 기록</h3>
                  {!tests.length && <p className="empty">아직 저장한 검사 결과가 없어요.</p>}
                  {tests.map((test) => (
                    <div className="line entry" key={test.id}>
                      <button onClick={() => openTest(test)}>
                        <b>
                          {test.name} · {typeLabel(test.result.type)}
                        </b>
                        <small>
                          {frameName(test.frame)} · {new Date(test.id).toLocaleString('ko-KR')}
                        </small>
                      </button>
                      <button
                        aria-label={test.name + ' 검사 삭제'}
                        onClick={() => {
                          if (!confirm('이 검사 결과를 삭제할까요?')) return
                          if (!persistTests(tests.filter((t) => t.id !== test.id))) return
                          if (test.id === viewTest?.id) view(undefined)
                          if (test.id === compareId) {
                            pickTest(undefined)
                            requestCompare(false)
                          }
                        }}
                      >
                        <Trash2 />
                      </button>
                    </div>
                  ))}
                </section>
              )
            const entries = records.filter((e) => 'birth' in e === (kind === 'saju'))
            return (
              <section key={kind} className="record-group">
                <div className="line">
                  <h3>{kind === 'saju' ? '저장한 명식' : '타로 기록'}</h3>
                  {kind === 'saju' && (
                    <button
                      onClick={() => {
                        setBirth({ ...initial })
                        setReading(undefined)
                        location.hash = 'saju'
                        dialog.current?.close()
                        top()
                      }}
                    >
                      새 명식 입력
                    </button>
                  )}
                </div>
                {!entries.length && <p className="empty">아직 저장한 기록이 없어요.</p>}
                {entries.map((e) => {
                  const title =
                    'birth' in e
                      ? e.name || e.birth.name || '저장한 명식'
                      : e.draw.question || e.draw.topic || '질문 없음'
                  const description =
                    'birth' in e
                      ? `${e.birth.calendar} ${e.birth.year}.${e.birth.month}.${e.birth.day} · ${e.birth.unknown ? '생시 미상' : e.birth.hour + ':' + (e.birth.minute || '00')} · ${e.birth.city}`
                      : [
                          e.draw.spread,
                          e.draw.question && e.draw.topic,
                          new Date(e.id).toLocaleDateString('ko-KR'),
                        ]
                          .filter(Boolean)
                          .join(' · ')
                  return (
                    <div className="line entry" key={e.id}>
                      <button onClick={() => open(e)}>
                        <b>{title}</b>
                        <small>{description}</small>
                      </button>
                      <button
                        aria-label={title + ' 삭제'}
                        onClick={() => {
                          if (confirm('이 기록을 삭제할까요?'))
                            persist(records.filter((item) => item !== e))
                        }}
                      >
                        <Trash2 />
                      </button>
                    </div>
                  )
                })}
              </section>
            )
          })}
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
          생활 풀이에는 명식과 선택한 운만 my star API로 보내요. 입력한 생년월일시와 출생 지역은 서버로 보내지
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
  const detail = (
    <div className="technical">
      <div className="analysis-tabs" role="group" aria-label="일주 상세 항목">
        {['명식표', '강약·용신', '대운·세운', '신살·귀인'].map((label, i) => (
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
      {sheet === 3 && <SpiritDetails reading={r} report={remote.report} selected={selected} ages={ages} />}
    </div>
  )
  return (
    <div className="stack">
      <Toolbar back={edit} label="정보 수정" save={save} saveLabel="명식 저장" />
      {b.name?.trim() && <h1 className="reading-name">{b.name.trim()}님의 명식</h1>}
      <Guide
        detail={detail}
        reading={r}
        ages={ages}
        selected={selected}
        select={select}
        elapsed={elapsed}
        remote={remote}
        boundary={r.boundary}
        decadeStart={decadeStart}
      />
    </div>
  )
}

function Tarot({ onDraw }: { onDraw: (draw: Draw) => void }) {
  const [topic, setTopic] = useState<Topic>()
  const [spread, setSpread] = useState<Spread>('3카드')
  const [labels, setLabels] = useState(spreads[spread])
  const [question, ask] = useState('')
  const [a, setA] = useState(''),
    [b, setB] = useState('')
  const [reverse, setReverse] = useState(false)
  const [deck, setDeck] = useState(() => shuffle(false))
  const [sheet, showSheet] = useState(0)
  const perSheet = 26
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
    showSheet(0)
    setPicked([])
    setDeck(shuffle(rev))
  }
  function finish() {
    const indices = [...picked, ...deck.map((_, i) => i).filter((i) => !picked.includes(i))].slice(0, count)
    onDraw({
      cards: indices.map((i) => deck[i]),
      spread,
      question,
      topic,
      labels: positions,
    })
  }
  if (!topic) return <TarotTopics choose={(next) => {setTopic(next); top()}} />
  return (
    <section className="stack surface panel tarot">
      <div className="line">
        <button className="change-topic" aria-label={'주제 변경 · ' + topic} onClick={() => {setTopic(undefined); top()}}>
          <ArrowLeft />{topic}
        </button>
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
      <input
        aria-label="질문"
        placeholder={focusByTopic[topic].example}
        value={question}
        maxLength={500}
        onChange={(e) => ask(e.target.value)}
      />
      <div className="spreads" role="group" aria-label="스프레드">
        {(Object.keys(spreads) as Spread[]).map((s) => (
          <button
            key={s}
            aria-pressed={spread === s}
            onClick={() => {
              if (spread !== s) reset(s, reverse)
            }}
          >
            {s}
          </button>
        ))}
      </div>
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
        {deck.slice(sheet * perSheet, (sheet + 1) * perSheet).map((card, offset) => {
          const i = sheet * perSheet + offset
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
      <div className="deck-pages" role="group" aria-label="카드 묶음">
        {[0, 1, 2].map((n) => (
          <button key={n} aria-pressed={sheet === n} onClick={() => showSheet(n)}>
            {n * perSheet + 1}–{(n + 1) * perSheet}번
          </button>
        ))}
      </div>
      <div className="row draw-actions">
        <button
          className="outline"
          disabled={!picked.length}
          onClick={() => {
            showSheet(Math.floor(picked[picked.length - 1] / perSheet))
            setPicked(picked.slice(0, -1))
          }}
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

function Cards({ draw, save, reset }: { draw: Draw; save: (d: Draw) => void; reset: () => void }) {
  const [zoom, select] = useState(0)
  const [quarter, setQuarter] = useState(0)
  const [topic, setTopic] = useState<Topic>(() => inferTopic(draw))
  const modal = useRef<HTMLDialogElement>(null)
  const active = draw.cards[zoom]
  const detail = cardReading(draw, zoom, topic)
  const result = interpret(draw, topic, quarter)
  const year = draw.spread === '12카드'
  const current = { ...draw, topic }
  const first = year ? quarter * 3 : 0
  const visible = year ? draw.cards.slice(first, first + 3) : draw.cards
  const prompt = promptFor(current)
  const [copyStatus, setCopyStatus] = useState('')
  const field = useRef<HTMLTextAreaElement>(null)
  const preview = useRef<HTMLDetailsElement>(null)
  useEffect(() => setCopyStatus(''), [prompt])
  useEffect(() => {
    if (!copyStatus) return
    const timer = window.setTimeout(() => setCopyStatus(''), 2500)
    return () => window.clearTimeout(timer)
  }, [copyStatus])
  async function copy() {
    try {
      await navigator.clipboard.writeText(prompt)
      setCopyStatus('복사했어요')
    } catch {
      if (preview.current) preview.current.open = true
      field.current?.focus()
      field.current?.select()
      try {
        if (document.execCommand('copy')) {
          setCopyStatus('복사했어요')
          return
        }
      } catch {
        // The selected text remains available for manual copying.
      }
      field.current?.scrollIntoView({ block: 'center' })
      setCopyStatus('직접 복사해 주세요')
    }
  }
  function openCard(index: number) {
    select(index)
    modal.current?.showModal()
    modal.current?.scrollTo(0, 0)
  }
  function changeCard(delta: number) {
    const index = (zoom + delta + draw.cards.length) % draw.cards.length
    select(index)
    if (year) setQuarter(Math.floor(index / 3))
    modal.current?.scrollTo(0, 0)
  }
  return (
    <div className="stack tarot-results">
      <div className="line toolbar tarot-toolbar">
        <button onClick={reset}>
          <ArrowLeft />
          새로 뽑기
        </button>
        <button onClick={copy} aria-live="polite">
          {copyStatus ? <Check /> : <Copy />}
          {copyStatus || '프롬프트 복사'}
        </button>
        <button onClick={() => save(current)}>
          <Bookmark />
          기록 저장
        </button>
      </div>
      <section className="panel surface reading">
        <div className="line reading-title">
          <h1>{draw.spread} 리딩</h1>
          <select aria-label="해석 주제" value={topic} onChange={(e) => setTopic(e.target.value as Topic)}>
            {topicNames.map((name) => (
              <option key={name}>{name}</option>
            ))}
          </select>
        </div>
        {draw.question && <p className="tarot-question">{draw.question}</p>}
        {year && (
          <div className="quarters" role="group" aria-label="분기별 카드">
            {[0, 1, 2, 3].map((n) => (
              <button key={n} aria-pressed={quarter === n} onClick={() => setQuarter(n)}>
                {1 + 3 * n}–{3 + 3 * n}월
              </button>
            ))}
          </div>
        )}
        <div className={'spread ' + (draw.spread === '양자택일' ? 'choice' : 'n' + visible.length)}>
          {visible.map((c, offset) => {
            const i = first + offset
            return (
              <button
                key={c.id}
                aria-label={
                  draw.labels[i] + ' ' + nameOf(c.id) + (c.reversed ? ' 역방향' : ' 정방향') + ' 해설 보기'
                }
                onClick={() => openCard(i)}
              >
                <span>
                  {draw.spread === '양자택일' &&
                  i > 0 &&
                  draw.labels[i].endsWith(' · ' + spreads.양자택일[i])
                    ? spreads.양자택일[i]
                    : draw.labels[i]}
                </span>
                <img
                  className={c.reversed ? 'rev' : ''}
                  alt={nameOf(c.id)}
                  src={'./cards/' + c.id + '.jpg'}
                />
                <b>
                  {nameOf(c.id)}
                  {c.reversed && <em> · 역</em>}
                </b>
              </button>
            )
          })}
        </div>
        <div className="tarot-story" aria-live="polite">
          <div className="line">
            <h2>
              <Sparkles />
              {year
                ? quarter + 1 + '분기 흐름'
                : draw.spread === '양자택일'
                  ? '두 선택의 흐름'
                  : '카드 해설'}
            </h2>
            <button className="open-detail" onClick={() => openCard(first)}>
              카드별 해설 <ChevronRight />
            </button>
          </div>
          {draw.spread !== '양자택일' && <h3 className="reading-conclusion">{result.title}</h3>}
          {result.lead && <p>{result.lead}</p>}
          {result.paths.map((path) => (
            <div className="tarot-path" key={path.positions.join('-')}>
              {path.label && <small>{path.label}</small>}
              <b>{path.keywords}</b>
              <p>{path.text}</p>
            </div>
          ))}
          <div className="tarot-advice">
            <b>{result.adviceLabel}</b>
            <p>{result.action}</p>
          </div>
          <VisionPin source={tarotSource(current, quarter)} label="이 조언을 비전보드에 담기" />
          <details className="interpret-detail" key={topic + quarter}>
            <summary>풀이 근거와 주의할 점 <ChevronDown /></summary>
            {!year && draw.spread !== '양자택일' && <small>조언의 중심 카드 · {result.basis}</small>}
            {result.steps.map((step, i) => (
              <div key={i}>
                {step.label && <h4>{step.label}</h4>}
                {step.sequence.map((item, j) => (
                  <div key={j} className="position-meaning">
                    <small>{item.label} · {item.card}</small>
                    <p>{item.text}</p>
                  </div>
                ))}
                {step.takeaway && <p className="choice-action">{step.takeaway}</p>}
              </div>
            ))}
            <dl>
              <dt>확인할 신호</dt><dd>{result.signal}</dd>
              <dt>주의할 점</dt><dd>{result.caution}</dd>
            </dl>
          </details>
        </div>
        <details className="tarot-prompt" ref={preview}>
          <summary>
            카드 구성과 프롬프트 보기 <ChevronDown />
          </summary>
          <small>{ratios(draw.cards)}</small>
          <textarea aria-label="AI 해석 프롬프트" ref={field} readOnly value={prompt} rows={6} />
          <button className="outline" onClick={copy}>
            <Copy />
            {copyStatus || '프롬프트 복사'}
          </button>
        </details>
      </section>
      <dialog
        ref={modal}
        className="zoom"
        aria-label="카드별 해설"
        onClick={(e) => {
          if (e.target === e.currentTarget) modal.current?.close()
        }}
      >
        <div className="card-detail">
          <div className="line">
            <span>
              {zoom + 1} / {draw.cards.length} · {detail.label}
            </span>
            <button aria-label="카드 닫기" onClick={() => modal.current?.close()}>
              <X />
            </button>
          </div>
          <div className="zoom-controls">
            <button
              aria-label="이전 카드"
              disabled={draw.cards.length === 1}
              onClick={() => changeCard(-1)}
            >
              <ChevronLeft />
            </button>
            <img
              className={active.reversed ? 'rev' : ''}
              src={'./cards/' + active.id + '.jpg'}
              alt={detail.name}
            />
            <button aria-label="다음 카드" disabled={draw.cards.length === 1} onClick={() => changeCard(1)}>
              <ChevronRight />
            </button>
          </div>
          <h2>
            {detail.name} · {active.reversed ? '역방향' : '정방향'}
          </h2>
          <small>{nameOf(active.id, true)}</small>
          <div className="tarot-story">
            <b>{detail.keyword}</b>
            <p>
              {detail.text} {detail.question}
            </p>
            <div className="tarot-advice">
              <b>{topic} 조언</b>
              <p>{detail.action}</p>
            </div>
          </div>
        </div>
      </dialog>
    </div>
  )
}
createRoot(document.getElementById('root')!).render(<App />)
