import { elements, element, describe, god, korean, relations, annual, type Reading } from './calendar.ts'

const names = ['년', '월', '일', '시']
const groups = ['비겁', '식상', '재성', '관성', '인성']
const directions = [
  '일간과 같은 기운으로 힘을 보태요',
  '표현과 생산에 힘을 써요',
  '일간이 다루고 관리하는 대상이에요',
  '기준과 책임으로 일간을 제어해요',
  '일간을 생해 힘을 공급해요',
]
const weights = [
  [10, 12],
  [12, 30],
  [0, 14],
  [10, 12],
]
const shares = [[1], [0.7, 0.3], [0.6, 0.3, 0.1]]
const seasons = [
  '봄 · 초봄의 한기가 남는 때',
  '봄 · 목기가 활발한 때',
  '늦봄 · 수분을 품은 진토',
  '초여름 · 열기가 오르는 때',
  '한여름 · 화기가 강한 때',
  '늦여름 · 열기를 머금은 미토',
  '초가을 · 금기가 시작되는 때',
  '가을 · 서늘하고 건조한 때',
  '늦가을 · 건조한 술토',
  '초겨울 · 수기가 강해지는 때',
  '한겨울 · 한기가 깊은 때',
  '늦겨울 · 냉습한 축토',
]
const tenThemes: Record<string, [string, string, string]> = {
  비견: ['자립', '내 기준으로 방향을 정하는 힘', '혼자 결정할 범위와 협력할 범위를 나눠 보세요.'],
  겁재: ['경쟁과 협업', '사람들과 자원과 역할을 나누는 힘', '공동 작업은 몫과 책임을 먼저 정해 두세요.'],
  식신: [
    '꾸준한 생산',
    '익숙한 기술을 다듬어 결과물을 만드는 힘',
    '반복해서 완성할 수 있는 작은 단위를 정해 보세요.',
  ],
  상관: [
    '변화와 표현',
    '기존 관행을 바꾸고 의견을 밖으로 드러내는 힘',
    '개선안을 작은 시도로 보여 주고 반응을 확인해 보세요.',
  ],
  편재: [
    '기회 탐색',
    '여러 가능성에 시간과 자원을 배분하는 힘',
    '여러 제안 중 감당할 수 있는 범위를 먼저 정해 보세요.',
  ],
  정재: [
    '축적과 관리',
    '꾸준히 쌓이는 성과를 관리하는 힘',
    '유지에 드는 시간과 남는 성과를 함께 기록해 보세요.',
  ],
  편관: [
    '도전과 긴장',
    '압박 속에서 결단하고 한계를 시험하는 힘',
    '책임이 늘 때는 권한과 회복 시간도 함께 확인하세요.',
  ],
  정관: [
    '역할과 신뢰',
    '조직과 약속 안에서 역할을 맡는 힘',
    '기대하는 결과와 맡은 역할의 경계를 명확히 하세요.',
  ],
  편인: [
    '탐구와 재해석',
    '익숙하지 않은 관점에서 해법을 찾는 힘',
    '새롭게 배운 내용을 실제 사례 한 가지에 적용해 보세요.',
  ],
  정인: [
    '학습과 회복',
    '체계적으로 배우고 도움을 받아 기반을 다지는 힘',
    '배운 내용을 정리하고 필요한 도움을 구체적으로 요청해 보세요.',
  ],
}
export function analyze(r: Reading) {
  const dm = r.day[0],
    me = element(dm),
    month = r.chart[1]
  const role = (c: string) => (element(c) - me + 5) % 5
  const symbol = (offset: number) => elements[(me + offset) % 5]
  const pillars = r.chart.map((p, i) => {
    const { hidden, upper, lower } = describe(r.day, p)
    const parts = [...hidden].map((c, j) => ({
      c,
      god: god(dm, c),
      ratio: shares[hidden.length - 1][j],
      visible: r.chart.some((other, k) => k !== 2 && other[0] === c),
      root: role(c) === 0,
    }))
    return { name: names[i], p, upper, lower, parts }
  })
  function tally(strongMonth: boolean) {
    const values = [0, 0, 0, 0, 0]
    pillars.forEach(({ p, parts }, i) => {
      values[role(p[0])] += weights[i][0]
      const weight = i === 1 && !strongMonth ? 12 : weights[i][1]
      parts.forEach((part) => (values[role(part.c)] += weight * part.ratio))
    })
    const sum = values.reduce((a, b) => a + b)
    const support = Math.round((100 * (values[0] + values[4])) / sum)
    const level =
      support < 35
        ? '신약'
        : support < 45
          ? '신약 쪽'
          : support <= 55
            ? '중화권'
            : support <= 65
              ? '신강 쪽'
              : '신강'
    return { values: values.map((n) => (n * 100) / sum), support, level }
  }
  const base = tally(true),
    alt = tally(false)
  const roots = pillars.flatMap(({ name, p, parts }) =>
    parts
      .filter((x) => x.root)
      .map((x) => name + '지 ' + p[1] + ' 속 ' + x.c + (x.c === dm ? ' (같은 천간)' : '')),
  )
  const help = pillars
    .filter(({ p }, i) => i !== 2 && [0, 4].includes(role(p[0])))
    .map((v) => v.name + '간 ' + v.p[0] + '(' + v.upper + ')')
  const seasonal = role(month[1])
  const monthText = `${month}월 · 월지 ${month[1]}의 본기 ${pillars[1].parts[0].c}(${pillars[1].lower}) · ${directions[seasonal]}. 월간 ${month[0]}(${pillars[1].upper}) · ${directions[role(month[0])]}.`
  const rootText = roots.length
    ? '통근 · ' + roots.join(', ')
    : '통근 · 지장간에 일간과 같은 오행이 없어요.'
  const helpText = '천간 지원 · ' + (help.join(', ') || '일간 외에 비겁·인성이 없어요.')
  const largest = (indexes: number[]) =>
    indexes.reduce((a, b) => (base.values[b] > base.values[a] ? b : a))
  const burden = largest([1, 2, 3]),
    support = largest([0, 4])
  const weak = base.support < 45,
    strong = base.support > 55
  const priority = weak
    ? burden === 2
      ? 0
      : 4
    : strong
      ? base.values[4] > base.values[0]
        ? 2
        : 1
      : null
  const balance = weak
    ? `${groups[burden]}의 비중이 커요. ` +
      (priority === 0
        ? `비겁(${symbol(0)})으로 재성을 감당할 바탕을 보태고 인성(${symbol(4)})으로 생조하는 방향을 살펴요.`
        : `인성(${symbol(4)})으로 ${burden === 3 ? '관성의 압력을 받아 일간으로 이어 주고' : '과한 설기를 조절하고'} 비겁(${symbol(0)})으로 힘을 나눠요.`)
    : strong
      ? `${groups[support]}의 비중이 커요. ` +
        (priority === 2
          ? `재성(${symbol(2)})으로 인성을 조절하고 식상(${symbol(1)})으로 힘을 풀어내는 방향이에요.`
          : `식상(${symbol(1)})으로 힘을 풀어 재성(${symbol(2)})으로 연결하는 방향이에요.`)
      : '돕는 힘과 쓰는 힘이 비슷해요. 한 오행을 고정하기보다 운에서 강해지는 쪽과 계절을 함께 살펴요.'
  const season = '寅卯辰巳午未申酉戌亥子丑'.indexOf(month[1])
  const value = (i: number) => base.values[(i - me + 5) % 5]
  const branches = r.chart.map((p) => p[1])
  const wet = branches.filter((c) => '辰丑'.includes(c)),
    dry = branches.filter((c) => '未戌'.includes(c))
  const heat = [-1, 0, 0, 2, 3, 2, 1, 0, -1, -2, -3, -2][season] + (value(1) - value(4)) / 15
  const damp =
    [0, 0, 1, 0, -1, -2, -1, -2, -2, 1, 1, 2][season] +
    (value(4) - value(1)) / 20 +
    (wet.length - dry.length) * 0.6
  const climate = `${seasons[season]} · ${heat <= -1 ? '한기 우세' : heat >= 1 ? '열기 우세' : '한열 균형'} / ${damp <= -1 ? '건조' : damp >= 1 ? '습윤' : '조습 균형'}`
  const needs = [
    heat <= -1 ? '화(火)로 온기 보충' : heat >= 1 ? '수(水)로 열기 완화' : '',
    damp <= -1 ? '수(水)로 윤택하게' : damp >= 1 ? '화(火)로 습기 완화' : '',
  ].filter(Boolean)
  const climateText =
    `지장간을 반영한 화 ${Math.round(value(1))}% · 수 ${Math.round(value(4))}%. 습토 ${wet.join('·') || '없음'}, 조토 ${dry.join('·') || '없음'}. ` +
    (needs.length ? needs.join(' · ') + '.' : '한난조습에서 뚜렷한 보완 방향은 없어요.') +
    (weak && needs.some((n) => [1, 2, 3].includes((elements.indexOf(n[0]) - me + 5) % 5))
      ? ' 조후에 필요한 기운도 일간에는 부담이 될 수 있어 생조가 충분한지 함께 봐요.'
      : '')
  const geok = [
    '비겁의 힘이 식상을 거쳐 재성으로 이어지는지, 관성이 경쟁을 조절하는지 살펴요.',
    '식상생재의 흐름과 인성이 표현을 지나치게 누르는지 살펴요.',
    '식상이 재성을 생하는지, 일간이 그 재성을 감당할 뿌리가 있는지 살펴요.',
    '관인상생의 연결과 식상이 관성을 어떻게 제어하는지 살펴요.',
    '관성이 인성을 생하는지, 재성이 인성의 작용을 과하게 제한하는지 살펴요.',
  ][role(pillars[1].parts.find((x) => x.visible)?.c ?? pillars[1].parts[0].c)]
  const overview = `${base.level} · 비겁·인성 ${base.support}% / 식상·재성·관성 ${100 - base.support}%`
  const candidate = priority === null ? '유보' : symbol(priority) + '(' + groups[priority] + ')'
  const summary = [
    overview,
    monthText,
    rootText,
    helpText,
    '억부용신 후보 ' + candidate + ' · ' + balance,
    climate,
    climateText,
    r.pattern.name + ' · ' + geok,
  ]
  return {
    pillars,
    base,
    alt,
    monthText,
    rootText,
    helpText,
    balance,
    candidate,
    climate,
    climateText,
    geok,
    summary,
    bars: groups.map((name, i) => ({ name, idx: (me + i) % 5, value: base.values[i] })),
  }
}

export function period(r: Reading, p: string, decade?: string) {
  const info = describe(r.day, p)
  const top = tenThemes[info.upper],
    bottom = tenThemes[info.lower]
  const others = decade ? [...r.chart, decade] : r.chart
  const hits = others.flatMap((q, i) => {
    const label = i === r.chart.length ? '대운' : names[i] + '주'
    const pairs = relations([q, p], [label, '운'])
    if (q === p) pairs.push(label + ' ' + q + ' 반복')
    else if (q[1] === p[1]) pairs.push(label + ' ' + q[1] + ' 반복')
    return pairs
  })
  const before = relations(others)
  for (const rel of relations([...others, p]))
    if (rel.endsWith('삼합') && !before.includes(rel)) hits.push(rel)
  const title = `${p} (${korean(p)}) · ${top[0]}${info.upper === info.lower ? '의 반복' : ' · ' + bottom[0]}`
  const text = `천간 ${p[0]}(${info.upper}) · ${top[1]}. 지지 ${p[1]}(${info.lower}) · ${bottom[1]}.`
  const link = decade
    ? `대운의 주제는 ‘${tenThemes[describe(r.day, decade).upper][0]}’, 올해의 초점은 ‘${top[0]}’입니다. `
    : ''
  const axis = (element(p[0]) - element(r.day[0]) + 5) % 5
  const other = (element(p[1]) - element(r.day[0]) + 5) % 5
  const flow = (other - axis + 5) % 5
  const bridge = [
    '같은 오행이 겹쳐 한 주제가 두드러져요.',
    groups[axis] + '에서 ' + groups[other] + ' 쪽으로 힘이 이어져요.',
    groups[axis] + '의 작용이 ' + groups[other] + ' 쪽을 조절해요.',
    groups[other] + '의 조건이 ' + groups[axis] + '의 표현에 제약을 줄 수 있어요.',
    groups[other] + '의 기반이 ' + groups[axis] + '의 작용을 뒷받침해요.',
  ][flow]
  const focus = link + bridge + ' ' + bottom[2]
  const detail = `지장간 ${[...info.hidden].map((c) => c + ' ' + god(r.day[0], c)).join(' · ')} / ${info.stage} · ${info.star}`
  return { title, text, focus, hits, detail }
}
export function forecast(r: Reading, ages: number[], year: number) {
  const index = ages.findIndex((start) => year >= start && year < start + 10)
  const p = r.luck[index]?.p
  const decade = p ? period(r, p) : null
  const yearly = period(r, annual(year), p)
  const range = decade ? ages[index] + '~' + (ages[index] + 9) + '년 대운' : '표시된 대운 범위 밖'
  const lines = (v: ReturnType<typeof period>) =>
    [v.title, v.text, v.detail, v.hits.join(', '), v.focus].filter(Boolean)
  return {
    decade,
    yearly,
    range,
    summary: [range, ...(decade ? lines(decade) : []), year + '년 세운', ...lines(yearly)],
  }
}
