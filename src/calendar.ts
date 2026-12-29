import Lunar from 'korean-lunar-calendar'
import terms from './terms.json' with { type: 'json' }

export const cities: Record<string, number> = {
  서울: 126.978,
  부산: 129.076,
  대구: 128.601,
  인천: 126.705,
  광주: 126.853,
  대전: 127.385,
  울산: 129.311,
  세종: 127.289,
  수원: 127.029,
  고양: 126.832,
  성남: 127.138,
  용인: 127.177,
  의정부: 127.033,
  부천: 126.767,
  안양: 126.957,
  남양주: 127.216,
  평택: 127.113,
  안산: 126.831,
  파주: 126.78,
  이천: 127.435,
  양평: 127.488,
  춘천: 127.73,
  원주: 127.92,
  강릉: 128.876,
  속초: 128.592,
  청주: 127.489,
  충주: 127.925,
  천안: 127.152,
  공주: 127.12,
  아산: 127.002,
  서산: 126.45,
  전주: 127.148,
  익산: 126.957,
  군산: 126.737,
  여수: 127.662,
  목포: 126.392,
  순천: 127.487,
  포항: 129.344,
  경주: 129.224,
  안동: 128.73,
  구미: 128.345,
  창원: 128.682,
  진주: 128.108,
  김해: 128.89,
  제주: 126.531,
  서귀포: 126.56,
  울릉: 130.905,
}
export type Birth = {
  name?: string
  year: string
  month: string
  day: string
  hour: string
  minute: string
  unknown: boolean
  sex: '남성' | '여성'
  city: string
  adjust: boolean
  calendar: '양력' | '음력' | '윤달'
  longitude: string
  lateZi: boolean
}
export const initial: Birth = {
  year: '',
  month: '',
  day: '',
  hour: '',
  minute: '',
  unknown: false,
  sex: '남성',
  city: '서울',
  adjust: true,
  calendar: '양력',
  longitude: '',
  lateZi: false,
}
export const stems = '甲乙丙丁戊己庚辛壬癸',
  branches = '子丑寅卯辰巳午未申酉戌亥'
const hangul = '갑을병정무기경신임계자축인묘진사오미신유술해'
export const korean = (s: string) =>
  [...s].map((c) => hangul[(stems + branches).indexOf(c)] ?? c).join('')
export const elements = '목화토금수'
const branchElements = [4, 2, 0, 0, 2, 1, 1, 2, 3, 3, 2, 4]
export const element = (c: string) =>
  stems.includes(c) ? Math.floor(stems.indexOf(c) / 2) : branchElements[branches.indexOf(c)]
const roots = [
  '癸',
  '己癸辛',
  '甲丙戊',
  '乙',
  '戊乙癸',
  '丙戊庚',
  '丁己',
  '己丁乙',
  '庚壬戊',
  '辛',
  '戊辛丁',
  '壬甲',
]
const gods = ['비견', '겁재', '식신', '상관', '편재', '정재', '편관', '정관', '편인', '정인']
const stages = '장생 목욕 관대 건록 제왕 쇠 병 사 묘 절 태 양'.split(' ')
const stars = '겁살 재살 천살 지살 년살 월살 망신살 장성살 반안살 역마살 육해살 화개살'.split(' ')
const termNames = '소한 입춘 경칩 청명 입하 망종 소서 입추 백로 한로 입동 대설'.split(' ')
const minute = 60000,
  dayMs = 86400000
const mod = (n: number, m: number) => ((n % m) + m) % m
export const pair = (n: number) => stems[mod(n, 10)] + branches[mod(n, 12)]
export const pad = (n: number) => String(n).padStart(2, '0')
export const dateText = (d: Date) =>
  [d.getUTCFullYear(), pad(d.getUTCMonth() + 1), pad(d.getUTCDate())].join('.')
export const timeText = (d: Date) => pad(d.getUTCHours()) + ':' + pad(d.getUTCMinutes())
const termTimes = terms.flat().map((s) => s * 1000)
export const annual = (year: number) => pair(year - 4)
export function monthly(year: number, month: number) {
  const y = month === 1 ? year - 1 : year
  const n = (y - 4) * 12 + 2 + mod(month - 2, 12)
  return pair(n)
}
export function god(base: string, target: string) {
  const a = stems.indexOf(base),
    b = stems.indexOf(target)
  return gods[mod(element(target) - element(base), 5) * 2 + Number(a % 2 !== b % 2)]
}
export function describe(day: string, p: string) {
  const s = stems.indexOf(day[0]),
    b = branches.indexOf(p[1])
  const first = [11, 6, 2, 9, 2, 9, 5, 0, 8, 3][s]
  const start = [5, 2, 11, 8][branches.indexOf(day[1]) % 4]
  return {
    p,
    upper: god(day[0], p[0]),
    lower: god(day[0], roots[b][0]),
    hidden: roots[b],
    stage: stages[mod((b - first) * (s % 2 ? -1 : 1), 12)],
    star: stars[mod(b - start, 12)],
  }
}
const seoul = new Intl.DateTimeFormat('en-GB', {
  timeZone: 'Asia/Seoul',
  hourCycle: 'h23',
  year: 'numeric',
  month: 'numeric',
  day: 'numeric',
  hour: 'numeric',
  minute: 'numeric',
  second: 'numeric',
})
function wallTime(instant: number) {
  const p = Object.fromEntries(seoul.formatToParts(instant).map((v) => [v.type, Number(v.value)]))
  return Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute, p.second)
}
// Recover possible instants on both sides of a historical clock change.
function instantOf(wall: number) {
  const offsets = new Set(
    [-1, 0, 1].map((delta) => {
      const instant = wall + delta * dayMs
      return wallTime(instant) - instant
    }),
  )
  const times = [...offsets]
    .map((offset) => wall - offset)
    .filter((t) => wallTime(t) === wall)
    .sort((a, b) => a - b)
  if (!times.length)
    throw Error('한국 시계 변경으로 존재하지 않는 시각이에요. 출생 시간을 다시 확인해 주세요.')
  return { instant: times[0], ambiguous: times.length > 1 }
}
function getDate(b: Birth) {
  const y = Number(b.year),
    m = Number(b.month),
    d = Number(b.day)
  if (!/^\d{4}$/.test(b.year) || y < 1900 || y > 2050)
    throw Error('출생 연도는 1900~2050년으로 입력해 주세요.')
  const cal = new Lunar()
  if (!m || !d || m > 12 || d > 31) throw Error('월과 일을 확인해 주세요.')
  const leap = b.calendar === '윤달'
  if (b.calendar === '양력') {
    if (!cal.setSolarDate(y, m, d)) throw Error('양력 날짜를 확인해 주세요.')
  } else if (
    !cal.setLunarDate(y, m, d, leap) ||
    Boolean(cal.getLunarCalendar().intercalation) !== leap
  ) {
    throw Error('음력 날짜와 윤달 여부를 확인해 주세요.')
  }
  const solar = cal.getSolarCalendar(),
    lunar = cal.getLunarCalendar()
  if (solar.year > 2050) throw Error('양력 2050년 12월 31일까지 지원해요.')
  return {
    date: Date.UTC(solar.year, solar.month - 1, solar.day),
    lunar:
      lunar.year +
      '.' +
      pad(lunar.month) +
      '.' +
      pad(lunar.day) +
      (lunar.intercalation ? ' (윤달)' : ''),
  }
}
function structure(day: string, month: string, visible: string) {
  const hidden = roots[branches.indexOf(month[1])]
  const exposed = [...hidden].find((c) => visible.includes(c))
  const stem = exposed || hidden[0]
  const ten = god(day[0], stem)
  const name =
    ten === '비견'
      ? '건록격'
      : ten === '겁재'
        ? stems.indexOf(day[0]) % 2 === 0
          ? '양인격'
          : '월겁격'
        : ten + '격'
  return {
    name,
    reason:
      '월지 ' +
      month[1] +
      '의 지장간 ' +
      hidden +
      ' 중 ' +
      (exposed ? '천간에 드러난 ' : '본기 ') +
      stem +
      ' 기준이에요. ' +
      day[0] +
      ' 일간에서 본 십성은 ' +
      ten +
      '입니다.',
  }
}
export function relations(chart: string[], labels = ['년', '월', '일', '시']) {
  const rows: string[] = []
  const rules: [number, string, string][] = [
    [0, '천간합', '甲己 乙庚 丙辛 丁壬 戊癸'],
    [1, '육합', '子丑 寅亥 卯戌 辰酉 巳申 午未'],
    [1, '충', '子午 丑未 寅申 卯酉 辰戌 巳亥'],
    [1, '해', '子未 丑午 寅巳 卯辰 申亥 酉戌'],
    [1, '파', '子酉 丑辰 寅亥 卯午 巳申 未戌'],
    [1, '형', '子卯 寅巳 巳申 申寅 丑戌 戌未 未丑 辰辰 午午 酉酉 亥亥'],
  ]
  chart.forEach((p, i) =>
    chart.slice(i + 1).forEach((q, j) => {
      for (const [k, type, sets] of rules)
        if (sets.includes(p[k] + q[k]) || sets.includes(q[k] + p[k]))
          rows.push(labels[i] + '·' + labels[i + j + 1] + ' ' + p[k] + q[k] + ' ' + type)
    }),
  )
  for (const t of ['申子辰', '亥卯未', '寅午戌', '巳酉丑'])
    if ([...t].every((c) => chart.some((p) => p[1] === c))) rows.push(t + ' 삼합')
  return rows
}
export function calculate(b: Birth) {
  const { date, lunar } = getDate(b)
  if (!b.unknown && (!b.hour || Number(b.hour) > 23 || Number(b.minute) > 59))
    throw Error('태어난 시각을 24시간제로 입력해 주세요.')
  const h = b.unknown ? 12 : Number(b.hour),
    m = b.unknown ? 0 : Number(b.minute)
  const wall = date + (h * 60 + m) * minute
  const { instant, ambiguous } = instantOf(wall)
  const lng = b.city === '직접 입력' ? Number(b.longitude) : cities[b.city]
  if (b.adjust && !(lng >= 124 && lng <= 132)) throw Error('한국 내 동경 124~132° 사이로 입력해 주세요.')
  const corrected = b.adjust ? Math.round((instant + lng * 4 * minute) / 1000) * 1000 : wall
  const clock = new Date(corrected)
  const idx = termTimes.findIndex((t) => t > instant) - 1
  const monthIndex = idx % 12
  const yr = 1899 + Math.floor(idx / 12)
  const y = annual(monthIndex === 0 ? yr - 1 : yr),
    mo = monthly(yr, monthIndex + 1)
  // 2000-01-07 is a 甲子 day.
  const dayIndex = Math.floor((corrected - Date.UTC(2000, 0, 7) + (b.lateZi ? 3600000 : 0)) / dayMs)
  const day = pair(dayIndex)
  const hour = pair(mod(dayIndex, 5) * 12 + (Math.floor((clock.getUTCHours() + 1) / 2) % 12))
  const chart = b.unknown ? [y, mo, day] : [y, mo, day, hour]
  const forward = (stems.indexOf(y[0]) % 2 === 0) === (b.sex === '남성')
  const pivot = idx + Number(forward)
  const ageMonths = Math.round((Math.abs(termTimes[pivot] - instant) / dayMs) * 4)
  const birthDate = new Date(date)
  const start = new Date(Date.UTC(birthDate.getUTCFullYear(), birthDate.getUTCMonth() + ageMonths, 1))
  start.setUTCDate(
    Math.min(
      birthDate.getUTCDate(),
      new Date(Date.UTC(start.getUTCFullYear(), start.getUTCMonth() + 1, 0)).getUTCDate(),
    ),
  )
  const traditionalAge = Math.max(1, Math.round(Math.abs(termTimes[pivot] - instant) / dayMs / 3))
  const luck = Array.from({ length: 10 }, (_, i) => {
    const offset = (i + 1) * (forward ? 1 : -1)
    const p =
      stems[mod(stems.indexOf(mo[0]) + offset, 10)] + branches[mod(branches.indexOf(mo[1]) + offset, 12)]
    return {
      ...describe(day, p),
      age: traditionalAge + 10 * i,
      year: birthDate.getUTCFullYear() + traditionalAge - 1 + 10 * i,
      elapsedYear: start.getUTCFullYear() + 10 * i,
    }
  })
  const boundary =
    b.unknown && [idx, idx + 1].some((i) => Math.floor(wallTime(termTimes[i]) / dayMs) === date / dayMs)
  return {
    solar: dateText(birthDate),
    lunar,
    clock: dateText(clock) + ' ' + timeText(clock),
    delta: Math.round((corrected - wall) / minute),
    ambiguous,
    boundary,
    chart,
    day,
    columns: chart.map((p) => describe(day, p)).reverse(),
    relations: relations(chart),
    counts: [...elements].map((_, i) => [...chart.join('')].filter((c) => element(c) === i).length),
    pattern: structure(day, mo, y[0] + mo[0] + (b.unknown ? '' : hour[0])),
    forward,
    ageMonths,
    luck,
    start: dateText(start),
    pivot: termNames[pivot % 12],
    pivotTime:
      dateText(new Date(wallTime(termTimes[pivot]))) +
      ' ' +
      timeText(new Date(wallTime(termTimes[pivot]))),
  }
}
export type Reading = ReturnType<typeof calculate>
