import {
  Sun,
  Sparkles,
  Heart,
  MessageCircleHeart,
  Mail,
  House,
  Users,
  BriefcaseBusiness,
  Compass,
  Store,
  Palette,
  GraduationCap,
  Wallet,
  ChartNoAxesCombined,
  KeyRound,
  Leaf,
  type LucideIcon,
} from 'lucide-react'
import type { Topic } from './tarotReading'

const icons: Record<Topic, LucideIcon> = {
  '오늘의 운세': Sun,
  종합: Sparkles,
  '연애·관계': Heart,
  '썸·속마음': MessageCircleHeart,
  '연락·재회': Mail,
  '결혼·가족': House,
  '친구·모임': Users,
  '생활·마음': Leaf,
  '직업·진로': Compass,
  '취업·이직': BriefcaseBusiness,
  '사업·부업': Store,
  '창작·프로젝트': Palette,
  '금전·소비': Wallet,
  '자산·투자': ChartNoAxesCombined,
  '학업·시험': GraduationCap,
  '이사·주거': KeyRound,
}

export function TarotTopics({ choose }: { choose: (topic: Topic) => void }) {
  return (
    <section className="stack surface panel tarot choose-topic">
      <h1>어떤 주제로 볼까요?</h1>
      <div className="topic-grid" role="group" aria-label="타로 주제 선택">
        {(Object.keys(icons) as Topic[]).map((topic) => {
          const Icon = icons[topic]
          return (
            <button key={topic} onClick={() => choose(topic)}>
              <Icon />
              {topic}
            </button>
          )
        })}
      </div>
    </section>
  )
}
