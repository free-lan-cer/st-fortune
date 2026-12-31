import { useEffect, useRef, useState, type ReactNode } from 'react'
import { ArrowRight, Check, ChevronDown, ImagePlus, Sparkles, Trash2, X } from 'lucide-react'
import { apiRoot } from './starApi'
import {
  areas,
  dateKey,
  kinds,
  names,
  newGoal,
  planInput,
  removeGoal,
  saveGoal,
  states,
  type Area,
  type Board,
  type Choice,
  type Goal,
  type Links,
  type Plan,
} from './vision'
import { reducePhoto } from './visionStore'

export type Commit = (board: Board) => Promise<void>
export function Modal({
  title,
  close,
  children,
}: {
  title: string
  close: () => void
  children: ReactNode
}) {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const el = ref.current!
    el.showModal()
    return () => el.close()
  }, [])
  return (
    <dialog
      className="vb-modal"
      ref={ref}
      aria-labelledby="vb-modal-title"
      onCancel={(e) => {
        e.preventDefault()
        close()
      }}
    >
      <div className="vb-modal-top">
        <h2 id="vb-modal-title">{title}</h2>
        <button type="button" onClick={close} aria-label="닫기">
          <X />
        </button>
      </div>
      {children}
    </dialog>
  )
}

export function SourcePicker({
  links,
  choices,
  update,
  step,
  apply,
  mode = 'editor',
}: {
  links: Links
  choices: Choice[]
  update: (links: Links) => void
  step?: string
  apply?: (text: string) => void
  mode?: 'editor' | 'traits' | 'potential'
}) {
  return (
    <div className={'vb-sources vb-' + mode}>
      {kinds.map((kind) => {
        const selected = links[kind]
        const list = choices.filter((item) => item.source.kind === kind)
        const value = selected ? (list.find((c) => c.source === selected)?.id ?? 'snapshot') : ''
        return (
          <div className="vb-source" key={kind}>
            <div className="vb-source-head">
              <b>{names[kind]}</b>
              {selected || list.length > 0 ? (
                <select
                  aria-label={names[kind] + ' 기록 선택'}
                  value={value}
                  onChange={(e) => {
                    const source = list.find((item) => item.id === e.target.value)?.source
                    const next = { ...links }
                    if (source) next[kind] = source
                    else delete next[kind]
                    update(next)
                  }}
                >
                  <option value="">{selected ? '연결 해제' : '기록 선택'}</option>
                  {selected && value === 'snapshot' && <option value="snapshot">{selected.label}</option>}
                  {list.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.title}
                    </option>
                  ))}
                </select>
              ) : mode === 'editor' ? (
                <small>저장한 기록 없음</small>
              ) : (
                <a href={'#' + kind}>
                  {kind === 'saju' ? '명식 보기' : kind === 'tarot' ? '카드 뽑기' : '검사하기'}{' '}
                  <ArrowRight />
                </a>
              )}
            </div>
            {selected ? (
              <div className="vb-excerpt">
                <small>{selected.label}</small>
                {mode !== 'potential' && <p>{selected.summary}</p>}
                {mode !== 'traits' && <p>{selected.action}</p>}
                {apply && (
                  <button
                    type="button"
                    disabled={step === selected.action}
                    onClick={() => apply(selected.action)}
                  >
                    <Check />
                    {step === selected.action ? '다음 행동에 담았어요' : '이 문장을 다음 행동으로 쓰기'}
                  </button>
                )}
              </div>
            ) : (
              mode !== 'editor' && (
                <p>
                  {mode === 'traits'
                    ? {
                        saju: '월주에서 읽은 강점을 살펴봐요.',
                        mbti: '직접 답한 검사에서 나의 성향을 찾아봐요.',
                        tarot: '최근 어떤 고민에 마음이 갔는지 돌아봐요.',
                      }[kind]
                    : {
                        saju: '강점을 발휘하기 좋은 일을 찾아봐요.',
                        mbti: '재능을 써 볼 작은 실험을 골라요.',
                        tarot: '카드가 던진 질문에서 할 일을 찾아봐요.',
                      }[kind]}
                </p>
              )
            )}
          </div>
        )
      })}
    </div>
  )
}

function PlanIdeas({ goal, apply }: { goal: Goal; apply: (text: string) => void }) {
  const [plan, setPlan] = useState<Plan>()
  const [busy, setBusy] = useState(false)
  const [error, fail] = useState('')
  const controller = useRef<AbortController | undefined>(undefined)
  useEffect(() => () => controller.current?.abort(), [])
  async function ask() {
    setBusy(true)
    fail('')
    const request = new AbortController()
    controller.current = request
    const timer = window.setTimeout(() => request.abort(), 10000)
    try {
      const response = await fetch(apiRoot + '/vision/plan', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        referrerPolicy: 'no-referrer',
        credentials: 'omit',
        signal: request.signal,
        body: JSON.stringify(planInput(goal)),
      })
      if (!response.ok) throw Error()
      const data: Plan = await response.json()
      if (!data.action || !data.review || !Array.isArray(data.lenses)) throw Error()
      setPlan(data)
    } catch {
      fail('아이디어를 불러오지 못했어요. 직접 작성하고 저장할 수 있어요.')
    } finally {
      window.clearTimeout(timer)
      setBusy(false)
    }
  }
  if (!plan)
    return (
      <div className="vb-ask">
        <button type="button" disabled={busy} onClick={ask}>
          <Sparkles />
          {busy ? '정리하고 있어요…' : '실천 아이디어 받기'}
        </button>
        <p>
          누르면 분야·상태와 연결한 기록의 십성, 타로 주제 분류, 검사 시점·선호 방향만 서버로 보내요. 사진과
          글은 보내지 않아요.
        </p>
        {error && <p role="alert">{error}</p>}
      </div>
    )
  const action = [plan.action, plan.combination].filter(Boolean).join(' ')
  return (
    <div className="vb-plan" aria-live="polite">
      <b>{plan.label}</b>
      <p>{plan.action}</p>
      {plan.combination && <p>{plan.combination}</p>}
      {plan.lenses.length > 0 && (
        <details>
          <summary>
            관점별 활용법
            <ChevronDown />
          </summary>
          {plan.lenses.map((l) => (
            <p key={l.source}>
              <em>{names[l.source]}</em> {l.text}
            </p>
          ))}
        </details>
      )}
      <p>
        <em>돌아볼 질문</em> {plan.review}
      </p>
      {goal.state !== 'done' && (
        <button type="button" onClick={() => apply(action)} disabled={goal.step === action}>
          <Check />
          {goal.step === action
            ? '적용했어요'
            : goal.step
              ? '이 제안으로 다음 행동 바꾸기'
              : '다음 행동에 넣기'}
        </button>
      )}
    </div>
  )
}

const themes = { stars: '별자리', peaks: '산과 호수', dawn: '노을', forest: '푸른 숲' }
export function Cover({ goal }: { goal: Goal }) {
  return goal.photo ? (
    <img src={goal.photo} alt="" className="vb-cover" />
  ) : (
    <div aria-hidden="true" className={'vb-cover vb-' + goal.theme} />
  )
}

export function VisionEditor({
  board,
  choices,
  initial,
  seed = {},
  close,
  commit,
  changeYear,
}: {
  board: Board
  choices: Choice[]
  initial?: Goal
  seed?: Links
  close: () => void
  commit: Commit
  changeYear: (year: number) => void
}) {
  const [target, setTarget] = useState(initial?.id ?? '')
  const [draft, change] = useState<Goal>(() => initial ?? newGoal(seed))
  const [note, setNote] = useState('')
  const [dirty, touch] = useState(false)
  const [error, fail] = useState('')
  const [saving, wait] = useState(false)
  const [loading, resize] = useState(false)
  const file = useRef<HTMLInputElement>(null)
  const fromResult = !initial && Object.keys(seed).length > 0
  const patch = (p: Partial<Goal>) => {
    touch(true)
    change((prev) => ({ ...prev, ...p }))
  }
  const canClose = () => !saving && !loading && (!dirty || confirm('저장하지 않은 변경을 닫을까요?'))
  async function submit(board: Board) {
    if (saving || loading) return
    wait(true)
    fail('')
    try {
      await commit(board)
    } catch (e) {
      fail((e as Error).message)
      wait(false)
    }
  }
  async function photo(image: File) {
    resize(true)
    fail('')
    try {
      patch({ photo: await reducePhoto(image) })
    } catch (e) {
      fail((e as Error).message)
    } finally {
      resize(false)
    }
  }
  return (
    <Modal
      title={fromResult ? '비전보드에 담기' : board.year + '년 · ' + (initial ? '목표와 기록' : '새 목표')}
      close={() => {
        if (canClose()) close()
      }}
    >
      <form
        className="vb-form"
        onSubmit={(e) => {
          e.preventDefault()
          if (!draft.title.trim()) {
            fail('목표 이름을 적어 주세요.')
            return
          }
          void submit(saveGoal(board, draft, note))
        }}
      >
        <fieldset disabled={saving || loading}>
          {fromResult && (
            <>
              <div className="vb-row">
                <label>
                  비전보드
                  <select
                    value={board.year}
                    onChange={(e) => {
                      if (canClose()) changeYear(+e.target.value)
                    }}
                  >
                    {Array.from({ length: 101 }, (_, i) => (
                      <option key={i} value={2000 + i}>
                        {2000 + i}년
                      </option>
                    ))}
                  </select>
                </label>
                <label>
                  담을 곳
                  <select
                    value={target}
                    onChange={(e) => {
                      if (!canClose()) return
                      const id = e.target.value
                      const found = board.goals.find((g) => g.id === id)
                      setTarget(id)
                      setNote('')
                      touch(false)
                      fail('')
                      change(found ? { ...found, links: { ...found.links, ...seed } } : newGoal(seed))
                    }}
                  >
                    <option value="">새 목표</option>
                    {board.goals.map((g) => (
                      <option key={g.id} value={g.id}>
                        {g.title}
                      </option>
                    ))}
                  </select>
                </label>
              </div>
              <p className="vb-hint">
                {kinds
                  .filter((k) => seed[k])
                  .map((k) => names[k] + ' · ' + seed[k]!.label)
                  .join(' / ')}
                {target && ' — 저장하면 같은 종류의 기존 연결을 바꿔요.'}
              </p>
            </>
          )}
          <label>
            목표 이름
            <input
              maxLength={70}
              required
              value={draft.title}
              placeholder="예) 내 그림으로 작은 전시 열기"
              onChange={(e) => patch({ title: e.target.value })}
            />
          </label>
          <div className="vb-row">
            <label>
              분야
              <select value={draft.area} onChange={(e) => patch({ area: e.target.value as Area })}>
                {Object.entries(areas).map(([k, name]) => (
                  <option key={k} value={k}>
                    {name}
                  </option>
                ))}
              </select>
            </label>
            <label>
              진행 상태
              <select
                value={draft.state}
                onChange={(e) => patch({ state: e.target.value as Goal['state'] })}
              >
                {Object.entries(states).map(([k, name]) => (
                  <option key={k} value={k}>
                    {name}
                  </option>
                ))}
              </select>
            </label>
          </div>
          <div className="vb-image-choices">
            <div className="vb-preview">
              <Cover goal={draft} />
            </div>
            <div>
              <div className="vb-swatches" role="group" aria-label="기본 배경">
                {Object.entries(themes).map(([key, name]) => (
                  <button
                    key={key}
                    type="button"
                    aria-label={name}
                    aria-pressed={!draft.photo && draft.theme === key}
                    className={'vb-' + key}
                    onClick={() => patch({ theme: key, photo: undefined })}
                  >
                    {!draft.photo && draft.theme === key && <Check />}
                  </button>
                ))}
              </div>
              <input
                hidden
                type="file"
                ref={file}
                accept="image/jpeg,image/png,image/webp,image/avif"
                onChange={(e) => {
                  const image = e.target.files?.[0]
                  e.target.value = ''
                  if (image) void photo(image)
                }}
              />
              <button type="button" onClick={() => file.current?.click()}>
                <ImagePlus />
                {loading ? '사진 준비 중…' : draft.photo ? '사진 바꾸기' : '내 사진 넣기'}
              </button>
            </div>
          </div>
          <label>
            이루고 싶은 장면
            <textarea
              rows={2}
              value={draft.why}
              maxLength={500}
              placeholder="어떤 모습이면 좋을까요?"
              onChange={(e) => patch({ why: e.target.value })}
            />
          </label>
          <label>
            다음 행동
            <textarea
              rows={2}
              maxLength={700}
              value={draft.step}
              placeholder="이번 주말에 그림 세 점 고르기"
              onChange={(e) => patch({ step: e.target.value })}
            />
          </label>
          <label>
            목표일 (선택)
            <input
              type="date"
              min={board.year + '-01-01'}
              max={board.year + '-12-31'}
              value={draft.due}
              onChange={(e) => patch({ due: e.target.value })}
            />
          </label>
          <details className="vb-related" open={fromResult || Object.keys(draft.links).length > 0}>
            <summary>
              사주 · MBTI · 타로 연결 {Object.keys(draft.links).length || ''}
              <ChevronDown />
            </summary>
            <SourcePicker
              choices={choices}
              links={draft.links}
              update={(links) => patch({ links })}
              step={draft.step}
              apply={(step) => patch({ step })}
            />
            <p>
              선택한 요약은 목표에 복사돼요. 원래 기록을 지워도 남으니 여기서 따로 연결을 해제해 주세요.
            </p>
          </details>
          <PlanIdeas
            goal={draft}
            key={JSON.stringify(planInput(draft))}
            apply={(step) => patch({ step })}
          />
          {(target || draft.state === 'done') && (
            <div className="vb-journal">
              <label>
                오늘의 기록
                <textarea
                  rows={2}
                  maxLength={500}
                  placeholder="해 보니 어땠나요? 남기고 싶은 변화나 생각을 적어요."
                  value={note}
                  onChange={(e) => {
                    setNote(e.target.value)
                    touch(true)
                  }}
                />
              </label>
              {draft.journal.map((n) => (
                <div key={n.at}>
                  <p>
                    <small>{dateKey(n.at)}</small>
                    {n.text}
                  </p>
                  <button
                    type="button"
                    aria-label="회고 삭제"
                    onClick={() => {
                      if (confirm('이 회고를 삭제할까요?'))
                        patch({ journal: draft.journal.filter((x) => x !== n) })
                    }}
                  >
                    <Trash2 />
                  </button>
                </div>
              ))}
            </div>
          )}
        </fieldset>
        <div className="vb-save">
          {error && <p role="alert">{error}</p>}
          <div className="vb-actions">
            {initial && (
              <button
                type="button"
                disabled={loading || saving}
                className="vb-delete"
                onClick={() => {
                  if (confirm('이 목표와 사진, 회고를 모두 삭제할까요?'))
                    void submit(removeGoal(board, draft.id))
                }}
              >
                <Trash2 />
                삭제
              </button>
            )}
            <button className="primary" disabled={loading || saving}>
              <Check />
              {saving ? '저장 중…' : target ? '변경 저장' : '목표 저장'}
            </button>
          </div>
        </div>
      </form>
    </Modal>
  )
}
