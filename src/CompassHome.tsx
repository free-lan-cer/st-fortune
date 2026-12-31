import { ArrowUpRight, BookOpen, CalendarDays, ChevronRight, Compass, Sparkles } from 'lucide-react'
import type { Board } from './vision'

export const sections = [
  { id: 'traits', title: '나의 기질', caption: '성향과 잠재력', icon: Compass },
  { id: 'potential', title: '나의 가능성', caption: '재능과 창작', icon: Sparkles },
  { id: 'timeline', title: '나의 시간', caption: '인생 타임라인', icon: CalendarDays },
  { id: 'vision', title: '나의 세계', caption: '기록과 비전보드', icon: BookOpen },
] as const
export type Section = (typeof sections)[number]['id']
export type Page = 'home' | 'saju' | 'mbti' | 'tarot' | Section
export function currentPage(): Page {
  const name = location.hash.slice(1)
  return (
    sections.find((s) => s.id === name)?.id ??
    (name === 'mbti' || name === 'saju' || name === 'tarot' ? name : 'home')
  )
}

function Starfield() {
  const patterns = [
    [
      [35, 116],
      [132, 79],
      [202, 136],
      [184, 192],
      [97, 175],
      [35, 116],
    ],
    [
      [184, 192],
      [250, 254],
      [309, 273],
      [375, 253],
    ],
    [
      [813, 97],
      [874, 127],
      [946, 98],
      [983, 131],
      [1034, 83],
    ],
    [
      [848, 348],
      [922, 298],
      [969, 315],
      [1010, 264],
      [1072, 278],
    ],
    [
      [82, 364],
      [141, 307],
      [197, 342],
      [205, 382],
    ],
  ]
  return (
    <svg className="sky-map" viewBox="0 0 1100 450" aria-hidden="true" preserveAspectRatio="xMidYMid slice">
      {Array.from({ length: 230 }, (_, i) => (
        <circle
          key={i}
          cx={((i + 13) * 327.21) % 1100}
          cy={((i + 18) ** 2 * 5.32) % 450}
          r={i % 19 === 0 ? 1.7 : i % 5 === 0 ? 1 : 0.63}
          fill={i % 4 ? '#e8efff' : '#fce3aa'}
          opacity={0.18 + (i % 7) * 0.08}
        />
      ))}
      {patterns.map((points, i) => (
        <g key={i}>
          <polyline
            points={points.map((p) => p.join(',')).join(' ')}
            stroke="#b8caed"
            strokeWidth=".65"
            opacity=".28"
            fill="none"
          />
          {points.map(([x, y], j) => (
            <g key={j} transform={'translate(' + x + ' ' + y + ')'}>
              {j === 1 && <path d="M0 -8 Q.6 0 7 0 Q.5 .5 0 8 Q-.5 0 -7 0 Q-.5 -.5 0 -8" fill="#ffe4b1" />}
              <circle r={j === 1 ? 2.2 : 1.6} fill={j === 1 ? '#ffefca' : '#becce0'} />
            </g>
          ))}
        </g>
      ))}
    </svg>
  )
}

function Dial() {
  return (
    <div className="sky-dial" role="group" aria-label="나를 알아가는 네 방향">
      <svg viewBox="-120 -120 240 240" className="sky-orbits" aria-hidden="true">
        <defs>
          <radialGradient id="sky-halo">
            <stop stopColor="#ffd180" stopOpacity=".28" />
            <stop offset=".53" stopColor="#bb9762" stopOpacity=".07" />
            <stop offset="1" stopColor="#797bce" stopOpacity="0" />
          </radialGradient>
          <linearGradient id="sky-gold" x2=".65" y2="1">
            <stop stopColor="#ffefc7" />
            <stop offset=".46" stopColor="#f5d196" />
            <stop offset="1" stopColor="#d4a96c" />
          </linearGradient>
        </defs>
        <circle r="120" fill="url(#sky-halo)" />
        <g stroke="#ead1a0" fill="none" strokeWidth=".7">
          <circle r="105" opacity=".46" />
          <circle r="98" opacity=".22" />
          <circle r="75" strokeDasharray="2 8" opacity=".7" />
          <path d="M0-105 105 0 0 105 -105 0Z" opacity=".8" />
          <path d="M0-98 98 0 0 98 -98 0Z" opacity=".24" />
          {Array.from({ length: 96 }, (_, i) => (
            <path
              key={i}
              d={'M0 -105v' + (i % 12 === 0 ? 8 : i % 4 === 0 ? 4 : 2)}
              transform={'rotate(' + i * 3.75 + ')'}
              opacity={i % 4 === 0 ? 0.8 : 0.34}
            />
          ))}
          <ellipse rx="113" ry="44" transform="rotate(-33)" opacity=".27" />
          <circle r="56" opacity=".2" />
        </g>
        {[0, 90, 180, 270].map((a) => (
          <g key={a} transform={'rotate(' + a + ')'} fill="#f6d597">
            <path d="M0 -112 4 -105 0 -98 -4 -105Z" />
            <circle cy="-75" r="1.7" />
            <circle cy="-94" r="2" transform="rotate(41)" />
            <path d="M0-34V-61" transform="rotate(45)" stroke="#f2ce8f" strokeWidth=".75" opacity=".66" />
          </g>
        ))}
        <g className="sky-star">
          <path
            d="M0-54C8-22 22-8 54 0 22 8 8 22 0 54 -8 22-22 8-54 0 -22-8-8-22 0-54"
            fill="url(#sky-gold)"
          />
          <path d="M0-54Q-1-14-54 0L0 0 54 0Q13 1 0 54Z" fill="#fff1ce" opacity=".45" />
        </g>
      </svg>
      <a className="sky-north" href="#saju">
        <b>사주</b>
        <span>타고난 구조</span>
      </a>
      <a className="sky-west" href="#mbti">
        <b>MBTI</b>
        <span>현재의 나</span>
      </a>
      <a className="sky-east" href="#tarot">
        <b>타로</b>
        <span>현재의 고민</span>
      </a>
      <a className="sky-south" href="#vision">
        <b>미래</b>
        <span>나의 방향</span>
      </a>
      <a className="sky-center" aria-label="나의 비전보드 열기" href="#vision" />
    </div>
  )
}
export function CompassHome({ board }: { board?: Board }) {
  const focus =
    board?.goals.find((g) => g.id === board.focus) ??
    board?.goals.find((g) => g.state === 'active') ??
    board?.goals[0]
  return (
    <div className="sky-home">
      <div className="sky-hero">
        <Starfield />
        <div className="sky-intro">
          <small>PERSONAL LIFE COMPASS</small>
          <h1>MY STAR</h1>
          <p>나를 이해하고, 나만의 미래를 설계하다.</p>
        </div>
        <Dial />
      </div>
      <div className="sky-links">
        {sections.map(({ id, title, caption, icon: Icon }) => (
          <a key={id} href={'#' + id}>
            <Icon />
            <ArrowUpRight className="sky-arrow" />
            <b>{title}</b>
            <span>{caption}</span>
          </a>
        ))}
      </div>
      {board && (focus || board.motto) && (
        <a className="sky-focus" href="#vision">
          <span>{board.year} · 비전보드</span>
          <b>{board.motto || focus?.title}</b>
          <ChevronRight />
        </a>
      )}
    </div>
  )
}
