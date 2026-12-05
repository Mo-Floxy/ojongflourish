import { Clock3, Dumbbell, ListChecks } from 'lucide-react'
import TopicPage from '../components/TopicPage.jsx'

export default function Workouts() {
  return (
    <TopicPage
      eyebrow="Workout Studio · Live"
      title={<>Train with intention, not guesswork.</>}
      description="A calm, focused studio for strength, mobility and movement. Log sessions in seconds and see your active minutes and calories add up."
      image="/images/uploads/workout-man.png"
      imageAlt="Man preparing a dumbbell for a training session"
      imageLabel="LIVE · WORKOUT STUDIO"
      points={[
        {
          icon: Dumbbell,
          title: 'Log any session in seconds',
          text: 'Choose strength, walk, ride, mobility, HIIT, yoga or sport, then add duration, effort and calories.',
        },
        {
          icon: ListChecks,
          title: 'A clean session history',
          text: 'Review your latest workouts and remove anything you logged by mistake — your history stays private.',
        },
        {
          icon: Clock3,
          title: 'Weekly totals that make sense',
          text: 'Your dashboard tracks active minutes, calories burned and recent activity against your movement goal.',
        },
      ]}
      related={['workout-studio', 'progress-analytics', 'sleep-tracking']}
      ctaTitle="Stronger starts with a plan."
      ctaText="Workout logging is live in your tracking studio. Create an account to log your first session."
    />
  )
}
