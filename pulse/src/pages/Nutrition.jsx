import { Apple, BarChart3, NotebookPen } from 'lucide-react'
import TopicPage from '../components/TopicPage.jsx'

export default function Nutrition() {
  return (
    <TopicPage
      eyebrow="Nutrition & Hydration · Live"
      title={<>Fuel your day with clarity.</>}
      description="Logging food and water should be useful, not exhausting. PULSE turns everyday entries into simple totals you can act on."
      image="/images/uploads/meal.png"
      imageAlt="Colorful healthy bowl and smoothie on a dark table"
      imageLabel="LIVE · NUTRITION TRACKER"
      imageClassName="topic__image--meal"
      points={[
        {
          icon: NotebookPen,
          title: 'Meal logging, made quick',
          text: 'Add foods, meal type, calories and macros in one short form — no complicated workflow.',
        },
        {
          icon: BarChart3,
          title: 'Macros in context',
          text: 'See protein, carbs and fats alongside your daily nutrition goal so the bigger picture stays clear.',
        },
        {
          icon: Apple,
          title: 'Hydration stays visible',
          text: 'Log water with quick glass presets or any custom amount and watch your daily target fill.',
        },
      ]}
      related={['nutrition-tracker', 'hydration-tracker', 'habit-builder']}
      ctaTitle="Better fuel, better days."
      ctaText="Nutrition and hydration tracking are live in your tracking studio. Create an account to start logging."
    />
  )
}
