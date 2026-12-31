import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import {
  ArrowRight,
  BookOpen,
  Check,
  ChevronLeft,
  ChevronRight,
  Circle,
  FilePenLine,
  History,
  LayoutGrid,
  Rows3,
  Plus,
  Star,
  Stars,
} from 'lucide-react'
import { CompassHome, sections, type Page } from './CompassHome'
import { Cover, Modal, SourcePicker, VisionEditor, type Commit } from './VisionEditor'
import { loadBoard, storeBoard } from './visionStore'
import { readLocal, typeLabel, writeLocal, type SavedTest } from './personality'
import {
  areas,
  choicesFor,
  dateKey,
  kinds,
  names,
  saveGoal,
  states,
  thisYear,
  type Board,
  type Entry,
  type Goal,
  type Links,
  type Source,
} from './vision'

const PinContext = createContext<(source: Source) => void>(() => {})
export function VisionPin({ source, label = '비전보드에 담기' }: { source: Source; label?: string }) {
  const pin = useContext(PinContext)
  return (
    <button type="button" className="vb-pin" onClick={() => pin(source)}>
      <BookOpen />
      {label}
      <ArrowRight />
    </button>
  )
}
type Props = {
  page: Page
  records: Entry[]
  tests: SavedTest[]
  open: (e: Entry) => void
  viewTest: (t: SavedTest) => void
  history: () => void
  notify: (text: string) => void
  children: ReactNode
}
const yearKey = 'my-star-board-year-v1'
function defaultYear() {
  const saved = Number(readLocal(yearKey))
  return Number.isInteger(saved) && saved >= 2000 && saved <= 2100 ? saved : thisYear()
}

function Timeline({
  board,
  records,
  tests,
  open,
  viewTest,
  edit,
}: Pick<Props, 'records' | 'tests' | 'open' | 'viewTest'> & { board: Board; edit: (goal: Goal) => void }) {
  type Event = { date: string; kind: string; text: string; detail?: string; go: () => void }
  const events: Event[] = []
  for (const e of records) {
    events.push({
      date: dateKey(e.id),
      kind: 'birth' in e ? '명식 저장' : '타로',
      text:
        'birth' in e
          ? e.name || e.birth.name || '나의 명식'
          : e.draw.question || e.draw.topic || e.draw.spread,
      go: () => open(e),
    })
  }
  for (const t of tests)
    events.push({
      date: dateKey(t.id),
      kind: 'MBTI',
      text: t.name + ' · ' + typeLabel(t.result.type),
      go: () => viewTest(t),
    })
  const year = String(board.year)
  const lines = events.filter((e) => e.date.startsWith(year))
  for (const g of board.goals) {
    const base = { text: g.title, go: () => edit(g) }
    lines.push({ ...base, kind: '목표 설정', date: dateKey(g.created) })
    if (g.completed) lines.push({ ...base, kind: '완료', date: dateKey(g.completed) })
    else if (g.due) lines.push({ ...base, kind: '목표일', date: g.due, detail: g.step })
    for (const note of g.journal)
      lines.push({ ...base, kind: '회고', date: dateKey(note.at), detail: note.text })
  }
  lines.sort((a, b) => b.date.localeCompare(a.date))
  return (
    <>
      <p className="vb-intro">{year}년 비전보드의 목표와 회고, 그해 저장한 명식·타로·검사 기록이에요.</p>
      {lines.length ? (
        <div className="vb-timeline">
          {lines.map((line, i) => (
            <button key={i} onClick={line.go}>
              <time dateTime={line.date}>{line.date}</time>
              <span>
                <small>{line.kind}</small>
                <b>{line.text}</b>
                {line.detail && <p>{line.detail}</p>}
              </span>
              <ChevronRight />
            </button>
          ))}
        </div>
      ) : (
        <div className="vb-empty-time">
          <History aria-hidden="true" />
          <p>아직 이 해에 남긴 기록이 없어요.</p>
          <a href="#vision">
            첫 목표 그리기 <ArrowRight />
          </a>
        </div>
      )}
    </>
  )
}

function VisionBoard({
  board,
  edit,
  motto,
  commit,
  busy,
}: {
  board: Board
  edit: (goal?: Goal) => void
  motto: () => void
  commit: Commit
  busy: boolean
}) {
  const [filter, setFilter] = useState('all')
  const [gallery, setGallery] = useState(() => readLocal('my-star-gallery') !== false)
  function toggle(value: boolean) {
    setGallery(value)
    writeLocal('my-star-gallery', value)
  }
  const total = board.goals.length
  const done = board.goals.filter((g) => g.state === 'done').length
  const goals = board.goals.filter((g) => filter === 'all' || g.state === filter)
  const focus = goals.find((g) => g.id === board.focus)
  const visible = focus ? [focus, ...goals.filter((g) => g !== focus)] : goals
  return (
    <>
      <div className="vb-banner">
        <button onClick={motto}>
          <span>
            {board.year} · 내가 바라는 한 해 <FilePenLine />
          </span>
          <b>{board.motto || '한 해의 방향을 한 문장으로 적어 봐요'}</b>
        </button>
        <div className="vb-progress">
          <span>
            이룬 목표{' '}
            <b>
              {done} / {total}
            </b>
          </span>
          <progress aria-label="이룬 목표" value={done} max={total || 1} />
        </div>
      </div>
      {total > 0 && (
        <div className="vb-board-tools">
          <select aria-label="목표 상태 필터" value={filter} onChange={(e) => setFilter(e.target.value)}>
            <option value="all">전체 목표 · {total}</option>
            {Object.entries(states).map(([id, label]) => (
              <option key={id} value={id}>
                {label} · {board.goals.filter((g) => g.state === id).length}
              </option>
            ))}
          </select>
          {total > 1 && (
            <div className="vb-modes" role="group" aria-label="보기 방식">
              <button
                aria-label="사진 모아 보기"
                title="사진 모아 보기"
                aria-pressed={gallery}
                onClick={() => toggle(true)}
              >
                <LayoutGrid />
              </button>
              <button
                aria-label="상세 보기"
                title="상세 보기"
                aria-pressed={!gallery}
                onClick={() => toggle(false)}
              >
                <Rows3 />
              </button>
            </div>
          )}
          <button
            onClick={() => {
              setFilter('all')
              edit()
            }}
          >
            <Plus />
            목표 추가
          </button>
        </div>
      )}
      {total === 0 ? (
        <div className="vb-first">
          <div className="vb-collage" aria-hidden="true">
            <i className="vb-dawn" />
            <i className="vb-peaks" />
            <i className="vb-stars" />
          </div>
          <h2>어떤 장면을 만나고 싶나요?</h2>
          <p>
            사진 한 장과 짧은 문장으로 시작해요.
            <br />
            사주·타로·MBTI에서 마음에 남은 말도 담을 수 있어요.
          </p>
          <button className="primary" onClick={() => edit()}>
            <Plus />첫 목표 만들기
          </button>
        </div>
      ) : (
        <div className={'vb-grid' + (gallery && visible.length > 1 ? ' vb-gallery' : '')}>
          {visible.map((g) => (
            <article className="vb-goal" key={g.id}>
              <button
                className="vb-star"
                aria-pressed={g.id === board.focus}
                aria-label={g.title + ' 대표 목표'}
                disabled={busy}
                onClick={() => void commit({ ...board, focus: g.id === board.focus ? undefined : g.id })}
              >
                <Star fill={g.id === board.focus ? 'currentColor' : 'none'} />
              </button>
              <button className="vb-open" onClick={() => edit(g)}>
                <div className="vb-picture">
                  <Cover goal={g} />
                  <small className="vb-badge">
                    {g.state === 'done' && <Check />}
                    {states[g.state]}
                  </small>
                  <span>
                    <small>
                      {areas[g.area]}
                      {g.due && ' · ' + g.due.slice(5).replace('-', '.') + '까지'}
                    </small>
                    <b>{g.title}</b>
                  </span>
                </div>
                <div className="vb-goal-body">
                  {g.why && <p>{g.why}</p>}
                  {g.step && g.state !== 'done' && (
                    <p>
                      <em>다음 행동</em> {g.step}
                    </p>
                  )}
                  {g.journal[0] && (
                    <p>
                      <em>최근 기록</em> {g.journal[0].text}
                    </p>
                  )}
                  <small>
                    {kinds
                      .filter((k) => g.links[k])
                      .map((k) => names[k])
                      .join(' · ')}
                  </small>
                </div>
              </button>
              <div className="vb-goal-actions">
                <button
                  aria-pressed={g.state === 'done'}
                  disabled={busy}
                  aria-label={g.title + (g.state === 'done' ? ' 완료 취소' : ' 완료')}
                  onClick={() =>
                    void commit(
                      saveGoal(
                        board,
                        { ...g, state: g.state === 'done' ? (g.beforeDone ?? 'active') : 'done' },
                        '',
                      ),
                    )
                  }
                >
                  {g.state === 'done' ? <Check /> : <Circle />}
                  {states[g.state]}
                </button>
                <button onClick={() => edit(g)}>
                  <FilePenLine />
                  기록 · 수정
                </button>
              </div>
            </article>
          ))}
          {!visible.length && (
            <button className="vb-show-all" onClick={() => setFilter('all')}>
              이 상태의 목표가 없어요. 전체 보기 <ChevronRight />
            </button>
          )}
        </div>
      )}
      <p className="vb-storage">
        사진과 목표는 이 주소의 현재 브라우저에만 저장돼요. 사이트 데이터를 지우면 함께 사라져요.
      </p>
    </>
  )
}

type Edit = { goal?: Goal; seed?: Links }
export function VisionHub({ page, records, tests, open, viewTest, history, notify, children }: Props) {
  const [year, setYear] = useState(defaultYear)
  const [data, setBoard] = useState<Board>()
  const [loadError, loadFail] = useState(false)
  const [retry, reload] = useState(0)
  const [saving, wait] = useState(false)
  const [editing, edit] = useState<Edit>()
  const [motto, setMotto] = useState<string>()
  const [error, fail] = useState('')
  const [links, select] = useState<Links>({})
  const board = data?.year === year ? data : undefined
  const section = sections.find((s) => s.id === page)
  const needsChoices = !!editing || page === 'traits' || page === 'potential'
  const choices = useMemo(
    () => (needsChoices ? choicesFor(records, tests) : []),
    [records, tests, needsChoices],
  )
  useEffect(() => {
    let ignore = false
    loadFail(false)
    loadBoard(year)
      .then((next) => {
        if (!ignore) setBoard(next)
      })
      .catch(() => {
        if (!ignore) loadFail(true)
      })
    return () => {
      ignore = true
    }
  }, [year, retry])
  useEffect(() => {
    select({})
  }, [records, tests])
  useEffect(() => {
    setMotto(undefined)
    edit(undefined)
    fail('')
  }, [page])
  function changeYear(y: number) {
    setYear(y)
    writeLocal(yearKey, y)
    fail('')
  }
  async function save(next: Board) {
    wait(true)
    try {
      const written = await storeBoard(next)
      setBoard(written)
      fail('')
    } catch (e) {
      throw Error(
        (e as Error).message === 'conflict'
          ? '다른 탭에서 보드가 바뀌었어요. 입력한 글을 복사한 후 새로고침해 주세요.'
          : '저장하지 못했어요. 이 브라우저의 저장 공간과 권한을 확인해 주세요.',
      )
    } finally {
      wait(false)
    }
  }
  async function quickSave(next: Board) {
    try {
      await save(next)
    } catch (e) {
      fail((e as Error).message)
    }
  }
  const status = loadError ? (
    <p role="alert">
      비전보드를 열지 못했어요. 이 브라우저의 저장 권한을 확인해 주세요.{' '}
      <button onClick={() => reload((n) => n + 1)}>다시 열기</button>
    </p>
  ) : (
    <p role="status">비전보드를 여는 중이에요…</p>
  )
  const discovery = page === 'traits' || page === 'potential'
  const chosen = kinds.filter((k) => links[k])
  return (
    <PinContext.Provider value={(source) => edit({ seed: { [source.kind]: source } })}>
      {page === 'home' && <CompassHome board={board} />}
      {section && (
        <div className="vb-world">
          <div className="vb-heading">
            <a href="#home">
              <ChevronLeft />홈
            </a>
            <div className="vb-tabs" role="group" aria-label="내 삶의 네 가지 관점">
              {sections.map((s) => (
                <a key={s.id} href={'#' + s.id} aria-current={page === s.id ? 'page' : undefined}>
                  {s.id === 'vision' ? '비전보드' : s.title.slice(3)}
                </a>
              ))}
            </div>
          </div>
          <div className="vb-title">
            <h1>{page === 'vision' ? '비전보드' : section.title}</h1>
            {discovery ? (
              <button onClick={history}>
                <History />내 기록
              </button>
            ) : (
              <div className="vb-year">
                <button
                  disabled={year <= 2000 || saving}
                  aria-label="이전 해"
                  onClick={() => changeYear(year - 1)}
                >
                  <ChevronLeft />
                </button>
                <select
                  aria-label="보드 연도"
                  value={year}
                  disabled={saving}
                  onChange={(e) => changeYear(+e.target.value)}
                >
                  {Array.from({ length: 101 }, (_, i) => (
                    <option key={i} value={2000 + i}>
                      {2000 + i}년
                    </option>
                  ))}
                </select>
                <button
                  disabled={year >= 2100 || saving}
                  aria-label="다음 해"
                  onClick={() => changeYear(year + 1)}
                >
                  <ChevronRight />
                </button>
              </div>
            )}
          </div>
          {error && motto === undefined && <p role="alert">{error}</p>}
          {discovery ? (
            <div className="vb-discovery">
              <p className="vb-intro">
                {page === 'traits'
                  ? '직접 답한 성향과 사주에서 읽은 강점, 요즘의 고민을 함께 살펴봐요.'
                  : '강점을 어디에 써 볼지, 어떤 방식으로 시작할지 찾아봐요.'}{' '}
                함께 볼 기록을 직접 골라 주세요.
              </p>
              <SourcePicker choices={choices} links={links} update={select} mode={page} />
              <div className="vb-reflect">
                <Stars />
                <h2>
                  {page === 'traits'
                    ? '실제 내 모습과 닮은 부분은 어디인가요?'
                    : '일주일 안에 한 번 해 볼 만한 일은 뭘까요?'}
                </h2>
                <p>
                  {page === 'traits'
                    ? '잘 맞았던 순간과 달랐던 순간을 하나씩 떠올려 보세요.'
                    : '마음에 드는 제안은 목표에 담고, 지금 쓸 수 있는 시간에 맞춰 바꿔 보세요.'}
                </p>
                <button className="primary" onClick={() => edit({ seed: links })}>
                  {chosen.length ? '선택한 기록 ' + chosen.length + '개 담기' : '비전보드 목표 만들기'}
                  <ArrowRight />
                </button>
              </div>
            </div>
          ) : !board ? (
            status
          ) : page === 'timeline' ? (
            <Timeline
              board={board}
              records={records}
              tests={tests}
              open={open}
              viewTest={viewTest}
              edit={(goal) => edit({ goal })}
            />
          ) : (
            <VisionBoard
              key={year}
              board={board}
              busy={saving}
              edit={(goal) => edit({ goal })}
              motto={() => {
                fail('')
                setMotto(board.motto)
              }}
              commit={quickSave}
            />
          )}
        </div>
      )}
      {children}
      {editing &&
        (!board ? (
          <Modal title="비전보드" close={() => edit(undefined)}>
            {status}
          </Modal>
        ) : (
          <VisionEditor
            key={year}
            board={board}
            initial={editing.goal}
            seed={editing.seed}
            choices={choices}
            changeYear={changeYear}
            close={() => edit(undefined)}
            commit={async (next) => {
              await save(next)
              edit(undefined)
              if (page !== 'vision' && page !== 'timeline') location.hash = 'vision'
              notify('비전보드에 반영했어요.')
            }}
          />
        ))}
      {board && motto !== undefined && (
        <Modal
          title={year + '년의 방향'}
          close={() => {
            setMotto(undefined)
            fail('')
          }}
        >
          <form
            className="vb-form"
            onSubmit={async (e) => {
              e.preventDefault()
              try {
                await save({ ...board, motto: motto.trim() })
                setMotto(undefined)
              } catch (e) {
                fail((e as Error).message)
              }
            }}
          >
            <label>
              한 해를 담은 문장
              <input
                maxLength={90}
                placeholder="예) 좋아하는 일을 오래 이어갈 여유 만들기"
                value={motto}
                onChange={(e) => setMotto(e.target.value)}
              />
            </label>
            {error && <p role="alert">{error}</p>}
            <button className="primary" disabled={saving}>
              <Check />
              저장
            </button>
          </form>
        </Modal>
      )}
    </PinContext.Provider>
  )
}
