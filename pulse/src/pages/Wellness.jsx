import { BrainCircuit, MoonStar, Repeat2 } from 'lucide-react'
import TopicPage from '../components/TopicPage.jsx'

export default function Wellness() {
  return (
    <TopicPage
      eyebrow="Habits & Sleep · Live"
      title={<>Wellness is more than movement.</>}
      description="Lasting progress lives in the small things you repeat. PULSE keeps habits, check-ins and sleep records simple, private and easy to review."
      image="/images/uploads/sleep.png"
      imageAlt="Woman resting peacefully in a calm, dark bedroom"
      imageLabel="LIVE · HABITS & SLEEP"
      points={[
        {
          icon: Repeat2,
          title: 'Habits that actually stick',
          text: 'Create small daily routines, check in with one tap and protect the streak you are building.',
        },
        {
          icon: MoonStar,
          title: 'Sleep you can understand',
          text: 'Record hours and quality with optional notes, then see your weekly average on the dashboard.',
        },
        {
          icon: BrainCircuit,
          title: 'Coaching is on the roadmap',
          text: 'Personalised AI guidance is planned for a future release. For now, your own tracked data stays front and centre.',
        },
      ]}
      related={['habit-builder', 'sleep-tracking', 'ai-wellness-coach']}
      ctaTitle="Small rituals. Real change."
      ctaText="Habit and sleep tracking are live in your tracking studio. Personalised coaching is on the roadmap."
    />
  )
}
