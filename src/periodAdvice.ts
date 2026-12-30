type Period = '대운' | '세운' | '월운'

const themes: Record<string, { interest: string; condition: string; actions: [string, string, string] }> = {
  비견: {
    interest: '내 방식으로 결정하고 싶은 일',
    condition: '혼자 정할 수 있는 범위가 중요해요',
    actions: ['내 판단으로 끝까지 맡아 보고 싶은 일을 하나 정해 경험을 쌓아 봐요.', '올해 일에서 일정·방법·가격 중 내가 정할 수 있는 조건을 하나 확보해 봐요.', '미뤄 둔 결정 하나를 골라 내가 정할 부분과 의견을 구할 부분을 나눠 봐요.'],
  },
  겁재: {
    interest: '동료와 함께 시작하는 일',
    condition: '사람과 자원을 어떻게 나눌지가 중요해요',
    actions: ['함께 일할 사람을 고를 때 역할, 비용, 성과를 나누는 방식까지 맞는지 봐요.', '공동 작업은 한 건부터 해보고, 시간과 보상을 각자 얼마나 가져가는지 확인해요.', '함께 돈이나 시간을 쓰는 약속이 있다면 각자 맡을 몫과 기한을 메시지로 남겨요.'],
  },
  식신: {
    interest: '손에 익은 기술로 결과물을 만드는 일',
    condition: '꾸준히 끝낼 수 있는 작업량이 중요해요',
    actions: ['다음에도 써먹을 수 있도록 잘하는 일을 문서, 작업 방식, 결과물로 조금씩 쌓아 봐요.', '익숙한 기술로 끝낼 프로젝트 하나를 골라 완료 기준과 공개할 때를 정해 봐요.', '진행 중인 일 하나의 범위를 줄여 이번 달 안에 끝낼 수 있게 잡아 봐요.'],
  },
  상관: {
    interest: '불편한 방식에 새 대안을 내는 일',
    condition: '바꾸고 싶은 방식과 지켜야 할 기준을 조율할 일이 생길 수 있어요',
    actions: ['반복해서 맡는 문제 중 직접 개선할 여지가 있는 일을 고르고, 개선 전후를 기록해요.', '오래 걸리는 작업 한 건에 새 방법을 써 보고 줄어든 시간과 오류를 함께 비교해요.', '이번 달에 거슬렸던 절차 하나를 골라 작게 고쳐 보고, 필요한 사람에게 결과를 보여줘요.'],
  },
  편재: {
    interest: '새로운 수입원이나 협업을 시험하는 일',
    condition: '새 제안을 맡은 뒤 실제로 남는 시간과 보상이 중요해요',
    actions: ['새 수입원은 한 건씩 시험하고, 반복해서 의뢰가 들어오는지와 실제로 남는 수입을 봐요.', '새 제안 하나를 기존 일과 나란히 두고 보상에서 예상 비용과 추가 시간을 빼 봐요.', '관심 가는 제안이 있다면 필요한 시간과 비용부터 확인하고 한 번 해볼 범위를 정해요.'],
  },
  정재: {
    interest: '수입과 일정을 안정적으로 굴리는 일',
    condition: '꾸준히 유지할 수 있는 시간과 비용이 중요해요',
    actions: ['지속할 수 있는 일에 시간을 확보하고, 수입과 고정비가 어떻게 바뀌는지 주기적으로 봐요.', '꾸준히 남기고 싶은 성과를 하나 정하고, 월별로 실제 수입이나 작업 시간을 기록해요.', '늘어난 반복 비용이나 일정 한 가지를 골라 들인 시간만큼 돌아오는 게 있는지 봐요.'],
  },
  편관: {
    interest: '기한이 짧거나 난도가 높은 과제를 맡는 일',
    condition: '요구받는 속도와 내가 쓸 수 있는 지원을 맞추는 게 중요해요',
    actions: ['큰 역할을 맡기 전에 바쁜 시기에 인력·일정·우선순위를 조정할 수 있는지 확인해요.', '새 과제의 마감과 검수 기준을 확인하고, 기존 일 중 넘길 항목을 같이 정해요.', '촉박한 요청이 겹치면 먼저 끝낼 한 건과 미룰 수 있는 일을 요청자와 합의해요.'],
  },
  정관: {
    interest: '공식적인 역할을 맡거나 기준을 맞추는 일',
    condition: '책임의 범위와 결정할 권한이 중요해요',
    actions: ['직함이나 계약이 바뀔 때 맡는 결과, 직접 정하는 범위, 보상이 같이 움직이는지 봐요.', '새 역할을 맡기 전에 평가 기준과 내가 정할 수 있는 일을 각각 한 문장으로 적어 봐요.', '구두로 받은 요청은 담당자와 마감, 완료 기준을 한 번 더 맞춰요.'],
  },
  편인: {
    interest: '익숙한 문제를 다른 관점으로 살피는 일',
    condition: '혼자 집중해 조사하고 시험할 시간이 중요해요',
    actions: ['오래 궁금했던 주제로 자료와 사례를 쌓고, 어떤 질문에 답할 수 있는지 가끔 정리해요.', '올해 풀어 보고 싶은 문제 하나를 골라 기존 방법과 다른 접근을 한 건에 시험해요.', '궁금한 것 하나를 정해 사례 두 개를 비교하고, 내 상황에 적용할 한 가지를 적어요.'],
  },
  정인: {
    interest: '배우고 정리하거나 도움을 받아 다음 일을 준비하는 일',
    condition: '시간을 내어 익히고 도움을 구할 여건이 중요해요',
    actions: ['오래 써먹을 지식과 도움을 청할 사람을 쌓아 두고, 실제 일에 한 번씩 써 봐요.', '올해 맡고 싶은 일에 필요한 기술 하나를 골라 짧은 실습과 피드백으로 익혀요.', '막힌 일 한 건을 골라 어떤 자료나 검토가 필요한지 구체적으로 요청해요.'],
  },
}

export function periodAdvice(label: string, gods: string) {
  const index = (['대운', '세운', '월운'] as Period[]).findIndex((period) => period === label)
  const [top, bottom] = gods.split(' · ')
  const above = themes[top]
  const below = themes[bottom]
  if (index < 0 || !above || !below) return undefined
  return {
    explanation: `${above.interest}에 관심이 갈 수 있어요. 실제로는 ${below.condition}.`,
    action: above.actions[index],
  }
}

const groups: Record<string, string> = {
  비견: '자율과 협업', 겁재: '자율과 협업',
  식신: '표현과 제작', 상관: '표현과 제작',
  정재: '수입과 운영', 편재: '수입과 운영',
  정관: '역할과 기준', 편관: '역할과 기준',
  정인: '학습과 준비', 편인: '학습과 준비',
}

export function periodBridge(previousGods: string, nextGods: string) {
  const first = previousGods.split(' · ')[0]
  const next = nextGods.split(' · ')[0]
  if (!themes[first] || !themes[next]) return undefined
  if (first === next) return `앞 시기부터 이어진 주제예요. ${themes[next].condition}.`
  if (groups[first] === groups[next]) return `${groups[next]}에 대한 관심은 이어져요. 이번에는 ${themes[next].condition}.`
  return `앞 시기에 하던 일을 이어가면서 ${themes[next].interest}도 살펴볼 만해요.`
}
