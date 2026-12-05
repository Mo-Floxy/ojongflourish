import {
  Activity,
  Apple,
  BrainCircuit,
  Droplets,
  MoonStar,
  Repeat2,
  TrendingUp,
} from 'lucide-react'

export const features = [
  {
    slug: 'workout-studio',
    name: 'Workout Studio',
    icon: Activity,
    tagline: 'Train with intention.',
    description:
      'Log strength, walks, rides and mobility sessions, then see your active minutes and calories add up.',
    detail:
      'Choose an activity, add duration, effort and calories, and save it in seconds. Your dashboard turns everyday sessions into weekly totals you can actually use.',
    accent: 'emerald',
    stat: 'Every session counts',
    highlights: [
      'Quick workout logging',
      'Duration, effort and calories',
      'Recent session history',
    ],
  },
  {
    slug: 'nutrition-tracker',
    name: 'Nutrition Tracker',
    icon: Apple,
    tagline: 'Fuel the right way.',
    description:
      'Log meals with calories and macros, and keep your daily nutrition goal in view.',
    detail:
      'Add what you ate, the meal type and the numbers that matter. PULSE keeps protein, carbs and fats alongside your daily target so the picture stays clear.',
    accent: 'lime',
    stat: 'Calories and macros',
    highlights: [
      'Quick meal logging',
      'Protein, carbs and fat totals',
      'Daily nutrition goal',
    ],
  },
  {
    slug: 'hydration-tracker',
    name: 'Hydration Tracker',
    icon: Droplets,
    tagline: 'Small sips, big difference.',
    description:
      'Log water in seconds and watch your daily hydration target fill up.',
    detail:
      'Tap a glass preset or enter any amount. Your dashboard keeps today’s intake and weekly hydration progress visible without turning it into a chore.',
    accent: 'blue',
    stat: 'Daily water goals',
    highlights: [
      'One-tap glass presets',
      'Custom amounts',
      'Daily hydration progress',
    ],
  },
  {
    slug: 'habit-builder',
    name: 'Habit Builder',
    icon: Repeat2,
    tagline: 'Consistency, built in.',
    description:
      'Create daily routines, check in with one tap and protect the streak you are building.',
    detail:
      'Small, repeatable actions are easier to keep than big resolutions. Add a habit, check in each day and watch your consistency take shape.',
    accent: 'amber',
    stat: 'Streaks that stick',
    highlights: [
      'Daily habit check-ins',
      'Visual streak tracking',
      'Simple habit list',
    ],
  },
  {
    slug: 'sleep-tracking',
    name: 'Sleep Tracking',
    icon: MoonStar,
    tagline: 'Recover on purpose.',
    description:
      'Record sleep hours and quality, and see how rest lines up with your energy.',
    detail:
      'Keep a simple nightly record with optional notes. Your dashboard turns it into an average so patterns are easier to spot.',
    accent: 'violet',
    stat: 'Nightly records',
    highlights: [
      'Simple sleep records',
      'Quality notes',
      'Weekly sleep average',
    ],
  },
  {
    slug: 'progress-analytics',
    name: 'Progress Analytics',
    icon: TrendingUp,
    tagline: 'See what is changing.',
    description:
      'Turn your activity and weight data into readable trends, reports and meaningful milestones.',
    detail:
      'Numbers mean more in context. PULSE turns scattered entries into a clear story of what is working and where to adjust.',
    accent: 'forest',
    stat: 'Trends, not noise',
    highlights: [
      'Weight and activity trends',
      'Weekly and monthly reports',
      'Milestone tracking',
    ],
  },
  {
    slug: 'ai-wellness-coach',
    name: 'AI Wellness Coach',
    icon: BrainCircuit,
    tagline: 'Guidance that adapts.',
    description:
      'Get personalized suggestions and AI-generated wellness plans that evolve with your goals.',
    detail:
      'A thoughtful coaching layer that considers your habits, training and recovery to suggest realistic next steps — never generic advice.',
    accent: 'rose',
    stat: 'Personalized plans',
    highlights: [
      'Context-aware suggestions',
      'Adaptable weekly plans',
      'Goal-focused check-ins',
    ],
  },
]

export const getFeature = (slug) => features.find((feature) => feature.slug === slug)
