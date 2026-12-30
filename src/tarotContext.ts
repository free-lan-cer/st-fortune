import type { Topic } from './tarotReading.ts'
import type { Motif } from './tarotMeanings.ts'

type Actions = Record<Motif, string>
type Context = {
  id: 'boundary' | 'waiting' | 'interview' | 'exam' | 'release' | 'remain' | 'rest' | 'published' | 'value'
  title: string
  action: string
  signal: string
  caution: string
}

const reply: Actions = {
  begin:
    '새 대화를 상상하기 전에 마지막에 실제로 오간 말을 확인해요. 이미 보낸 메시지라면 더 보내지 않고 내 일정을 이어가요.',
  connect: '답이 오면 상대도 질문을 하거나 다음 대화를 자발적으로 잇는지 살펴요.',
  build: '기다리는 동안 미뤄 둔 내 약속 하나를 다시 잡아요. 한 번의 답장보다 그 뒤 대화가 이어지는지 봐요.',
  review:
    '마지막으로 들은 말과 내가 추측한 뜻을 따로 써 봐요. 아직 답이 없다는 사실만으로 이유까지 알 수는 없어요.',
  protect: '메시지를 다시 확인할 시간을 한 번만 정하고 그전까지 알림에서 잠시 떨어져 봐요.',
  wait: '내가 편하게 기다릴 수 있는 기한을 정해요. 그때까지 답이 없으면 그 사람을 위해 비워 둔 시간을 내 계획에 써요.',
  leave: '답을 기다리느라 미뤄 온 선택이 있다면 지금 확인된 조건만으로 결정해도 괜찮아요.',
  heal: '답을 받아야만 마음이 놓일 것 같다면 보내지 않을 메모에 하고 싶은 말을 먼저 적어 봐요.',
}

const interview: Actions = {
  begin: '이번 면접에서 잘 맞았던 조건을 하나 골라 비슷한 다른 공고도 살펴봐요.',
  build: '상대가 자세히 물었던 경험을 한 줄로 정리해요. 다음 면접이나 추가 질문에 그대로 활용할 수 있어요.',
  connect:
    '추가로 보내기로 한 자료가 있었는지 확인해요. 약속한 자료가 있다면 담당자에게 정해진 방식으로 전달해요.',
  review: '면접에서 들은 근무 조건을 적고, 제안이 오면 다시 물어볼 항목 하나를 골라요.',
  protect: '결과가 확정되기 전에 다른 면접을 취소하거나 기존 일정을 크게 바꾸지 않아도 돼요.',
  wait: '안내받은 발표일을 달력에 표시해요. 그날이 지났다면 담당자에게 일정만 한 번 문의해 봐요.',
  leave: '이번 결과와 별개로 다음 자리에서 피하고 싶은 근무 조건을 하나 정리해요.',
  heal: '계속 생각나는 답변은 한 줄만 고쳐 써 두고 오늘의 면접 복기는 거기서 마쳐요.',
}

const launch: Actions = {
  begin: '작은 버전 하나를 공개하고 처음 온 사람이 핵심 기능을 끝까지 쓰는지 확인해요.',
  build:
    '공개 전에 꼭 되어야 할 한 가지를 정해 처음부터 끝까지 직접 써 봐요. 통과하면 다음 기능은 뒤로 미뤄요.',
  connect: '처음 보는 한 사람에게 설명 없이 써 보게 해요. 처음 멈춘 곳부터 고쳐 봐요.',
  review: '공개한 뒤 무엇을 보고 효과를 판단할지 정해요. 첫 방문 수와 다시 찾아온 사람 수를 따로 보세요.',
  protect: '공개 범위를 소수로 제한하고 문의가 늘어도 감당할 수 있는지 먼저 확인해요.',
  wait: '공개를 막는 문제가 실제로 재현되는지 확인해요. 확인할 날짜를 정해 두고 그때 범위를 다시 정해요.',
  leave: '마감을 미루는 기능 하나를 빼고도 핵심 목적을 달성할 수 있는지 시험해 봐요.',
  heal: '지금 버전을 저장한 뒤 하루 쉬고 처음 쓰는 사람처럼 다시 열어 봐요. 그때도 걸리는 부분만 손봐요.',
}

export function normalize(text: string) {
  return text.toLowerCase().replace(/[\s?.!,~]+/g, '')
}

export function isPause(choice: string) {
  return /기다|보류|미루|미룬|나중에|다듬기|유보|하지않|안하|말까|안보내|안부묻지않|안연락|연락안|연락하지말|안한다|그냥두|가만히|지켜보|하지말|쉬기|쉰다|잠시쉬|휴식|안감|안갈|안나가|만다$|접는다/.test(
    normalize(choice),
  )
}

// A stated situation takes precedence over isolated words such as "합격" or "연락".
export function contextFor(topic: Topic, question: string, motif: Motif, option = ''): Context | undefined {
  const text = normalize(question)
  const branch = normalize(option)
    .replace(/·?[ab]의(과정|결과)$/, '')
    .replace(/^[ab]·/, '')
  const source = branch || text
  const personal = ['연애·관계', '썸·속마음', '연락·재회', '친구·모임', '결혼·가족', '종합'].includes(topic)
  const career = ['직업·진로', '취업·이직', '종합'].includes(topic)
  const slow = ['protect', 'wait', 'heal', 'leave'].includes(motif)
  if (
    personal &&
    /차단당|차단했|차단된|차단함|연락.{0,5}(하지말|말라|원치않|원하지않|그만하|거절했)|만나기싫다|거리를두자|거절당했|연락.{0,3}하지마|찾아오지말/.test(
      text,
    )
  ) {
    return {
      id: 'boundary',
      title: '상대가 밝힌 거리부터 존중해요',
      action:
        '상대가 연락을 거절했다면 추가 연락은 멈춰요. 하고 싶은 말은 보내지 않을 메모에 정리해도 좋아요.',
      signal: '상대가 직접 다시 대화를 원한다고 표현했는지가 기준이에요.',
      caution: '차단 해제나 게시물 반응만으로 다시 연락해도 된다고 해석하기는 어려워요.',
    }
  }
  if (
    personal &&
    (topic === '연락·재회' || /연락|답장|카톡|메시지|답이|읽씹/.test(text + branch)) &&
    ((!!branch && isPause(source)) ||
      /올까|올지|오나|올려나|올거|오겠|언제와|기다|답이없|답장이없|보냈|읽씹|안보내|연락안하/.test(source))
  ) {
    return {
      id: 'waiting',
      title: '기다리는 동안 내 생활의 기준을 정해요',
      action: reply[motif],
      signal: '답장이 온 뒤에도 두 사람이 자연스럽게 대화를 이어 가는지 봐요.',
      caution: '이 카드로 연락이 올 시점이나 침묵의 이유를 확정할 수는 없어요.',
    }
  }
  if (
    career &&
    /면접|채용|지원서|서류|입사|최종합격/.test(text) &&
    /보고왔|면접봤|보고나서|끝났|끝난|마쳤|봤는데|보고난|본면접|지원했|제출했|넣었|결과|발표|기다|연락올|합격할|붙을/.test(
      text,
    ) &&
    !/면접전|준비중|준비할|보러가|면접예정|아직안|내일면접/.test(text)
  ) {
    return {
      id: 'interview',
      title: '결과를 기다리는 동안 선택지를 남겨요',
      action: interview[motif],
      signal: '공식 안내나 추가 요청이 오면 그 내용에 맞춰 다음 일정을 조정해요.',
      caution: '면접 길이와 면접관 표정만으로 합격 여부를 가늠하기 어려워요.',
    }
  }
  if (
    topic === '학업·시험' &&
    /보고왔|봤는데|봤어|시험끝|시험이끝|치렀|치른|결과를기다|발표를기다|가채점/.test(text)
  )
    return {
      id: 'exam',
      title: '이미 마친 시험은 결과와 다음 절차를 나눠 봐요',
      action: slow
        ? '공식 발표일과 확인 방법만 기록하고, 같은 답을 계속 검색하는 시간은 줄여 봐요.'
        : '결과에 따라 바로 필요한 다음 절차가 있는지 확인하고, 미리 챙길 서류 하나만 준비해요.',
      signal: '공식 결과와 접수 기한을 확인한 뒤 다음 계획을 정해요.',
      caution: '카드만으로 점수나 합격 여부를 알 수는 없어요.',
    }
  if (career && /잔류|현직유지|현직장유지|계속다니|남는다|남기|이직안|퇴사안|다니던곳/.test(source))
    return {
      id: 'remain',
      title: '남았을 때 바뀌어야 할 조건을 정해요',
      action: slow
        ? '지금 가장 지치는 일을 한 가지 적고, 업무량이나 일정 조정이 실제로 가능한지 물어봐요.'
        : '계속 맡고 싶은 일과 조정하고 싶은 일을 하나씩 정해서 다음 업무 협의 때 이야기해요.',
      signal: '합의한 날에 업무량이나 결정권이 실제로 달라졌는지 확인해요.',
      caution: '구체적인 기한이 없는 약속은 아직 확정된 변화로 보기 어려워요.',
    }
  if (
    ['사업·부업', '창작·프로젝트', '생활·마음', '친구·모임', '오늘의 운세'].includes(topic) &&
    (branch ? isPause(branch) : /그냥쉴|휴식할|쉴까|쉬고싶|쉬어도|쉬는게|번아웃/.test(text))
  )
    return {
      id: 'rest',
      title: '쉬고 난 뒤 달라지는 점을 봐요',
      action: slow
        ? '오늘은 미뤄도 되는 일 하나를 빼고 그 시간을 비워 둬요. 내일 다시 하고 싶은 마음이 드는지 봐요.'
        : '쉬기로 한 시간에 새 과제를 넣지 말고, 다음에 이어갈 부분만 한 줄 적어 둬요.',
      signal: '다음 날 집중할 여유가 돌아온다면 그만큼의 휴식은 일정에 남겨 둬요.',
      caution: '쉰 만큼 한꺼번에 만회하려 들면 같은 부담이 돌아올 수 있어요.',
    }
  if (
    topic === '창작·프로젝트' &&
    /도움|미래|의미|쓸모|가치|계속할|유지할/.test(text) &&
    !branch &&
    !/공개할|출시할|배포할/.test(text)
  ) {
    const trial: Actions = {
      begin: '내가 해결하고 싶었던 불편을 하나 정하고, 이번 주에 직접 써서 얼마나 편해졌는지 봐요.',
      build: '다음 기능을 붙이기 전에 지금 버전을 일주일 동안 다시 쓰게 되는지 확인해요.',
      connect: '처음 보는 사람에게 맡겨 보고 설명 없이 어디까지 쓸 수 있는지 지켜봐요.',
      review:
        '배운 기술, 다시 쓴 사람, 유지에 든 시간을 나란히 적어 봐요. 가장 원했던 효과가 있었는지 보고 다음 작업을 정해요.',
      protect: '고치는 데 쓸 시간을 먼저 정해요. 그 안에서 자주 쓰이는 부분만 유지해도 충분해요.',
      wait: '다음 결정을 미루는 이유를 질문 하나로 적고 실제 사용할 한 사람에게 물어봐요.',
      leave: '지금 멈춰도 남는 코드나 경험을 정리해요. 그중 다음에 다시 쓰고 싶은 부분만 남겨도 돼요.',
      heal: '처음 이걸 만들고 싶었던 이유를 떠올려 봐요. 쉬고 난 뒤에도 즐거운 부분을 골라 가볍게 이어 가요.',
    }
    return {
      id: 'value',
      title: slow ? '쉬어도 남는 가치가 무엇인지 봐요' : '계속할 이유를 실제 쓰임에서 찾아봐요',
      action: trial[motif],
      signal:
        '새로 배운 걸 다른 곳에 쓰거나, 누군가 다시 찾거나, 만드는 일 자체가 즐거웠다면 서로 다른 종류의 성과예요.',
      caution: '들이는 시간이 늘 때는 기능을 더 붙이기 전에 처음 원했던 효과가 있는지 살펴요.',
    }
  }
  if (topic === '창작·프로젝트' && /공개|출시|배포|업로드|오픈/.test(text + branch)) {
    if (/공개했|출시했|배포했|올렸|오픈했|공개한뒤|출시후|배포후|이미공개/.test(text))
      return {
        id: 'published',
        title: '공개 뒤 실제로 쓰인 부분을 찾아봐요',
        action: slow
          ? '사용자가 중간에 나간 지점 하나를 직접 따라 해 봐요. 이유를 확인하기 전에는 기능 추가를 잠시 미뤄요.'
          : '다시 찾아온 사람에게 어떤 점 때문에 한 번 더 썼는지 물어보고 그 부분부터 다듬어요.',
        signal: '같은 불편이 반복해서 보고되거나 같은 기능을 다시 쓰는 사람이 있는지 봐요.',
        caution: '첫날 반응만으로 오래 쓸 사람의 규모를 단정하지 마세요.',
      }
    return {
      id: 'release',
      title: slow ? '공개를 막는 문제부터 좁혀 봐요' : '공개 후 확인할 한 가지를 정해요',
      action: launch[motif],
      signal: '처음 쓰는 사람이 설명 없이 핵심 과정을 마치는지 확인해요.',
      caution: '보기 좋은 부분만 손보다 사용을 막는 불편을 놓치기 쉬워요.',
    }
  }
}
