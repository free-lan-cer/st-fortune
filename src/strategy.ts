import { annual, describe, monthly, relations, type Reading } from './calendar.ts'
import { currentWindow, payload, type Report, type Selection } from './reading.ts'

type Direction = {
  headline: string
  summary: string
  advantage: string
  risk: string
  month: string
  year: string
  check: string
}

const directions: Record<string, Direction> = {
  비견: {
    headline: '내가 결정할 수 있는 일을 늘려 봐요',
    summary: '스스로 결정',
    advantage: '일의 순서와 방법을 직접 정할 수 있을 때 강점을 살리기 좋아요.',
    risk: '혼자 해결하려다 검토받을 기회를 놓치면 일을 두 번 하게 돼요.',
    month: '자꾸 미뤄지는 일 하나를 골라 내가 바로 정할 부분과 허락이 필요한 부분을 나눠요.',
    year: '직접 책임질 일 하나를 정하고 일정과 방법을 스스로 조정할 수 있는지 먼저 물어봐요.',
    check: '결정은 빨라졌는데 수정이 늘었다면 중간에 한 번 검토를 받아요.',
  },
  겁재: {
    headline: '같이 할 사람과 각자의 몫을 먼저 정해요',
    summary: '협업과 분담',
    advantage: '서로 다른 기술이나 인맥을 가진 사람과 일을 나눠 맡기 좋아요.',
    risk: '친한 사이라도 비용과 보상을 정하지 않으면 한 사람이 더 많이 떠안을 수 있어요.',
    month: '함께하는 일정 하나를 골라 누가 언제까지 어디까지 맡는지 메시지로 남겨요.',
    year: '오래 함께하기 전에 작은 일 한 건을 나눠 맡고, 끝난 뒤 각자 들인 시간과 얻은 것을 비교해요.',
    check: '약속을 지키고 부담도 고르게 나눴다면 다음 일을 함께해 볼 만해요.',
  },
  식신: {
    headline: '잘하던 일 하나를 끝까지 완성해 봐요',
    summary: '완성과 꾸준함',
    advantage: '익숙한 기술을 살려 다른 사람이 바로 써 볼 수 있는 결과물을 만들기 좋아요.',
    risk: '더 잘하고 싶어서 수정을 반복하면 정작 보여 줄 시기를 놓치기 쉬워요.',
    month: '끝내지 못한 일 하나를 골라 꼭 필요한 부분만 남기고 완료할 날짜를 잡아요.',
    year: '잘하는 일 하나를 골라 한 달 안에 첫 결과를 보여줘요. 반응이 있던 부분을 다음에 다듬어요.',
    check: '다시 찾는 사람이 있고 내 생활에도 무리가 없다면 정기적으로 이어가 봐요.',
  },
  상관: {
    headline: '불편했던 방식을 직접 바꿔 보여줘요',
    summary: '개선과 제안',
    advantage: '자주 생기는 문제를 찾아 새 방법을 제안하거나 내 생각을 글과 말로 알리기 좋아요.',
    risk: '불편한 점만 먼저 말하면 개선 제안이 상대에 대한 비판으로 들릴 수 있어요.',
    month: '두 번 이상 번거로웠던 일에 새 방법을 한 번 써 보고 전과 달라진 점을 보여줘요.',
    year: '바꾸고 싶은 일 하나를 골라 기존 방식과 새 방식을 둘 다 시험해요. 시간과 실수가 얼마나 줄었는지 기록해요.',
    check: '다른 사람도 같은 방법을 쉽게 쓸 수 있다면 적용 범위를 넓혀 봐요.',
  },
  편재: {
    headline: '새 제안은 작게 시험하고 남는 걸 따져봐요',
    summary: '새 기회 선별',
    advantage: '새 일감이나 부업을 짧게 경험하면서 돈을 내고 다시 찾는 사람이 있는지 보기 좋아요.',
    risk: '제안이 많아도 준비비와 수정 시간이 늘어나면 손에 남는 돈은 적을 수 있어요.',
    month: '눈에 들어온 제안 하나만 골라 준비 시간, 비용, 받을 돈을 한 줄씩 적어 봐요.',
    year: '새 일은 한 건씩 맡아 봐요. 끝나면 받은 돈에서 비용을 빼고 준비와 수정에 쓴 시간까지 합쳐요.',
    check: '같은 조건으로 한 번 더 하고 싶은지, 실제로 다시 요청이 왔는지 살펴봐요.',
  },
  정재: {
    headline: '꾸준히 남는 돈과 시간을 확보해요',
    summary: '수입과 지출 정리',
    advantage: '정기적으로 들어오는 일이나 반복 지출을 정리해 생활을 안정시키기 좋아요.',
    risk: '눈앞의 작은 비용을 아끼려다 매주 많은 시간을 쓰게 될 수 있어요.',
    month: '최근 한 달의 정기 결제를 훑고 거의 쓰지 않은 항목과 시간을 많이 아껴 준 항목을 찾아요.',
    year: '매달 들어오는 돈과 고정비를 같은 달력에 표시해요. 여유가 적은 달부터 조정할 지출을 골라요.',
    check: '두세 달 뒤 실제로 남는 돈과 여가가 함께 늘었는지 확인해요.',
  },
  편관: {
    headline: '급한 일은 우선순위와 지원부터 정해요',
    summary: '부담 줄이기',
    advantage: '문제가 뚜렷하고 기한이 짧은 일을 골라 해결 능력을 보여주기 좋아요.',
    risk: '다른 사람의 급한 일까지 받으면 내 일정과 쉬는 시간이 먼저 밀려요.',
    month: '기한이 겹친 일 두 개를 적고 의뢰한 사람과 무엇을 먼저 끝낼지 정해요.',
    year: '어려운 일을 맡을 때는 조정할 일정과 도와줄 사람부터 확인해요. 바쁜 기간 뒤에 쉴 날도 남겨 둬요.',
    check: '야근이나 일정 변경이 계속된다면 맡은 범위를 다시 협의해요.',
  },
  정관: {
    headline: '맡은 역할을 분명히 해서 신뢰를 쌓아요',
    summary: '역할과 신뢰',
    advantage: '평가 기준이 분명한 자리에서 약속을 지킨 기록을 보여주기 좋아요.',
    risk: '책임은 늘어나는데 결정할 권한이 그대로라면 작은 일도 자주 막힐 수 있어요.',
    month: '말로 정한 약속 하나를 골라 담당자, 마감일, 어디까지 하면 끝인지 글로 남겨요.',
    year: '새 역할을 제안받으면 첫 세 달에 기대하는 결과를 묻고, 내가 직접 바꿀 수 있는 조건을 확인해요.',
    check: '한 달 뒤 실제로 맡은 일과 처음 합의한 범위가 같은지 대조해요.',
  },
  편인: {
    headline: '막혀 있던 문제를 다른 방법으로 풀어봐요',
    summary: '탐색과 실험',
    advantage: '혼자 깊게 파고들거나 다른 분야에서 해법을 빌려오기 좋아요.',
    risk: '자료를 계속 바꾸며 찾다 보면 처음 궁금했던 질문이 흐려질 수 있어요.',
    month: '궁금한 것 하나를 질문으로 쓰고 서로 다른 사례 두 개에서 공통점을 찾아봐요.',
    year: '오래 고민해 온 문제 하나에 낯선 방법을 써 봐요. 한 달 뒤 기존 방식과 결과를 비교해요.',
    check: '새 방법이 더 복잡하고 효과가 비슷하면 필요한 부분만 가져와요.',
  },
  정인: {
    headline: '배운 것을 실제로 써 보며 다음 일을 준비해요',
    summary: '배움과 재정비',
    advantage: '경험자의 조언을 받거나 기초를 다시 익혀 부족했던 부분을 채우기 좋아요.',
    risk: '준비가 다 끝나야 한다고 생각하면 실제로 시도하는 날이 계속 늦어져요.',
    month: '혼자 막힌 부분을 질문 하나로 정리해 경험자에게 물어보고 답을 바로 적용해요.',
    year: '맡고 싶은 일에 필요한 기술 하나를 정해요. 공부한 뒤에는 도움 없이 해볼 작은 과제를 잡아요.',
    check: '혼자 다시 해낼 수 있다면 다음 단계로 넘어가고, 막힌 부분만 다시 배워요.',
  },
}

// The stem suggests a priority, the branch suggests the conditions around it.
const pairings: Record<string, string> = {
  식신편재: '해 오던 일을 작은 상품이나 서비스로 만들어 실제 수요를 확인하기 좋아요.',
  식신정재: '잘하는 일을 정해진 분량으로 꾸준히 제공하면 단골이나 반복 의뢰를 만들 기회가 있어요.',
  상관식신: '고치고 싶던 점을 직접 손본 뒤, 전보다 얼마나 편해졌는지 보여주기 좋아요.',
  상관정관: '기존 규칙을 지키면서 불필요한 단계를 줄이는 제안을 해 볼 만해요.',
  식신편관: '까다로운 요청을 익숙한 기술로 해결하고, 다음에도 쓸 수 있게 과정을 남기기 좋아요.',
  정관정인: '새 역할을 맡으면서 필요한 교육이나 인수인계를 함께 요청하기 좋아요.',
  편관정인: '혼자 막히던 문제를 경험자에게 구체적으로 물어 일을 풀어가기 좋아요.',
  편재겁재: '파트너와 고객을 소개해 주거나 부족한 기술을 서로 보완하는 협업을 시험하기 좋아요.',
  겁재정재: '한 사람이 떠맡던 고정 비용을 여럿이 쓰는 만큼 나눌 방법을 찾기 좋아요.',
  정인식신: '배운 내용을 처음 접하는 사람도 따라 할 수 있게 정리하면서 실력을 확인하기 좋아요.',
}

// Same month pillar as the API profile. Keep examples visible while the detailed reading loads.
const talents: Record<string, [string, string]> = {
  비견: ['스스로 결정하는 힘', '작업 순서부터 마감까지 직접 정하고 책임지는 일'],
  겁재: ['사람을 모으는 힘', '함께할 사람을 찾고 잘하는 일에 맞춰 역할을 나누는 일'],
  식신: ['끝까지 다듬는 끈기', '작품을 완성하거나 익숙한 기술을 단계별로 가르치는 일'],
  상관: ['불편한 점을 찾는 눈', '복잡한 절차를 줄이거나 새 방법을 제안하는 일'],
  편재: ['새 기회를 알아보는 눈', '여러 제안을 비교하고 알맞은 사람과 예산을 찾는 일'],
  정재: ['꼼꼼한 관리', '예산과 일정을 짜고 빠진 부분을 챙기는 일'],
  편관: ['어려운 문제에 집중하는 힘', '갑자기 문제가 생겼을 때 급한 일부터 가려 해결하는 일'],
  정관: ['약속을 지키는 태도', '여러 사람이 함께 지킬 기준을 정하고 조율하는 일'],
  편인: ['남다른 시각', '특이한 사례를 조사해 놓친 원인을 찾아내는 일'],
  정인: ['차근차근 정리하는 힘', '경험을 글로 남기거나 처음 배우는 사람에게 설명하는 일'],
}

export function profileSummary(r: Reading) {
  const { upper, lower } = describe(r.day, r.chart[1])
  const [strength, work] = talents[lower]
  return { strength: upper === lower ? strength : strength + ' · ' + talents[upper][0], work }
}

// Show the selected period's question even if a broader pattern keeps the same API advice.
const questions: Record<string, Record<string, string>> = {
  비견: {
    work: '내 방식대로 해 볼 일은 뭘까요?',
    money: '내가 바로 줄일 수 있는 비용은?',
    love: '내가 원하는 만남을 말하고 있나요?',
    docs: '내가 직접 결정할 수 있는 범위는?',
    pace: '혼자 쓸 시간이 얼마나 남나요?',
  },
  겁재: {
    work: '누구와 나누면 일이 더 잘될까요?',
    money: '함께 쓴 돈을 어떻게 나눌까요?',
    love: '한쪽만 약속을 잡고 있진 않나요?',
    docs: '각자 맡을 몫을 글로 남겼나요?',
    pace: '모임 뒤에도 쉴 여유가 있나요?',
  },
  식신: {
    work: '지금 끝내서 보여 줄 수 있는 일은?',
    money: '다시 맡아도 남는 일이 뭘까요?',
    love: '함께 즐길 일상이 있나요?',
    docs: '어디까지 마치면 완료인가요?',
    pace: '매주 무리 없이 반복할 수 있나요?',
  },
  상관: {
    work: '불편했던 절차를 바꿔 볼까요?',
    money: '시간과 비용을 함께 줄일 방법은?',
    love: '불만을 구체적인 부탁으로 바꿔 볼까요?',
    docs: '바꾸고 싶은 조건을 말했나요?',
    pace: '일상에서 덜어낼 일은 뭘까요?',
  },
  편재: {
    work: '새 제안에 시간을 써 볼 만할까요?',
    money: '준비 비용을 빼면 얼마나 남나요?',
    love: '새로운 만남에 쓸 여유가 있나요?',
    docs: '중간에 그만두면 어떤 비용이 들까요?',
    pace: '새 일과 기존 일정을 병행할 수 있나요?',
  },
  정재: {
    work: '꾸준히 맡고 싶은 업무는 뭘까요?',
    money: '매달 남는 돈이 일정한가요?',
    love: '서로 편한 만남의 간격은?',
    docs: '갱신 날짜와 금액을 확인했나요?',
    pace: '꾸준히 지킬 생활 습관 하나는?',
  },
  편관: {
    work: '마감이 겹치면 무엇부터 할까요?',
    money: '갑자기 돈이 필요하면 무엇을 미룰까요?',
    love: '상대의 속도에 무리해서 맞추고 있나요?',
    docs: '기한을 못 맞추면 어떻게 되나요?',
    pace: '바쁜 날에도 지킬 휴식 시간은?',
  },
  정관: {
    work: '책임만큼 결정권도 늘어나나요?',
    money: '꼭 내야 할 돈과 날짜가 분명한가요?',
    love: '두 사람이 기대하는 관계가 같나요?',
    docs: '말로 들은 조건이 그대로 적혀 있나요?',
    pace: '다른 사람의 부탁을 어디까지 받을까요?',
  },
  편인: {
    work: '막히던 일을 다르게 풀어 볼까요?',
    money: '미처 세지 않은 비용은 없나요?',
    love: '짐작한 마음과 실제로 들은 말이 같나요?',
    docs: '예외 조건을 놓치지 않았나요?',
    pace: '혼자 몰입한 뒤 기운이 돌아오나요?',
  },
  정인: {
    work: '누구에게 무엇을 배우면 좋을까요?',
    money: '배우는 데 쓴 돈을 잘 활용했나요?',
    love: '원하는 도움을 구체적으로 말했나요?',
    docs: '어떤 자료를 더 확인하면 좋을까요?',
    pace: '쉬고 나면 다시 집중할 수 있나요?',
  },
}

export function topicQuestion(day: string, selected: Selection, key: string) {
  return questions[describe(day, activePillar(selected)).upper]?.[key]
}

export function quickPeriods(now = Date.now()) {
  const current = currentWindow(now)
  const year = new Date(now + 9 * 3600_000).getUTCFullYear()
  return [
    { label: '지금', selection: current },
    { label: '올해', selection: { year, month: null } },
    { label: '내년', selection: { year: year + 1, month: null } },
  ].filter(({ selection }) => selection.year >= 1900 && selection.year <= 2162)
}

function activePillar(s: Selection) {
  return s.month ? monthly(s.year + Number(s.month === 1), s.month) : annual(s.year)
}

export function periodPreview(day: string, selected: Selection) {
  return directions[describe(day, activePillar(selected)).upper].summary
}

export function strategy(r: Reading, ages: number[], s: Selection, report?: Report) {
  const pillar = activePillar(s)
  const { upper, lower } = describe(r.day, pillar)
  const main = directions[upper]
  const { decade } = payload(r, ages, s)
  const backdrop = s.month ? annual(s.year) : decade
  const background = backdrop ? describe(r.day, backdrop).upper : null
  const bases = [...r.chart, ...(decade ? [decade] : []), ...(s.month ? [annual(s.year)] : [])]
  const labels = ['년주', '월주', '일주', '시주'].slice(0, r.chart.length)
  if (decade) labels.push('대운')
  if (s.month) labels.push('세운')
  const scope = s.month ? '월운' : '세운'
  const timing = report?.timing?.scope === scope ? report.timing : undefined
  const currentLinks = report?.relations?.filter((link) => link.scope === scope)
  const hits =
    currentLinks?.map((link) => link.label) ??
    bases.flatMap((q, i) => relations([q, pillar], [labels[i], scope]))
  const tension = hits.some((hit) => / (충|형|해|파)$/.test(hit))
  const joint = hits.some((hit) => / (천간합|육합)$/.test(hit))
  const repeat = bases.some((p) => p[1] === pillar[1])
  // A named conflict takes priority over a broad caution about the period.
  const strainedAt = (where: string) =>
    currentLinks?.some(
      (link) =>
        (link.positions ?? link.label.split(' ')[0].split('·')).includes(where) &&
        ['충', '형', '파', '해', '천간충'].includes(link.kind),
    ) ?? hits.some((hit) => hit.startsWith(where) && / (충|형|파|해)$/.test(hit))
  let risk = main.risk
  if (strainedAt('월주'))
    risk = '일정이나 담당자가 바뀌면 기존 약속과 새 요청이 겹쳐서 내 몫이 늘 수 있어요.'
  else if (strainedAt('일주'))
    risk = '새 일정에 맞추다 보면 가까운 사람과의 약속이나 내 휴식이 자꾸 밀릴 수 있어요.'
  else if (strainedAt('시주'))
    risk = '당장 급한 일에 시간을 다 쓰면 오래 준비하던 계획을 미루게 될 수 있어요.'
  else if (strainedAt('대운') || strainedAt('세운'))
    risk =
      '당장 끌리는 제안이 오래 준비한 계획과 맞는지 살펴요. 두 가지를 다 맡으면 일정이 빠듯해질 수 있어요.'
  else if (joint && upper !== lower) risk = directions[lower].risk
  let check = main.check
  if (tension && joint)
    check =
      '서로 뜻이 맞아도 일정이나 비용은 다르게 생각할 수 있어요. 시작 전에 변경할 수 있는 조건까지 맞춰요.'
  else if (tension)
    check =
      '예정이 바뀌어도 감당할 수 있게 기한에 여유를 둬요. 같은 문제가 두 번 생기면 약속을 다시 조정해요.'
  else if (joint) check = '함께할 제안이 들어오면 작은 약속 한 번을 서로 지키는지 보고 다음 단계를 정해요.'
  else if (repeat) check = '비슷한 상황을 전에 겪었다면 그때 잘됐던 일과 힘들었던 일을 하나씩 떠올려 봐요.'
  const context = background && directions[background].summary
  const state = report?.timeline?.at(-1)?.state
  const base = report?.timeline?.[0]?.state
  let pace = ''
  if (state && base) {
    if (state.climate === '열기 · 건조') pace = '한 가지에 몰입했다면 새 일을 받기 전에 쉬는 날을 남겨요.'
    else if (state.climate === '한기 · 습윤')
      pace = '준비가 길어지면 시작이 늦어져요. 10분 안에 해볼 수 있는 일부터 바로 해봐요.'
    else if (state.support < 45 || state.support <= base.support - 5)
      pace = '할 일이 늘면 쉽게 지칠 수 있어요. 하나를 더 맡기 전에 기존 일정 하나를 비워요.'
    else if (state.support >= 55)
      pace = '혼자 준비한 것을 밖으로 꺼내 보기 좋아요. 초안을 보여주고 가장 먼저 고칠 점을 물어봐요.'
    else pace = '무리 없이 반복할 수 있는지 확인해요. 첫 시도 뒤 다음 날까지 피곤하면 분량을 줄여요.'
  }
  const personalJoin = hits.some((hit) => hit.startsWith('일주') && / (천간합|육합)$/.test(hit))
  if (strainedAt('월주') && !joint)
    check = '일하는 방식이 바뀔 때는 예전 약속이 어디까지 유효한지 먼저 물어봐요.'
  else if (strainedAt('일주') && !joint)
    check = '새 일정이 내 생활과 부딪히기 쉬워요. 가까운 사람과 이미 잡아 둔 약속부터 확인해요.'
  else if (personalJoin && !tension)
    check = '누군가와 함께할 때는 서로 편한 시간과 원하는 만남의 빈도부터 맞춰 봐요.'
  return {
    headline: main.headline,
    advantage: pairings[upper + lower] ?? main.advantage,
    risk: timing?.caution || risk,
    action: timing?.action || (s.month ? main.month : main.year),
    mode: timing?.mode,
    check: timing?.check ?? check,
    followUp: main.check,
    pace: timing?.explanation ?? pace,
    context:
      context &&
      (background === upper
        ? `${s.month ? '한 해' : '10년'}에 걸쳐 이어지는 ‘${context}’에 특히 신경 써볼 때예요.`
        : `${s.month ? '한 해' : '10년'}의 큰 주제는 ‘${context}’예요. 이 시기에는 ‘${main.summary}’부터 시작해 봐요.`),
    evidence: [...new Set([pillar + ' · ' + upper + ' / ' + lower, ...(timing?.evidence ?? []), ...hits])],
  }
}

const preparation: Record<string, string> = {
  비견: '스스로 결정하고 싶은 일 하나를 골라 필요한 권한과 시간을 미리 확인해요.',
  겁재: '함께 일해 보고 싶은 사람과 작은 약속부터 해보고, 역할을 편하게 나눌 수 있는지 봐요.',
  식신: '해 온 일 중 반응이 좋았던 것 하나를 골라 다음에도 쓸 수 있게 순서와 예시를 남겨요.',
  상관: '반복되는 불편을 기록해 두고 바꿔 보고 싶은 부분을 하나 골라요.',
  편재: '다시 들어온 부탁이나 의뢰를 적어 두고, 유료로 맡는다면 얼마의 시간과 비용이 들지 계산해요.',
  정재: '매달 들어오고 나가는 돈을 정리하고 내년에도 유지할 지출을 골라요.',
  편관: '마감이 몰릴 때 미뤄도 되는 일과 도움을 요청할 사람을 미리 정해요.',
  정관: '증명할 수 있는 성과와 맡아 본 역할을 정리해 다음 협의에 쓸 자료를 만들어요.',
  편인: '여러 번 시도해도 잘 풀리지 않았던 문제를 골라 다른 사람의 풀이를 찾아봐요.',
  정인: '다음에 하고 싶은 일 하나를 정하고 누구에게 무엇을 배우면 좋을지 적어 봐요.',
}

export function yearTransition(r: Reading, ages: number[], year: number) {
  const before = describe(r.day, annual(year)).upper
  const after = describe(r.day, annual(year + 1)).upper
  const start = ages.includes(year + 1)
  const current = strategy(r, ages, { year, month: null })
  const next = strategy(r, ages, { year: year + 1, month: null })
  const nextPhase = payload(r, ages, { year: year + 1, month: null }).decade
  return {
    shift: current.risk === next.risk ? '두 해 모두 살필 점' : '내년에 더 살필 점',
    risk: next.risk,
    from: directions[before].summary,
    to: directions[after].summary,
    action: preparation[after],
    turning: start
      ? nextPhase
        ? `계산상 ${year + 1}년에 새 대운이 시작돼요. 앞으로 10년의 주제인 ‘${directions[describe(r.day, nextPhase).upper].summary}’도 함께 살펴요.`
        : '새로운 10년 주기가 시작되는 해로 계산돼요.'
      : '',
  }
}
