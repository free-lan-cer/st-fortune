import { contextFor, normalize as normalized, isPause } from './tarotContext.ts'
import { contrast, pivot, destination, contextualEnd } from './tarotFlow.ts'
import { nameOf, spreads, type Draw } from './tarot.ts'
import { focusByTopic, headline } from './tarotFocus.ts'
import { meaningOf, type Motif } from './tarotMeanings.ts'

type Advice = Record<Motif, string>
const topics = {
  '오늘의 운세': {
    begin:
      '오늘 미뤄 온 일 하나를 10분만 시작해요. 어디서부터 손대야 할지 보이면 거기까지만 해도 충분해요.',
    build: '저녁에 끝냈다고 말하고 싶은 일 하나를 골라 가장 집중되는 시간에 먼저 해요.',
    connect: '요즘 고마웠던 사람에게 어떤 행동이 도움이 됐는지 한 줄로 전해 봐요.',
    review: '오늘 결정할 일 중 다시 바꾸기 어려운 것부터 금액과 시간을 한 번 더 확인해요.',
    protect: '새 부탁을 받으면 오늘 이미 잡힌 약속을 보고 가능한 시간부터 말해요.',
    wait: '지금 답할 필요가 없는 메시지는 일단 초안만 쓰고 한 시간 뒤에 다시 읽어 봐요.',
    leave: '오늘 할 일 중 안 해도 아무도 곤란해지지 않는 것 하나를 목록에서 빼요.',
    heal: '오늘 일정 사이에 아무것도 하지 않아도 되는 짧은 시간을 남겨 둬요.',
  },
  '썸·속마음': {
    begin: '함께 좋아하는 주제로 짧게 말을 걸어 봐요. 상대도 질문을 돌려주는지 살펴요.',
    build: '한 번의 호의보다 먼저 시간을 내거나 약속을 지키는 행동이 이어지는지 봐요.',
    connect: '“그 얘기 더 듣고 싶은데 주말에 잠깐 커피 어때요?”처럼 편하게 답할 제안을 해봐요.',
    review: '직접 들은 말과 그 말에 내가 붙인 뜻을 따로 적어요. 헷갈리는 부분은 가볍게 물어봐요.',
    protect: '내 쪽에서만 만남을 이어가고 있다면 다음 제안까지 공간을 남겨요.',
    wait: '답장 속도 하나로 결론을 내리기 어려워요. 대화나 만남을 서로 이어 가는지 살펴봐요.',
    leave: '거절이나 거리 두기 의사가 있었다면 그대로 존중하고 내 일상으로 관심을 돌려요.',
    heal: '호감을 확인하려 애쓰기 전에 같이 있을 때 내가 편안하게 말할 수 있었는지 돌아봐요.',
  },
  '연락·재회': {
    begin: '서로 연락해도 편한 사이라면 짧은 안부 한 번으로 대화할 의향을 물어봐요.',
    build: '다시 이어가려면 지난번에 어려웠던 약속을 앞으로 어떻게 지킬 수 있을지 이야기해요.',
    connect: '둘 다 대화를 원할 때 “그때 내 말이 어떻게 들렸는지 듣고 싶어”처럼 대화를 열어 봐요.',
    review: '그리운 마음과 헤어지게 된 이유를 나눠 봐요. 그때의 문제가 지금도 남았는지 확인해요.',
    protect: '이미 메시지를 남겼다면 추가로 재촉하지 말고, 연락하지 말아 달라는 뜻은 존중해요.',
    wait: '답을 기다리는 동안 내 일정을 비워 놓지 말고, 언제까지 기다릴지 스스로 정해 봐요.',
    leave: '연락을 멈추기로 했다면 보내고 싶던 말은 내 메모에 남기고 다시 읽을 날을 정해요.',
    heal: '지금 필요한 게 대화인지, 미안함이나 외로움을 덜 시간인지 먼저 살펴요.',
  },
  '결혼·가족': {
    begin: '함께 바꾸고 싶은 생활 습관 한 가지만 골라 이번 주에 시험해 봐요.',
    build: '생활비와 돌봄, 쉬는 시간을 일주일 일정에 같이 표시해 실제 부담을 확인해요.',
    connect: '서로에게 고마웠던 일과 도움이 필요한 일을 한 가지씩 번갈아 말해 봐요.',
    review: '가족이라 당연하게 여긴 약속을 꺼내 각자가 생각한 역할과 기한이 같은지 확인해요.',
    protect: '내가 감당할 수 있는 시간과 비용을 말하고 그 이상은 누구와 나눌지 정해요.',
    wait: '감정이 커진 대화는 잠깐 쉬고 둘 다 이야기할 수 있는 구체적인 시간을 다시 잡아요.',
    leave: '이미 형편이 달라졌다면 예전 분담을 고집하지 말고 최근 일정에 맞춰 다시 나눠요.',
    heal: '부담이 큰 주제는 잠시 내려놓고 서로 편히 쉴 수 있는 시간을 한 번씩 확보해요.',
  },
  '친구·모임': {
    begin: '관심 있는 모임에 한 번 참여해 보고 다음에도 편하게 가고 싶은지 살펴봐요.',
    build: '꾸준히 만나고 싶은 사람과 무리 없이 반복할 수 있는 간격으로 약속을 잡아요.',
    connect: '여럿에게 잘 보이려 애쓰기보다 대화가 잘 통했던 한 사람에게 안부를 전해요.',
    review: '모임 뒤 어떤 대화에서 편했고 언제 억지로 맞췄는지 떠올려 봐요.',
    protect: '시간이나 회비가 부담된다면 가능한 일정과 금액을 먼저 말해요.',
    wait: '첫 만남의 어색함이 낯선 분위기 때문인지 확인하고 다음 약속을 잡아도 돼요.',
    leave: '계속 의무감만 남는 자리라면 한 번 쉬어 보고 반가움이 남는지 봐요.',
    heal: '많은 사람이 모이는 자리가 지친다면 편한 사람과 짧은 산책을 제안해 봐요.',
  },
  '취업·이직': {
    begin: '관심 있는 공고 한 곳에 맞춰 가장 비슷한 경험을 이력서 첫 줄로 옮겨 봐요.',
    build: '직접 해결한 문제 한 건을 맡은 역할, 행동, 결과 순서로 정리하고 말로 연습해요.',
    connect: '그 일을 해 본 사람에게 실제 하루 일정과 처음 예상했던 것의 차이를 물어봐요.',
    review: '지금 자리와 새 자리의 업무 범위, 보상, 이동 시간을 같은 기준으로 적어 봐요.',
    protect: '이동 날짜를 확정하기 전에 시작일, 맡을 일, 보상 조건을 글로 확인해요.',
    wait: '결과를 기다리는 동안 안내받은 회신 날짜를 확인하고 다른 가능성도 열어 둬요.',
    leave: '그만두고 싶은 원인이 업무인지 조직인지 나눠 보고 새 자리에서 반복될지 확인해요.',
    heal: '쉬고 난 날에도 바꾸고 싶은 조건이 그대로인지 보고 이직의 우선순위를 정해요.',
  },
  '사업·부업': {
    begin: '한 사람에게 제공할 수 있는 가장 작은 서비스를 정하고 먼저 수요를 물어봐요.',
    build: '두 번째 의뢰에도 그대로 쓸 수 있는 작업 순서와 가격표를 만들어 봐요.',
    connect: '잠재 고객에게 최근 비슷한 문제를 어떻게 해결했고 무엇에 돈을 썼는지 물어봐요.',
    review: '받을 금액에서 실제 비용을 뺀 뒤 준비와 수정까지 걸리는 시간으로 나눠 봐요.',
    protect: '본업과 휴식을 지킬 수 있게 한 주에 받을 건수와 무료 수정 횟수를 정해요.',
    wait: '고정비를 늘리기 전에 실제 문의가 반복되는지 확인할 기간을 정해요.',
    leave: '시간이 가장 많이 드는 상품이나 작업 한 가지를 쉬어 보고 매출과 여유를 비교해요.',
    heal: '피로가 쌓였다면 새 주문부터 줄이고 지금 고객에게 약속한 일과 쉴 날을 확보해요.',
  },
  '자산·투자': {
    begin: '새로 관심이 생긴 이유와 어떤 상황에서 손실이 생기는지 먼저 한 줄씩 써 봐요.',
    build: '정해 둔 계획과 실제로 돈을 쓴 기록을 맞춰 보고 지키기 어려웠던 이유를 찾아요.',
    connect: '다른 사람에게 들은 전망은 원자료의 날짜와 가정을 확인하고 내 조건과 비교해요.',
    review: '처음 기대한 이유와 지금까지 확인된 사실을 나눠 보고 어떤 근거가 달라졌는지 점검해요.',
    protect: '당장 써야 할 돈과 오래 묶여도 되는 돈을 구분하고 손실이 생활에 미칠 영향을 적어 봐요.',
    wait: '가격을 확인하기 전에 어떤 정보가 더 필요하고 언제 확인할 수 있는지 정해요.',
    leave: '이미 쓴 돈이 아까워 결정을 미루는지, 앞으로도 유지할 근거가 있는지 나눠 봐요.',
    heal: '만회하고 싶은 마음이 크다면 결정을 잠깐 멈추고 처음 정해 둔 원칙을 다시 읽어 봐요.',
  },
  '이사·주거': {
    begin: '관심 있는 동네를 평일에 직접 걸어 보고 일상에서 자주 갈 곳까지 걸리는 시간을 재요.',
    build: '한 달 고정비와 이사할 때만 드는 비용을 나눠 지금 집과 비교해요.',
    connect: '같이 살 사람과 꼭 필요한 조건을 하나씩 고르고 서로 양보할 부분을 정해요.',
    review: '낮에 본 집이라면 저녁의 소음과 귀갓길도 확인해요. 약속한 수리 항목은 글로 받아요.',
    protect: '입주일이 밀릴 경우 머물 곳과 추가 비용을 확인한 뒤 일정을 맞춰요.',
    wait: '궁금한 관리비나 수리 일정의 답을 받아본 뒤 다시 방문할 날짜를 잡아요.',
    leave: '지금 집에서 불편한 점을 적고 새집에서도 같은 문제가 생길지 직접 확인해요.',
    heal: '집에서 가장 편해야 할 시간을 떠올리고 빛과 소음, 휴식 공간부터 살펴봐요.',
  },
  '연애·관계': {
    begin: '함께 하고 싶은 일을 하나만 제안하고 상대가 다른 날짜나 방법을 제시할 여지를 남겨 봐요.',
    build: '작은 약속이 실제로 지켜지는지, 연락과 만남이 서로에게 편한 속도인지 살펴봐요.',
    connect: '좋았던 순간을 하나 말하고 상대는 어떻게 느꼈는지 물어봐요. 서로의 말과 행동이 맞는지도 봐요.',
    review:
      '마음에 걸린 말과 내가 붙인 해석을 나눠 봐요. 한 장면보다 반복해서 보인 태도가 판단에 도움이 돼요.',
    protect: '어느 정도의 연락과 만남이 편한지 말해 보고, 그 선을 서로 존중하는지 확인해요.',
    wait: '상대의 마음을 추측하다 지쳤다면 다음 만남이나 답이 올 때까지 판단할 여유를 둬요.',
    leave: '반복해서 상처받는 대화가 무엇인지 짚고, 다음에도 같은 일이 생기면 어떻게 거리를 둘지 정해요.',
    heal: '관계를 빨리 정의하려 애쓰는 동안 내 마음은 어땠는지 돌아봐요. 편안했던 순간과 힘들었던 순간을 하나씩 떠올려 봐요.',
  },
  '직업·진로': {
    begin: '관심 있는 역할을 맡은 사람에게 실제 하루 일과를 물어보고, 그중 한 가지를 작게 경험해 봐요.',
    build: '요즘 자주 맡는 문제 하나를 골라 해결 전후가 보이도록 정리해요. 다음 역할을 협의할 자료가 돼요.',
    connect: '일을 같이 해 본 사람에게 나에게 다시 맡기고 싶은 일과 그 이유를 물어봐요.',
    review: '일을 선택할 때 보상, 자율성, 배울 점 중 무엇이 중요한지 순서를 매기고 실제 조건과 대조해요.',
    protect: '역할이 늘면 어떤 기존 일을 넘길 수 있는지, 기한을 직접 조정할 수 있는지 먼저 확인해요.',
    wait: '일의 방향을 정하기 전에 아직 모르는 조건 한 가지를 담당자에게 물어보고 다시 판단할 날을 정해요.',
    leave: '지금 일에서 그만두고 싶은 요소와 다음 일에서도 이어가고 싶은 경험을 따로 적어 봐요.',
    heal: '휴식 후에도 계속 부담스러운 업무가 무엇인지 살펴요. 그 일부터 분담이나 일정 변경을 의논해 봐요.',
  },
  '금전·소비': {
    begin: '새로 돈을 쓰기 전에 작은 단위로 먼저 경험할 수 있는지, 취소와 환불 조건은 어떤지 봐요.',
    build: '한 달 동안 같은 항목에 실제로 쓴 금액을 모아 다음 달에도 유지할 수 있을지 비교해 봐요.',
    connect: '함께 부담할 돈이라면 각자 낼 금액과 정산일, 중간에 취소할 때의 기준을 먼저 맞춰요.',
    review: '기대하는 이득과 확실하게 드는 비용을 나눠 쓰고, 빠진 수수료나 유지비가 없는지 확인해요.',
    protect: '이미 예정된 지출부터 적고, 예상보다 비용이 커져도 생활에 무리가 없는 범위를 확인해요.',
    wait: '결제나 계약을 재촉받는다면 총비용과 해지 조건이 적힌 자료를 받아 읽을 시간을 확보해요.',
    leave: '지금까지 쓴 돈을 잠깐 빼고, 오늘 처음 본 조건이어도 앞으로의 비용을 낼지 생각해 봐요.',
    heal: '아쉬운 지출이 있었다면 그때와 지금의 여건을 따로 봐요. 다음 결정에서 확인할 조건 하나만 남겨요.',
  },
  '학업·시험': {
    begin: '가장 자주 나오는 유형 한 문제부터 직접 풀고 어디서 막히는지 확인해요.',
    build: '같은 유형을 하루 뒤에 자료 없이 다시 풀어 보고, 틀린 단계만 짧게 복습해요.',
    connect: '이해한 내용을 다른 사람에게 설명해 보고 질문에 답하기 어려웠던 부분을 찾아요.',
    review: '오답을 개념, 시간, 실수로 나눠 가장 많이 반복된 원인부터 보완해요.',
    protect: '새 교재를 더하기 전에 남은 시간에 끝낼 수 있는 범위와 꼭 복습할 부분을 골라요.',
    wait: '결과를 기다리는 동안 발표일과 다음 절차를 확인하고 지금 할 수 있는 준비 한 가지만 해요.',
    leave: '오래 써 온 공부법의 효과를 최근 오답으로 점검하고, 한 단원만 다른 방법으로 익혀 봐요.',
    heal: '집중이 끊기는 시간을 확인해 짧게 공부하고 쉬는 간격을 다시 잡아 봐요.',
  },
  '창작·프로젝트': {
    begin: '핵심 기능이나 장면 하나만 완성해 직접 써 보고, 다음에도 쓰고 싶은 이유가 남는지 봐요.',
    build: '작업 하나가 어디까지 되면 완성인지 먼저 적고, 그 기준을 채운 뒤에 다음 기능을 검토해요.',
    connect: '작업물을 처음 보는 사람에게 설명 없이 써 보게 하고 어디서 멈췄는지 물어봐요.',
    review:
      '이 작업이 도움이 됐다고 판단할 기준을 정해 봐요. 다시 쓴 사람이나 실제로 줄어든 시간이 단서가 될 수 있어요.',
    protect: '이번에 꼭 넣을 것 하나와 다음으로 미룰 것을 나누고, 쓸 수 있는 시간을 먼저 정해요.',
    wait: '가장 확신이 없는 가정 하나를 골라 실제로 쓸 사람에게 확인한 뒤 다음 작업을 정해요.',
    leave: '처음 만들고 싶었던 이유를 다시 읽어 보고, 그 목적과 멀어진 작업 하나를 덜어내요.',
    heal: '가장 재미있었던 작업을 짧게 다시 해 보고, 의욕이 돌아오는지와 끝난 뒤의 피로를 살펴요.',
  },
  '생활·마음': {
    begin: '해보고 싶던 일을 이번 주에 한 번만 해보고 끝난 직후와 다음 날의 기분을 비교해요.',
    build: '이미 잘되는 일상 습관에 새 행동을 하나만 붙여서 일주일 동안 부담 없이 이어지는지 봐요.',
    connect: '믿을 만한 사람에게 지금 필요한 게 함께할 시간인지, 조언인지, 그저 들어주는 일인지 말해 봐요.',
    review: '최근 마음이 가벼웠던 날과 힘들었던 날을 하나씩 떠올리고 달랐던 일정을 찾아봐요.',
    protect: '누군가의 부탁에 답하기 전에 내 일정부터 확인하고 가능한 시간만 구체적으로 알려줘요.',
    wait: '마음이 급해질 때 바로 답을 보내지 말고 잠시 뒤 다시 읽은 다음 결정해요.',
    leave: '의무감으로만 잡던 약속 하나를 쉬어 보고 내가 정말 아쉬워하는 게 무엇인지 봐요.',
    heal: '비워 둔 시간을 새 계획으로 채우기 전에 어떤 방식으로 쉬었을 때 가장 편안했는지 떠올려요.',
  },
  종합: {
    begin: '되돌리기 쉬운 첫 시도 하나를 골라 해보고, 계속할지 판단할 기준을 미리 정해요.',
    build: '이미 잘되고 있는 일 한 가지를 고르고 부담 없이 반복할 수 있는 분량을 정해요.',
    connect: '내가 바라는 것과 상대가 실제로 동의한 것을 하나씩 확인해요.',
    review: '판단을 바꿀 만큼 중요한 정보가 무엇인지 한 가지 고르고, 그 사실부터 확인해요.',
    protect: '이 선택을 하더라도 지키고 싶은 시간이나 비용의 한도를 정해 봐요.',
    wait: '어떤 변화가 보이면 다시 결정할지, 언제까지 기다릴지 두 가지를 정해요.',
    leave: '지금까지 들인 노력과 앞으로 드는 수고를 따로 보고, 덜어낼 일을 하나 골라요.',
    heal: '한 번 쉬고 난 뒤에도 같은 마음인지 확인하고 그때 가능한 만큼만 정해요.',
  },
} satisfies Record<string, Advice>

export type Topic = keyof typeof topics
export const topicNames = Object.keys(topics) as Topic[]
const questionHints: [Topic, RegExp][] = [
  [
    '연애·관계',
    /사랑|연애|애인|관계|감정|속마음|연락|카톡|좋아하|좋아할|재회|헤어|썸|고백|결혼|이별|데이트|친구|가족|갈등|그사람|호감|인연|답장|소개팅/,
  ],
  [
    '직업·진로',
    /이직|퇴사|면접|입사|취업|채용|승진|구직|회사|직장|커리어|진로|프리랜|상사|동료|연봉|직업|부업|재계약|창업|사업/,
  ],
  ['학업·시험', /시험|공부|자격증|합격|학교|입시|대학|성적|수능|수험|학업|학습|수업/],
  [
    '창작·프로젝트',
    /프로젝트|플젝|개발|제작|공개|배포|출시|업로드|창작|유튜브|게임|작품|웹|앱|서비스|포트폴리오|컨텐츠|콘텐츠|작곡|방송|그림|사이드/,
  ],
  [
    '금전·소비',
    /금전|매수|매도|구매|소비|재물|자산|주식|비트코인|투자|돈|수익|비용|월급|지출|대출|저축|펀드|예금|계약|살까|btc|qqq|etf/,
  ],
  [
    '생활·마음',
    /기분|마음|힘들|쉴까|산책|여행|운동|휴식|생활|일상|번아웃|피곤|모임|외출|주말|건강|취미|불안|다이어트|스트레스/,
  ],
]

export function inferTopic(draw: Draw): Topic {
  if (draw.topic && topicNames.includes(draw.topic)) return draw.topic
  const subjects = [draw.question, ...(draw.spread === '양자택일' ? draw.labels.slice(1, 3) : [])]
  for (const subject of subjects) {
    const text = normalized(subject)
    if (/이직|퇴사|면접|입사|채용|취업/.test(text)) return '직업·진로'
    if (/앱|웹|프로젝트|플젝|작품|영상|게임/.test(text) && /출시|공개|배포|업로드/.test(text))
      return '창작·프로젝트'
    const found = questionHints.find(([, pattern]) => pattern.test(text))
    if (found) return found[0]
  }
  return '종합'
}

function guidance(question: string, topic: Topic, motif: Motif) {
  const situation = contextFor(topic, question, motif)
  if (situation) return situation.action
  const text = normalized(question)
  const cautious = motif === 'wait' || motif === 'protect' || motif === 'heal' || motif === 'leave'
  if ((topic === '연애·관계' || topic === '연락·재회') && /재회|다시만날/.test(text)) {
    return cautious
      ? '그리움이 커진 것과 헤어졌던 이유가 달라진 것을 나눠 봐요. 서로 대화할 의사가 있는지도 중요해요.'
      : '다시 만났을 때 두 사람이 다르게 할 수 있는 일을 하나씩 이야기할 수 있는지 살펴봐요.'
  }
  if ((topic === '연애·관계' || topic === '연락·재회') && /연락|답장|카톡|메시지/.test(text)) {
    return cautious
      ? '보내려는 메시지를 잠시 묵혀 봐요. 이미 답을 기다리는 중이라면 상대가 대화를 이어 갈 여유를 줘요.'
      : '답을 재촉하지 않는 짧은 안부 한 번이면 충분해요. 상대가 거리를 요청했다면 그 뜻을 존중해요.'
  }
  if (topic === '연애·관계' && /속마음|호감|좋아하|좋아할/.test(text)) {
    return cautious
      ? '한 번의 표정에 의미를 붙이기보다, 여유를 둔 뒤 상대가 먼저 대화를 이어 오는지 봐요.'
      : '관심의 단서는 서로 시간을 내는 행동에서 찾아봐요. 가볍게 제안하고 상대가 다른 날을 제안하거나 대화를 이어 가는지 봐요.'
  }
  if ((topic === '직업·진로' || topic === '취업·이직') && /면접|지원할|이력서|합격/.test(text)) {
    return cautious
      ? '채용 과정에서 확인하지 못한 역할과 근무 조건을 적어 봐요. 결과를 기다리는 중이라면 안내받은 일정부터 확인해요.'
      : '공고에서 가장 중요한 요구 사항 하나를 고르고, 비슷한 문제를 어떻게 풀었는지 결과와 함께 짧게 설명해 봐요.'
  }
  if ((topic === '직업·진로' || topic === '취업·이직') && /퇴사|이직|옮길|옮겨/.test(text)) {
    return cautious
      ? '지금 힘든 조건 하나를 적고, 옮길 곳에서도 그 조건이 반복되는지 확인한 뒤 퇴사 시점을 정해요.'
      : '관심 있는 공고 하나를 골라 현재 일과 실제 업무, 보상, 출퇴근 시간을 비교해요. 빠진 조건은 면접에서 질문해요.'
  }
  if (topic === '사업·부업' && /퇴근|병행|본업|시간|주말/.test(text)) {
    return cautious
      ? '일주일에 한 번만 짧게 시험하고 다음 날 본업이나 수면에 영향이 있으면 분량을 줄여요.'
      : '퇴근 후 쓸 수 있는 시간 안에 끝낼 일 한 건을 정해요. 준비와 연락에 든 시간도 따로 기록해요.'
  }
  if (topic === '자산·투자') {
    if (/손실|손절|본전|물타기|만회/.test(text))
      return cautious
        ? '본전까지 걸리는 시간은 알 수 없어요. 손실이 더 커질 경우 미뤄야 할 생활 계획이 있는지부터 살펴요.'
        : '처음 결정했을 때의 이유를 적고 달라진 사실에 표시해요. 손실을 빨리 만회하고 싶은 마음과 구분해 봐요.'
    return topics[topic][motif]
  }
  if (topic === '학업·시험' && /합격|붙을|점수|성적/.test(text))
    return cautious
      ? '가장 최근 시험에서 몰라서 틀린 문제와 시간이 부족한 문제를 나눠요. 더 많은 쪽부터 보완해요.'
      : '실제 시험 시간에 맞춰 한 회를 풀고, 목표 점수까지 더 맞혀야 할 문제 수를 세어 봐요.'
  if (topic === '이사·주거' && /출근|통근|거리|교통|직장/.test(text))
    return cautious
      ? '퇴근이 늦어지는 날을 떠올려 보세요. 막차 시간과 집까지 걸리는 시간을 직접 확인해요.'
      : '평일 출근 시간에 집 앞에서 직장까지 가 봐요. 대기 시간과 환승까지 더해 현재 동선과 비교해요.'
  if (topic === '결혼·가족' && /생활비|돈|지출|비용/.test(text))
    return cautious
      ? '함께 쓰는 비용 중 한쪽이 계속 감당하는 항목이 있는지 봐요. 가사와 돌봄에 쓰는 시간도 포함해요.'
      : '한 달 동안의 공동 지출을 같이 적어 보고 각자 부담할 금액과 자유롭게 쓸 몫을 함께 정해요.'
  if (topic === '친구·모임' && /나갈|나가볼|참석|갈까|참여/.test(text))
    return cautious
      ? '피로와 의무감 때문에 망설인다면 한 번 쉬어 가요. 다시 보고 싶은 사람이 있다면 따로 안부를 전해요.'
      : '일찍 돌아올 시간을 정해 두고 참여해 봐요. 한 사람과라도 다음에 이어 가고 싶은 대화가 있었는지 돌아봐요.'
  if (topic === '생활·마음' && /휴식|쉴까|번아웃|피곤|지쳐/.test(text))
    return cautious
      ? '오늘 미뤄도 되는 일 하나를 빼고 쉬는 시간을 비워 둬요. 쉰 뒤에 남은 일을 다시 정해도 돼요.'
      : '잠깐 걷기와 조용히 혼자 쉬기 중 더 끌리는 쪽을 골라요. 끝난 뒤 마음이 가벼워졌는지 확인해요.'
  if (/언제|시기|타이밍/.test(text)) {
    return (
      (cautious ? '다시 움직일 조건부터 정해 봐요. ' : '시작해도 좋을 신호를 작게 확인해요. ') +
      topics[topic][motif]
    )
  }
  return topics[topic][motif]
}

// The same destination can mean something different after a pause, a setback or a new start.
const links: Record<Motif, Advice> = {
  begin: {
    begin: '시도할 기회가 겹쳐요. 가장 끌리는 한 가지에 먼저 힘을 실어 봐요.',
    build: '처음의 의욕을 오래 이어갈 수 있는 방식으로 다듬는 흐름이에요.',
    connect: '혼자 시작한 일이 다른 사람의 반응을 만날 때 다음 방향이 보여요.',
    review: '시작할 때 세운 가정을 실제 반응에 비춰 점검할 차례예요.',
    protect: '하고 싶은 일이 늘어날수록 이미 약속한 몫을 지키는 게 중요해져요.',
    wait: '출발은 빨라도 다음 단계에는 확인할 조건이 남아 있어요.',
    leave: '시도하면서 알게 된 점을 바탕으로 맞지 않는 부분을 정리하는 흐름이에요.',
    heal: '처음부터 힘을 많이 썼다면 다시 움직일 여유부터 채워 봐요.',
  },
  build: {
    begin: '쌓아 둔 경험을 새로운 곳에 써볼 여지가 보여요.',
    build: '한 번의 성과를 다음에도 재현할 수 있는 습관이 힘을 발휘해요.',
    connect: '꾸준히 해 온 것을 보여주고 도움이나 피드백을 나눌 때예요.',
    review: '들인 노력이 실제로 무엇을 바꿨는지 확인할 때예요.',
    protect: '여기까지 쌓아 온 것을 지키려면 추가로 맡을 범위를 정해야 해요.',
    wait: '들인 노력이 드러나기까지 시간을 두고 지켜볼 필요가 있어요.',
    leave: '오래 해온 방식이라도 지금 목적과 멀어졌다면 바꿀 여지가 있어요.',
    heal: '꾸준함을 지켜 온 만큼 느슨하게 보낼 시간도 필요해 보여요.',
  },
  connect: {
    begin: '대화를 통해 얻은 실마리를 작은 행동으로 옮기기 좋아요.',
    build: '서로 주고받은 약속이 일상에서 지켜질 때 신뢰가 자라요.',
    connect: '한쪽에서만 애쓰고 있지는 않은지, 주고받는 흐름을 살펴봐요.',
    review: '서로 이해한 내용이 같은지 구체적으로 짚을 차례예요.',
    protect: '함께하려는 마음과 내가 감당할 수 있는 몫 사이에 선을 그어 봐요.',
    wait: '먼저 말을 건넸다면 다음에는 상대가 반응할 시간도 필요해요.',
    leave: '지금까지 서로 맞춰 온 방식에서 바꿔야 할 부분이 보여요.',
    heal: '사람과 주고받은 경험 속에서 다시 힘을 얻을 단서를 찾아봐요.',
  },
  review: {
    begin: '생각해 온 기준 하나를 실제로 시험해 볼 차례예요.',
    build: '판단이 섰다면 매번 같은 기준을 적용할 수 있게 절차를 정해요.',
    connect: '혼자 내린 결론을 다른 사람의 관점과 대조하면 놓친 부분이 보여요.',
    review: '판단할 것이 겹쳐요. 결론을 바꿀 핵심 사실부터 확인해요.',
    protect: '따져 본 조건 중 꼭 지킬 한 가지를 분명히 할 때예요.',
    wait: '선택을 가르는 정보가 더 필요해 보여요. 언제 다시 판단할지도 정해요.',
    leave: '비교해 본 뒤 더 이어갈 이유가 약한 부분을 덜어낼 수 있어요.',
    heal: '답을 찾느라 지쳤다면 마음을 가라앉힌 뒤 같은 질문을 다시 살펴요.',
  },
  protect: {
    begin: '지킬 조건이 분명해지면 그 안에서 새 시도를 할 여유가 생겨요.',
    build: '무리 없이 감당할 분량을 정하면 꾸준히 이어가기 쉬워져요.',
    connect: '혼자 버티던 부담을 구체적으로 말해야 나눌 방법이 보여요.',
    review: '무엇을 지키려 했는지 돌아보고 그만한 비용을 들일 가치가 있는지 봐요.',
    protect: '계속 신경 써야 하는 일이 겹쳐요. 여유를 확보할 곳부터 찾아봐요.',
    wait: '더 감당하기 어렵다면 급한 약속을 늘리기 전에 시간을 확보해요.',
    leave: '버티는 데 드는 힘이 크다면 내려놓을 부분부터 고를 때예요.',
    heal: '긴장을 오래 유지한 뒤라면 일상으로 돌아갈 틈이 필요해요.',
  },
  wait: {
    begin: '기다리며 모은 단서를 바탕으로 첫걸음을 작게 떼볼 수 있어요.',
    build: '기다리는 동안에도 내 손으로 준비할 수 있는 일은 꾸준히 해볼 만해요.',
    connect: '혼자 기다리다 풀리지 않던 문제에 짧은 대화가 실마리가 될 수 있어요.',
    review: '보류했던 결정을 다시 보려면 무엇이 달라졌는지 먼저 확인해요.',
    protect: '기다림이 길어질수록 내가 쓸 수 있는 시간의 한도가 중요해져요.',
    wait: '보류가 길어질 수 있어요. 다음 판단에 필요한 신호와 기한을 정해요.',
    leave: '기다려도 달라지지 않은 부분은 다른 길을 찾을 이유가 될 수 있어요.',
    heal: '멈춘 시간을 마음과 생활의 리듬을 회복하는 데 쓰기 좋아요.',
  },
  leave: {
    begin: '기존 방식을 내려놓은 자리에 새로운 시도를 들일 여지가 생겨요.',
    build: '정리한 뒤에는 남길 일 한 가지를 정해 꾸준히 이어가 봐요.',
    connect: '거리를 두고 나니 누구와 어떤 방식으로 이어가고 싶은지 보일 수 있어요.',
    review: '정리한 경험에서 다음에는 무엇을 다르게 고를지 짚어 봐요.',
    protect: '다시 같은 부담을 안지 않도록 앞으로 지킬 선을 정해요.',
    wait: '하나를 마쳤다고 다음 선택까지 서두를 필요는 없어요.',
    leave: '여러 변화가 겹쳐요. 정리할 순서를 잡아 한 번에 하나씩 마쳐요.',
    heal: '끝낸 일에 대한 아쉬움을 소화할 시간이 다음 선택을 도와요.',
  },
  heal: {
    begin: '다시 힘이 생긴다면 부담이 작은 일부터 시작해 봐요.',
    build: '되찾은 여유를 지킬 수 있는 일상의 리듬을 만들어 봐요.',
    connect: '마음에 여유가 돌아오면 대화에서 주고받는 것이 더 잘 보여요.',
    review: '되찾은 기대가 실제 변화로 이어지는지 판단할 기준이 필요해요.',
    protect: '모처럼 생긴 여유를 모두 써 버리지 않도록 맡을 범위를 정해요.',
    wait: '마음이 풀리더라도 결정을 내리기까지는 조금 더 시간이 필요할 수 있어요.',
    leave: '회복하는 동안 꼭 이어갈 필요가 없어진 일을 구분할 수 있어요.',
    heal: '회복이라는 주제가 이어져요. 편안함이 오래가는 조건부터 찾아요.',
  },
}

const challenge: Advice = {
  begin: '새 시도를 서두르면서 빠뜨린 조건이 있는지 살펴봐요.',
  build: '지금까지 해 온 방식을 고수하는 게 오히려 변화를 막을 수 있어요.',
  connect: '다른 사람의 동의나 반응에 기대다 내 기준을 놓치기 쉬워요.',
  review: '확인할 게 많아질수록 어떤 기준으로 결정할지 흐려지기 쉬워요.',
  protect: '지키려는 게 많아져서 움직일 여유가 줄었을 수 있어요.',
  wait: '기다려야 할 이유와 결정을 미루는 이유가 뒤섞일 수 있어요.',
  leave: '끝낼 일과 아직 손볼 수 있는 일을 구분하기 어려울 수 있어요.',
  heal: '당장 마음이 편해지는 쪽만 고르면 필요한 대화나 결정이 미뤄질 수 있어요.',
}
export function cardReading(draw: Draw, index: number, topic: Topic) {
  const card = draw.cards[index]
  const meaning = meaningOf(card)
  const label = draw.labels[index]
  const role =
    label === spreads[draw.spread][index] || label.endsWith(' · ' + spreads[draw.spread][index])
      ? spreads[draw.spread][index]
      : label
  const questions: Record<string, string> = {
    과거: '이전에 겪은 어떤 일이 지금 선택에 영향을 주고 있나요?',
    원인: '이 고민이 시작될 때 반복되던 상황이 있었나요?',
    장애물: challenge[meaning.motif],
    조언: '이 카드에서 지금 해볼 행동을 하나 골라 봐요.',
    '외부 영향': '주변 사람이나 환경이 내 결정에 미치는 영향을 살펴봐요.',
    미래: '지금 흐름을 이어가면 어떤 신호가 먼저 보일지 생각해 봐요.',
    '가까운 미래': '다음 결정 전에 달라지는 조건을 살펴봐요.',
    결과: '이 선택을 이어갔을 때 실제로 바라는 모습과 가까워지는지 살펴봐요.',
  }
  return {
    ...meaning,
    label,
    name: nameOf(card.id),
    question: questions[role],
    action:
      draw.spread === '양자택일' && index > 0
        ? choiceAdvice(topic, draw.question, label, meaning.motif)
        : guidance(draw.question, topic, meaning.motif),
  }
}

const compareByTopic: Record<Topic, string> = {
  '오늘의 운세': '오늘 저녁에 끝낸 일이 남는 쪽과 쉴 여유가 남는 쪽을 따로 살펴요.',
  '썸·속마음': '어느 쪽에서 내 의사를 편히 말하고 상대의 실제 반응도 자연스럽게 확인할 수 있을까요?',
  '연락·재회': '연락했을 때와 기다렸을 때 각각 내 마음을 지키면서 상대의 선택도 존중할 수 있는지 봐요.',
  '결혼·가족': '두 선택에서 각자 부담할 시간과 비용, 쉴 수 있는 날을 함께 비교해요.',
  '친구·모임': 'A와 B에서 누구를 만나는지, 다녀온 뒤 내게 어떤 기분이 남을지 떠올려요.',
  '취업·이직':
    '출퇴근을 포함한 하루 일정과 실제 업무, 내가 직접 결정할 수 있는 범위를 두 자리에서 비교해요.',
  '사업·부업': '같은 시간을 썼을 때 실제로 남는 금액과 두 번째 의뢰로 이어질 근거가 각각 있는지 봐요.',
  '자산·투자': '각 선택에 돈이 얼마나 오래 묶이는지, 손실이 나면 어떤 생활 계획이 바뀌는지 비교해요.',
  '이사·주거': '한 달 고정비와 일주일 이동 시간을 각각 계산한 뒤 둘 중 포기하기 어려운 조건을 골라요.',
  '연애·관계':
    '두 선택에서 내 마음을 표현할 여지와 상대가 편하게 거절할 여지가 각각 얼마나 있는지 비교해요.',
  '직업·진로':
    'A와 B를 고른 뒤 평범한 하루를 그려 봐요. 실제 업무, 자유롭게 쓸 시간, 보상 중 무엇이 달라지나요?',
  '금전·소비': '두 선택의 총비용과 중간에 그만둘 때 돌려받을 금액을 같은 기간으로 비교해요.',
  '학업·시험': '같은 공부 시간을 들였을 때 혼자 풀 수 있는 문제가 얼마나 늘어날지 비교해요.',
  '창작·프로젝트': '같은 일주일을 쓴다면 어느 쪽에서 실제 사용자의 반응을 먼저 확인할 수 있을지 봐요.',
  '생활·마음': '각 선택을 한 다음 날 내 몸과 마음에 남을 여유까지 생각해 봐요.',
  종합: '두 결과 중 더 끌리는 쪽을 고른 뒤, 그 과정에서 감수할 시간과 부담까지 받아들일 수 있는지 봐요.',
}

// Context applies to the transition as well as the practical advice.
type Arc = { from: Advice; toward: Advice }
const relationship: Arc = {
  from: {
    begin: '먼저 다가가고 싶다면',
    build: '만남이나 대화가 이어져 왔다면',
    connect: '서로 마음이 통한다고 느꼈다면',
    review: '상대의 말이 자꾸 마음에 걸린다면',
    protect: '내 입장을 지키는 데 힘이 들었다면',
    wait: '서로의 반응을 기다리고 있다면',
    leave: '거리를 둘 필요를 느꼈다면',
    heal: '서운했던 마음이 조금 가라앉았다면',
  },
  toward: {
    begin: '다음 대화를 어떤 마음으로 시작하고 싶은지 생각해 봐요.',
    build: '작은 약속을 지키는 행동이 꾸준히 이어지는지 봐요.',
    connect: '관심과 대화가 양쪽에서 오가는지가 중요해져요.',
    review: '직접 들은 말과 내가 짐작한 뜻을 구분할 때예요.',
    protect: '어디까지 편하게 받아들일 수 있는지 먼저 정해요.',
    wait: '아직 확인되지 않은 마음을 서둘러 결론 내리지 않아도 돼요.',
    leave: '한쪽만 애쓰던 부분에서 한 걸음 물러나 봐요.',
    heal: '다음 대화를 생각할 때 마음이 편안한지부터 살펴봐요.',
  },
}
const work: Arc = {
  from: {
    begin: '새 일을 시작할 기회가 보인다면',
    build: '실력을 꾸준히 쌓아 왔다면',
    connect: '다른 사람과 뜻이 맞았다면',
    review: '여러 방법을 비교하고 있다면',
    protect: '맡은 일을 지키기도 빠듯했다면',
    wait: '결정이나 답변이 늦어지고 있다면',
    leave: '지금 방식의 한계를 느꼈다면',
    heal: '의욕이 조금씩 돌아오고 있다면',
  },
  toward: {
    begin: '작은 시도로 내 생각을 확인할 때예요.',
    build: '한 번의 성과를 다음에도 낼 수 있는 방법이 중요해져요.',
    connect: '함께할 사람이나 결과물을 쓸 사람의 의견이 실마리가 될 수 있어요.',
    review: '원하던 조건이 실제로 갖춰졌는지 비교해 봐요.',
    protect: '새 요청을 받을 때 감당할 수 있는 분량부터 확인해요.',
    wait: '무엇이 확인돼야 다음 단계로 갈 수 있을지 정해 둬요.',
    leave: '들인 노력에 비해 얻는 게 적은 일부터 정리해 봐요.',
    heal: '다시 무리하지 않도록 쉴 시간을 일정에 넣어 봐요.',
  },
}
const money: Arc = {
  from: {
    begin: '새로운 기회에 눈길이 간다면',
    build: '꾸준히 돈을 모아 왔다면',
    connect: '주변의 권유가 마음에 남았다면',
    review: '비용과 이득을 따져 보고 있다면',
    protect: '지켜야 할 돈이 걱정된다면',
    wait: '언제 결정해야 할지 고민이라면',
    leave: '기존 계획을 바꾸고 싶다면',
    heal: '돈 걱정이 조금 줄었다면',
  },
  toward: {
    begin: '처음 세운 가정을 실제 금액으로 확인해 봐요.',
    build: '몇 달 뒤에도 같은 생활을 유지할 수 있는지가 중요해져요.',
    connect: '함께 돈을 쓰거나 약속한 사람에게 어떤 영향이 갈지 살펴봐요.',
    review: '눈에 보이는 금액 외에 추가 비용까지 확인할 때예요.',
    protect: '이미 쓸 곳이 정해진 돈이 얼마나 되는지 먼저 살펴봐요.',
    wait: '조건이 불분명한 채로 서두르지 않아도 돼요.',
    leave: '계획을 끝내거나 바꿀 때 드는 비용도 고려해요.',
    heal: '조급함이 가라앉은 뒤에도 같은 선택을 원할지 생각해 봐요.',
  },
}
function connection(
  topic: Topic,
  first: Draw['cards'][number],
  last: Draw['cards'][number],
  continuation = false,
) {
  const from = meaningOf(first).motif,
    to = meaningOf(last).motif
  const arc = ['연애·관계', '썸·속마음', '연락·재회', '결혼·가족', '친구·모임'].includes(topic)
    ? relationship
    : ['직업·진로', '취업·이직', '사업·부업', '창작·프로젝트'].includes(topic)
      ? work
      : ['금전·소비', '자산·투자'].includes(topic)
        ? money
        : undefined
  if (arc) {
    const area = arc === work ? 'work' : arc === money ? 'money' : 'people'
    const opening = first.id === 66 && area !== 'work' ? arc.from[from] : (pivot(first) ?? arc.from[from])
    const end = contextualEnd(last, area) ?? destination(last)
    if (end && continuation) return end
    return opening + ' ' + (end ?? arc.toward[to])
  }
  if (continuation && destination(last)) return destination(last)!
  const opening = pivot(first)
  return opening ? opening + ' ' + (destination(last) ?? meaningOf(last).text) : links[from][to]
}

function choiceAdvice(topic: Topic, question: string, label: string, motif: Motif) {
  const situation = contextFor(topic, question, motif, label)
  if (situation?.id === 'waiting' && /^(connect|begin|build)$/.test(motif))
    return '먼저 연락하지 않는 동안 상대가 스스로 대화를 이어 오는지 봐요. 기다린다고 연락이 보장되지는 않아요.'
  return situation?.action ?? topics[topic][motif]
}

export function interpret(draw: Draw, topic: Topic, quarter = 0) {
  const cards = draw.cards.map(meaningOf)
  const { spread, labels } = draw
  const path = (positions: number[], label = '', continuation = false) => {
    const [before, after] = positions.slice(-2)
    return {
      label,
      positions,
      keywords: positions.map((i) => cards[i].keyword).join(' → '),
      text:
        positions.length === 1
          ? cards[positions[0]].text
          : connection(topic, draw.cards[before], draw.cards[after], continuation),
    }
  }
  const route = (i: number) => {
    const suffix = ' · ' + spreads.양자택일[i]
    const name = labels[i].endsWith(suffix) ? labels[i].slice(0, -suffix.length) : labels[i]
    const letter = i === 1 ? 'A' : 'B'
    const result = path(
      [i, i + 2],
      name === spreads.양자택일[i] || name === letter ? letter : letter + ' · ' + name,
    )
    const scenario = contextFor(topic, draw.question, cards[i + 2].motif, name)
    if (isPause(name) || scenario?.id === 'remain') result.text = cards[i + 2].text
    return result
  }
  const custom = labels.some((label, i) => label !== spreads[spread][i])
  let focus = cards.length - 1
  let lead = ''
  let paths
  if (spread === '양자택일') {
    focus = 0
    lead = labels[0] + ' · ' + cards[0].text
    paths = [route(1), route(2)]
  } else if (spread === '12카드') {
    const start = quarter * 3
    focus = start + 2
    paths = [path([start, start + 1, start + 2], '', true)]
    lead = connection(topic, draw.cards[start], draw.cards[start + 1])
  } else if (custom && cards.length > 1) {
    const advice = labels.findIndex((label) => /조언|행동|방법/.test(label))
    if (advice >= 0) focus = advice
    paths = [path(cards.map((_, i) => i))]
    lead = labels[focus] + ' · ' + cards[focus].text
  } else {
    switch (spread) {
      case '1카드':
        paths = [path([0])]
        break
      case '2카드':
        paths = [path([0, 1])]
        lead = cards[0].text
        break
      case '3카드':
        paths = [path([0, 1, 2], '', true)]
        lead = '과거에서 현재로 · ' + connection(topic, draw.cards[0], draw.cards[1])
        break
      case '4카드':
      case '5카드':
        focus = cards.length - 2
        lead =
          (spread === '5카드' ? '원인' : '상황') +
          ' · ' +
          cards[focus - 2].text +
          ' ' +
          challenge[cards[focus - 1].motif]
        paths = [path(cards.map((_, i) => i))]
        break
      case '7카드':
        focus = 3
        paths = [path([0, 1, 2], '과거부터 가까운 미래'), path([4, 5, 3, 6], '주변 여건부터 결과')]
        lead = '주변 여건 · ' + cards[4].text + ' ' + challenge[cards[5].motif]
        break
    }
  }
  const choice = spread === '양자택일'
  const lens = focusByTopic[topic]
  const card = cards[focus]
  const sameOutcome = choice && cards[3].motif === cards[4].motif
  const sameProcess = choice && cards[1].motif === cards[2].motif
  const context = contextFor(topic, draw.question, card.motif)
  const boundary = context?.id === 'boundary'
  const action = boundary
    ? context.action
    : choice
      ? contrast(draw.cards) + ' ' + compareByTopic[topic]
      : guidance(draw.question, topic, card.motif)
  const title = context?.title ?? headline(topic, card.motif)
  if (context && !choice && !custom && spread === '3카드') {
    const transitions: Record<string, string> = {
      interview: '면접에서 받은 인상과 실제 합격 통보는 구분해요.',
      waiting: '지금 확인할 수 있는 건 주고받은 말과 행동까지예요.',
      published: '지금까지의 반응에서 반복해서 나타난 행동을 찾아봐요.',
      exam: '시험장에서 느낀 난이도와 실제 결과 사이에는 차이가 있을 수 있어요.',
      rest: '다음 약속을 잡기 전에 지금 여유가 얼마나 남았는지 살펴요.',
    }
    const next = transitions[context.id]
    if (next) paths[0].text = next + ' ' + cards[2].text
  }
  if (boundary) {
    lead = '상대가 직접 전한 뜻이 가장 분명한 단서예요.'
    for (const p of paths) p.text = cards[p.positions.at(-1)!].text
  }
  const main = draw.cards[focus]
  const basis = labels[focus] + ' · ' + nameOf(main.id) + (main.reversed ? ' 역방향' : ' 정방향')
  if (paths.length === 1 && paths[0].positions.length >= 3 && lead.endsWith(paths[0].text))
    lead = cards[paths[0].positions[1]].text
  if (choice && sameOutcome && sameProcess) {
    for (const p of paths) p.text = cards[p.positions[1]].text
  }
  const steps = paths.map(({ positions, label }) => {
    const sequence = positions.map((i) => ({
      label: labels[i],
      card: nameOf(draw.cards[i].id) + (draw.cards[i].reversed ? ' 역방향' : ''),
      text: labels[i] === '장애물' ? challenge[cards[i].motif] : cards[i].text,
    }))
    const takeaway = choice ? choiceAdvice(topic, draw.question, label, cards[positions.at(-1)!].motif) : ''
    return { label, sequence, takeaway }
  })
  if (choice && steps[0].takeaway === steps[1].takeaway) {
    for (const step of steps) step.takeaway = ''
  }
  const adviceLabel = choice && !boundary ? '두 선택을 비교할 기준' : '이렇게 해봐요'
  return {
    lead,
    paths,
    action,
    title,
    adviceLabel,
    motif: (boundary ? "protect" : choice ? "review" : card.motif) as Motif,
    steps,
    basis,
    signal: context?.signal ?? lens.signal,
    caution: context?.caution ?? lens.caution,
  }
}
