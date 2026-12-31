import { VisionPin } from './VisionHub'
import { mbtiSource } from './vision'
import { useState, useEffect, useRef } from 'react'
import {
  ArrowLeft,
  ArrowRight,
  Bookmark,
  Check,
  ChevronDown,
  History,
  Orbit,
  Printer,
  Share2,
  Copy,
  RotateCcw,
  Sparkles,
} from 'lucide-react'
import { apiRoot } from './starApi'
import { Balance } from './Balance'
import { ResponseScale } from './ResponseScale'
import { TestChanges } from './TestChanges'
import {
  latest,
  legacy,
  frameName,
  typeLabel,
  totalFor,
  type Frame,
  domains,
  draftKey,
  getDraft,
  pct,
  readLocal,
  validQuiz,
  validResult,
  writeLocal,
  type Assessment,
  type Draft,
  type Portrait,
  type Quiz,
  type SavedTest,
} from './personality'

type Props = {
  view?: SavedTest
  open: (entry?: SavedTest) => void
  records: SavedTest[]
  history: () => void
  save: (entry: SavedTest) => boolean
  compare: (entry: SavedTest) => void
}

async function request(path: string, payload?: Draft) {
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), 18000)
  try {
    const res = await fetch(apiRoot + '/mbti/' + path, {
      credentials: 'omit',
      referrerPolicy: 'no-referrer',
      signal: controller.signal,
      ...(payload
        ? {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ revision: payload.revision, answers: payload.answers }),
          }
        : {}),
    })
    if (!res.ok) throw Error()
    return await res.json()
  } finally {
    clearTimeout(timer)
  }
}
function Constellation() {
  const points = [
    [22, 95, 3],
    [77, 83, 5],
    [110, 28, 3],
    [151, 63, 4],
    [210, 53, 3],
    [184, 100, 6],
    [252, 125, 2],
    [119, 131, 3],
  ]
  return (
    <svg className="ms-sky" viewBox="0 0 272 158" aria-hidden="true">
      <defs>
        <radialGradient id="ms-glow">
          <stop stopColor="#ffefb9" />
          <stop offset="1" stopColor="#ffdc8a" stopOpacity="0" />
        </radialGradient>
      </defs>
      <g fill="none" strokeWidth=".8">
        <ellipse
          cx="136"
          cy="78"
          rx="129"
          ry="52"
          stroke="#bcc7fa"
          opacity=".23"
          transform="rotate(-13 136 78)"
        />
        <ellipse
          cx="136"
          cy="78"
          rx="92"
          ry="68"
          stroke="#bcc7fa"
          opacity=".22"
          transform="rotate(14 136 78)"
          strokeDasharray="2 5"
        />
        <path
          d="M22 95 77 83 110 28 151 63 210 53 184 100 252 125 M184 100 119 131 77 83 M151 63 184 100"
          stroke="#eace96"
          opacity=".72"
        />
      </g>
      {points.map(([x, y, r]) => (
        <g key={x} transform={`translate(${x} ${y}) scale(${r * 0.34})`}>
          <circle r="16" fill="url(#ms-glow)" opacity=".46" />
          <path d="M0 -9 Q1 -1 7 0 Q1 1 0 9 Q-1 1 -7 0 Q-1 -1 0 -9" fill="#fff1ce" />
        </g>
      ))}
    </svg>
  )
}

function Details({ p }: { p: Portrait }) {
  return (
    <div className="ms-portrait">
      {[
        ['재능이 드러나는 순간', p.talent],
        ['사람과 일할 때', p.social],
        ['놓치기 쉬운 점', p.watch],
        ['이번 주에 해 볼 일', p.experiment],
      ].map(([k, v]) => (
        <div key={k}>
          <h3>{k}</h3>
          <p>{v}</p>
        </div>
      ))}
    </div>
  )
}
function ReportView({
  data,
  entry,
  frame,
  records,
  save,
  compare,
  back,
  history,
}: {
  data: Assessment
  frame?: Frame
  records: SavedTest[]
  entry?: SavedTest
  back: () => void
} & Pick<Props, 'save' | 'compare' | 'history'>) {
  const [name, setName] = useState('')
  const [shareNotice, setShareNotice] = useState('')
  const [manualCopy, setManualCopy] = useState(false)
  const nickname = entry?.name || name.trim()
  const shareText = [
    '✦ my star · 나의 성향',
    [nickname, frame ? frameName(frame) : '', typeLabel(data.type)].filter(Boolean).join(' · '),
    data.portrait?.title || '상황에 따라 두 성향이 함께 나타나요.',
    '',
    ...data.axes.map(a => {
      const names: Record<string, string> = { E:'외향', I:'내향', S:'감각', N:'직관', T:'사고', F:'감정', J:'판단', P:'인식' }
      return a.pair[0]+' '+names[a.pair[0]]+' '+pct(a.score)+' · '+a.pair[1]+' '+names[a.pair[1]]+' '+pct(100-a.score)
    }),
    '',
    ...(data.portrait ? [
      '💡 나의 강점', data.portrait.talent,
      '', '🌱 실천 팁', data.portrait.experiment,
    ] : data.axes.map(a => a.note)),
    ...(data.axes.some(a=>a.near) ? ['', '양쪽이 가까운 축은 상황에 따라 달라질 수 있어요.'] : []),
    '', '나도 해 보기', 'https://free-lan-cer.github.io/st-fortune/#mbti',
    'my star 자체 성향 검사 · 자기 이해를 위한 참고 결과',
  ].join('\n')
  async function copySummary() {
    try {
      await navigator.clipboard.writeText(shareText)
      setManualCopy(false)
      setShareNotice('요약을 복사했어요. 단톡방 입력창에 붙여넣어 주세요.')
    } catch {
      setManualCopy(true)
      setShareNotice('아래 요약을 길게 눌러 복사해 주세요.')
    }
  }
  async function shareSummary() {
    if (!navigator.share) { await copySummary(); return }
    try {
      await navigator.share({title:'my star · '+typeLabel(data.type), text:shareText})
      setShareNotice('')
    } catch (error) {
      if (error instanceof Error && error.name==='AbortError') return
      await copySummary()
    }
  }
  const printRoot = useRef<HTMLElement>(null)
  useEffect(() => {
    let opened: HTMLDetailsElement[] = []
    function prepare() {
      if (printRoot.current?.closest('[hidden]')) return
      opened = Array.from(printRoot.current?.querySelectorAll<HTMLDetailsElement>('details:not([open])') ?? [])
      opened.forEach(detail => { detail.open = true })
    }
    function restore() {
      opened.forEach(detail => { detail.open = false })
      opened = []
    }
    window.addEventListener('beforeprint', prepare)
    window.addEventListener('afterprint', restore)
    return () => {
      window.removeEventListener('beforeprint', prepare)
      window.removeEventListener('afterprint', restore)
      restore()
    }
  }, [])
  const isLegacy = data.revision === legacy
  const total = totalFor(data.revision)
  return (
    <section ref={printRoot} className="ms-wrap ms-results">
      <div className="line toolbar">
        <button onClick={back}>
          <ArrowLeft />
          검사 홈
        </button>
        <button onClick={() => window.print()}>
          <Printer />결과지 출력
        </button>
        <button onClick={history}>
          <History />내 기록
        </button>
      </div>
      <div className="ms-share-tools">
        <button onClick={shareSummary}><Share2/>단톡방에 공유</button>
        <button onClick={copySummary}><Copy/>요약 복사</button>
      </div>
      {shareNotice && <p className="ms-share-notice" role="status">{shareNotice}</p>}
      {manualCopy && <textarea className="ms-share-text" aria-label="공유할 결과 요약" readOnly value={shareText} onFocus={e=>e.currentTarget.select()}/>}
      <div className="ms-sheet surface">
        <div className="ms-print-heading">my star · MBTI 성향 결과지</div>
        <div className="ms-result-title">
          <div className="ms-kicker">
            {entry ? entry.name + ' · ' + new Date(entry.id).toLocaleDateString('ko-KR') : frameName(frame)}{' '}
            · {total}문항{entry && frame ? ' · ' + frameName(frame) : ''}
          </div>
          <h1 className={data.type.includes('X') ? 'ms-balanced' : ''}>{typeLabel(data.type)}</h1>
          <h2>{data.portrait?.title || '두 방향이 고르게 나타난 축이 있어요'}</h2>
        </div>
        {data.flags
          .filter((f) => !f.startsWith('X는'))
          .map((f) => (
            <p key={f} className="ms-warn">
              {f}
            </p>
          ))}
        {entry ? (
          <div className="ms-saved">
            <span>
              <Check />
              저장됨
            </span>
            <button onClick={() => compare(entry)}>
              <Orbit />
              사주와 비교하기
              <ArrowRight />
            </button>
          </div>
        ) : (
          <>
            <div className="ms-save">
              <input
                maxLength={30}
                value={name}
                onChange={(e) => setName(e.target.value)}
                aria-label="검사 별칭"
                placeholder="별칭 (선택)"
              />
              <button
                className="primary"
                onClick={() =>
                  save({ id: Date.now(), name: name.trim() || '나의 검사', result: data, frame })
                }
              >
                <Bookmark />
                결과 저장
              </button>
            </div>
            <p className="ms-caption">이 브라우저에 저장하면 사주 풀이와 비교할 수 있어요.</p>
          </>
        )}
        {data.portrait && (
          <details className="ms-life">
            <summary>
              {data.type}의 재능과 관계 · 실천 팁<ChevronDown />
            </summary>
            <Details p={data.portrait} />
          </details>
        )}
        <VisionPin source={mbtiSource(data, frame)} label="이 성향을 비전보드에 담기"/>
        <TestChanges data={data} records={records} entry={entry} frame={frame} />
        <h2 className="ms-heading">네 가지 선호</h2>
        <p className="ms-caption">
          응답 방향과 강도를 반영해 양쪽의 합이 100%가 되도록 계산했어요. 이 수치는 정확도나 순위를 뜻하지
          않아요.
        </p>
        {data.axes.map((a, i) => (
          <article key={a.pair} className="ms-axis">
            <h3>
              {domains[i]}
              {a.near && (
                <small>
                  {a.letter === 'X'
                    ? '동점'
                    : a.tieReason
                      ? '동점 · ' + a.letter + ' 쪽 경향'
                      : '양쪽이 가까워요'}
                </small>
              )}
            </h3>
            <Balance pair={a.pair} score={a.score} />
            {a.tieReason && <p className="ms-tie">{a.tieReason}</p>}
            <p>{a.note}</p>
            <details>
              <summary>
                세부 성향 {a.facets.length}가지
                <ChevronDown />
              </summary>
              {a.facets.map((f) => (
                <div className="ms-facet" key={f.name}>
                  <b>{f.name}</b>
                  <Balance pair={a.pair} score={f.score} />
                  <p>{f.text}.</p>
                </div>
              ))}
            </details>
          </article>
        ))}
        {data.alternatives.length > 0 && (
          <>
            <h2 className="ms-heading">함께 살펴볼 유형</h2>
            <p className="ms-caption">
              양쪽 점수가 가장 비슷한 축을 다르게 읽은 결과예요. 내 경험에 가까운 부분을 찾아보세요.
            </p>
            {data.alternatives.map((p) => (
              <details className="ms-other" key={p.type}>
                <summary>
                  {p.type} · {p.title}
                  <ChevronDown />
                </summary>
                <Details p={p} />
              </details>
            ))}
          </>
        )}
        <details className="ms-other">
          <summary>
            점수 읽는 법<ChevronDown />
          </summary>
          <p>
            {isLegacy
              ? '기존 검사에서는 축마다 24문항의 응답 방향을 맞춰 평균을 냈어요.'
              : '축마다 다섯 가지 주제를 5문항씩 물었어요. 같은 성향이 A에 있을 때와 B에 있을 때의 응답을 각각 평균해 양쪽에 같은 비중을 줬어요.'}
            중간을 선택한 응답은 {data.neutral}개예요. 45~55%는 양쪽이 가깝다고 표시해요.
            {data.revision === latest
              ? ' 강도가 동점이면 5개 주제 중 3개 이상에서 앞선 쪽을 보고, 그래도 갈리면 25문항 중 13번 이상 고른 쪽을 봐요. 같은 위치만 반복해서 누르거나 근거가 부족하면 양쪽 글자를 함께 표시해요.'
              : ' 동점인 축은 두 글자를 함께 표시해요.'}
          </p>
          <p>my star의 자체 성향 검사예요. 공식 MBTI® 검사나 심리 진단으로 사용할 수 없어요.</p>
        </details>
        <button className="ms-restart" onClick={back}>
          <RotateCcw />
          다시 검사하기
        </button>
      </div>
    </section>
  )
}

export function Personality({ view, open, records, history, save, compare }: Props) {
  const [draft, setDraft] = useState(() => getDraft(readLocal(draftKey)))
  const [frame, setFrame] = useState<Frame>(draft?.frame ?? 'now')
  const [quiz, setQuiz] = useState<Quiz>()
  const [cursor, move] = useState(0)
  const [review, showReview] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, fail] = useState('')
  const [persisted, setPersisted] = useState(true)
  const [result, setResult] = useState<Assessment>()
  const answers = draft?.answers || {}
  const count = Object.keys(answers).length
  const total = quiz?.items.length ?? totalFor(draft?.revision ?? latest)
  const isLegacy = (quiz?.revision ?? draft?.revision) === legacy
  function update(d?: Draft) {
    setDraft(d)
    setPersisted(writeLocal(draftKey, d ?? null))
  }
  function back() {
    if (!view && result && !confirm('저장하지 않은 결과를 닫고 검사 홈으로 갈까요?')) return

    if (!view) setResult(undefined)
    open(undefined)
    setQuiz(undefined)
    fail('')
    window.scrollTo(0, 0)
  }
  async function start(reset = false) {
    if (reset && count && !confirm('이어서 풀던 답을 지우고 처음부터 시작할까요?')) return
    setBusy(true)
    fail('')
    try {
      const revision = !reset && draft ? draft.revision : latest
      const q: Quiz = await request('questions?revision=' + revision)
      if (!validQuiz(q) || q.revision !== revision) throw Error()

      if (reset) update()
      const next = reset ? 0 : q.items.findIndex((item) => answers[item.id] === undefined)
      move(next === -1 ? q.items.length - 1 : next)
      showReview(false)
      setQuiz(q)
    } catch {
      fail('문항을 불러오지 못했어요. 연결을 확인하고 다시 시도해 주세요.')
    } finally {
      setBusy(false)
    }
  }
  async function submit() {
    if (!draft || count !== total || busy) return
    fail('')
    setBusy(true)
    try {
      const data: Assessment = await request('score', draft)
      if (!validResult(data) || data.revision !== draft.revision) throw Error()
      setResult(data)
      setQuiz(undefined)
      update()
      if (location.hash === '#mbti') window.scrollTo(0, 0)
    } catch {
      fail('결과를 가져오지 못했어요. 응답은 유지돼요. 잠시 후 다시 시도해 주세요.')
    } finally {
      setBusy(false)
    }
  }
  const report = view?.result ?? result
  if (report)
    return (
      <ReportView
        key={view?.id ?? 'new'}
        data={report}
        frame={view ? view.frame : report.revision === legacy ? undefined : frame}
        records={records}
        entry={view}
        back={back}
        history={history}
        save={(record) => {
          const ok = save(record)
          if (ok) setResult(undefined)
          return ok
        }}
        compare={compare}
      />
    )
  if (!quiz)
    return (
      <section className="ms-wrap ms-intro surface">
        <div className="ms-hero">
          <Constellation />
          <div className="ms-kicker">MY STAR · MBTI</div>
          <h1>나는 어떤 사람일까?</h1>
          <p>
            혼자 있을 때와 사람들 사이에 있을 때,
            <br />
            일하고 결정할 때의 나를 만나 봐요.
          </p>
        </div>
        <div className="ms-start">
          <div className="ms-stats">
            <span>
              <b>{total}</b>문항
            </span>
            <span>
              <b>4</b>가지 선호
            </span>
            <span>
              <b>{isLegacy ? 16 : 20}</b>가지 세부 성향
            </span>
          </div>
          {count ? (
            <p>
              {isLegacy
                ? '이전에 시작한 96문항 검사예요. 처음부터 시작하면 새 100문항으로 전환돼요.'
                : draft?.revision !== latest
                  ? '이전 100문항으로 이어서 진행해요. 개정 문항을 보려면 처음부터 시작하세요.'
                  : frameName(frame) + '를 떠올리며 이어서 답해 보세요.'}
            </p>
          ) : (
            <>
              <div role="group" className="ms-frames" aria-label="떠올릴 시기">
                {(['now', 'past'] as const).map((key) => (
                  <button
                    disabled={busy}
                    key={key}
                    aria-pressed={frame === key}
                    onClick={() => setFrame(key)}
                  >
                    {frameName(key)}
                  </button>
                ))}
              </div>
              <p>
                {frame === 'past'
                  ? '학창 시절의 한때를 정해서 떠올려 보세요. 낯선 상황이라면 그때의 내가 편하게 느꼈을 쪽을 골라요.'
                  : '최근 몇 달을 떠올려 보세요. 의무나 눈치를 내려놓았을 때 더 자연스럽게 하는 쪽을 골라요.'}
              </p>
              <p className="ms-caption">두 시기를 따로 검사해 저장하면 달라진 점을 비교할 수 있어요.</p>
            </>
          )}
          {error && <p role="alert">{error}</p>}
          <button className="primary" disabled={busy} onClick={() => start()}>
            {busy
              ? '문항 불러오는 중…'
              : count
                ? '이어서 검사하기 · ' + count + '/' + total
                : '검사 시작하기'}
            <ArrowRight />
          </button>
          <div className="ms-links">
            {count > 0 && (
              <button disabled={busy} onClick={() => start(true)}>
                <RotateCcw />
                처음부터
              </button>
            )}
            {!!records.length && (
              <button onClick={history}>
                <History />
                저장한 검사 {records.length}개
              </button>
            )}
          </div>
          <p className="ms-caption">
            진행 중인 답은 이 브라우저에 임시 저장해요. 채점할 때 문항 버전과 응답만 서버로 보내요. 별칭과
            저장한 결과는 이 브라우저에만 남아요.
          </p>
          <p className="ms-caption">my star가 만든 16유형 성향 검사예요. 공식 MBTI® 검사와는 달라요.</p>
        </div>
      </section>
    )
  const item = quiz.items[cursor]
  function answer(value: number) {
    if (busy || !quiz) return
    const next = { ...answers, [item.id]: value }
    update({ revision: quiz.revision, answers: next, frame: isLegacy ? undefined : frame })
    fail('')
    if (cursor < total - 1) move(cursor + 1)
  }
  return (
    <section className="ms-wrap ms-sheet ms-quiz surface">
      <div className="line">
        <button disabled={busy} onClick={back}>
          <ArrowLeft />
          나가기
        </button>
        <span>
          {count} / {total} 완료
        </span>
      </div>
      <div className="ms-meter">
        <i style={{ width: pct((count / total) * 100) }} />
      </div>
      <div aria-live="polite" aria-atomic="true" className="ms-question">
        <div className="ms-kicker">
          {isLegacy ? '이전 검사' : frameName(frame)} · {cursor + 1}번째 질문
        </div>
        <h1 id="question-title" key={item.id}>
          {item.text}
        </h1>
      </div>
      {!isLegacy && <p className="ms-pair-guide">더 가까운 답 아래에서 어느 정도인지 골라요.</p>}
      <ResponseScale key={item.id} item={item} value={answers[item.id]} answer={answer} busy={busy} />
      <div className="line ms-jump">
        <button disabled={busy || !cursor} onClick={() => move(cursor - 1)}>
          <ArrowLeft />
          이전
        </button>
        <button disabled={busy} aria-expanded={review} onClick={() => showReview(!review)}>
          문항 목록
          <ChevronDown />
        </button>
        <button disabled={busy || cursor === total - 1} onClick={() => move(cursor + 1)}>
          다음
          <ArrowRight />
        </button>
      </div>
      {!persisted && <p role="alert">임시 저장이 되지 않아요. 이 페이지에서 검사를 마쳐 주세요.</p>}
      {error && <p role="alert">{error}</p>}
      {count === total ? (
        <button disabled={busy} className="primary" onClick={submit}>
          <Sparkles />
          {busy ? '결과를 정리하고 있어요…' : '결과 보기'}
        </button>
      ) : (
        cursor === total - 1 && (
          <button
            className="primary"
            onClick={() => move(quiz.items.findIndex((q) => answers[q.id] === undefined))}
          >
            남은 {total - count}문항 마저 풀기
          </button>
        )
      )}
      {review && (
        <div className="ms-grid">
          {quiz.items.map((q, i) => (
            <button
              key={q.id}
              disabled={busy}
              aria-current={cursor === i ? 'step' : undefined}
              data-done={answers[q.id] !== undefined}
              aria-label={i + 1 + '번 ' + (answers[q.id] !== undefined ? '응답함' : '미응답')}
              onClick={() => {
                move(i)
                showReview(false)
                window.scrollTo(0, 0)
              }}
            >
              {i + 1}
            </button>
          ))}
        </div>
      )}
    </section>
  )
}
