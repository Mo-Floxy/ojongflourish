import {
  Activity,
  Apple,
  Bike,
  BrainCircuit,
  Droplets,
  Dumbbell,
  Flame,
  Footprints,
  MoonStar,
  Repeat2,
  Timer,
  TrendingUp,
  Utensils,
} from 'lucide-react'

export const periodOptions = [
  { value: 'week', label: 'This week' },
  { value: 'month', label: 'This month' },
]

export const sampleByPeriod = {
  week: {
    chart: {
      title: 'Weekly activity',
      subtitle: 'Sample minutes moved each day',
      goal: 60,
      goalLabel: 'daily goal',
      points: [
        { label: 'Mon', value: 42 },
        { label: 'Tue', value: 68 },
        { label: 'Wed', value: 51 },
        { label: 'Thu', value: 84 },
        { label: 'Fri', value: 62 },
        { label: 'Sat', value: 92 },
        { label: 'Sun', value: 74 },
      ],
      trend: '+12%',
    },
    metrics: [
      {
        icon: Activity,
        label: 'Active minutes',
        value: '248',
        unit: 'min',
        note: '+12% vs last week',
        tone: 'emerald',
      },
      {
        icon: Flame,
        label: 'Calories burned',
        value: '2,940',
        unit: 'kcal',
        note: '+8% vs last week',
        tone: 'amber',
      },
      {
        icon: Droplets,
        label: 'Hydration',
        value: '6.4',
        unit: 'L',
        note: '82% of weekly target',
        tone: 'blue',
      },
      {
        icon: MoonStar,
        label: 'Average sleep',
        value: '7.2',
        unit: 'hrs',
        note: '+0.4 hrs vs last week',
        tone: 'violet',
      },
      {
        icon: Repeat2,
        label: 'Current streak',
        value: '12',
        unit: 'days',
        note: 'Personal best',
        tone: 'lime',
      },
    ],
  },
  month: {
    chart: {
      title: 'Monthly activity',
      subtitle: 'Sample minutes moved each week',
      goal: 240,
      goalLabel: 'weekly goal',
      points: [
        { label: 'W1', value: 210 },
        { label: 'W2', value: 248 },
        { label: 'W3', value: 232 },
        { label: 'W4', value: 342 },
      ],
      trend: '+18%',
    },
    metrics: [
      {
        icon: Activity,
        label: 'Active minutes',
        value: '1,032',
        unit: 'min',
        note: '+18% vs last month',
        tone: 'emerald',
      },
      {
        icon: Flame,
        label: 'Calories burned',
        value: '12,480',
        unit: 'kcal',
        note: '+11% vs last month',
        tone: 'amber',
      },
      {
        icon: Droplets,
        label: 'Hydration',
        value: '27.8',
        unit: 'L',
        note: '89% of monthly target',
        tone: 'blue',
      },
      {
        icon: MoonStar,
        label: 'Average sleep',
        value: '7.1',
        unit: 'hrs',
        note: '+0.2 hrs vs last month',
        tone: 'violet',
      },
      {
        icon: Repeat2,
        label: 'Best streak',
        value: '18',
        unit: 'days',
        note: 'Set this month',
        tone: 'lime',
      },
    ],
  },
}

export const goals = [
  { label: 'Move', value: 84, caption: '50 of 60 min', icon: Activity, tone: 'emerald' },
  { label: 'Nourish', value: 72, caption: '1,640 of 2,200 kcal', icon: Apple, tone: 'lime' },
  { label: 'Hydrate', value: 82, caption: '1.9 of 2.4 L', icon: Droplets, tone: 'blue' },
  { label: 'Rest', value: 91, caption: '7h 20m logged', icon: MoonStar, tone: 'violet' },
]

export const initialActivities = [
  {
    id: 'sample-1',
    icon: Dumbbell,
    title: 'Strength circuit',
    meta: 'Full body · 4 sets',
    when: 'Today, 7:30 AM',
    duration: '42 min',
    calories: '310 kcal',
    tone: 'emerald',
  },
  {
    id: 'sample-2',
    icon: Footprints,
    title: 'Morning walk',
    meta: 'Steady pace · 4.2 km',
    when: 'Yesterday, 6:45 AM',
    duration: '38 min',
    calories: '220 kcal',
    tone: 'lime',
  },
  {
    id: 'sample-3',
    icon: Bike,
    title: 'Ride',
    meta: 'Intervals · 14.8 km',
    when: 'Thursday, 5:10 PM',
    duration: '54 min',
    calories: '460 kcal',
    tone: 'blue',
  },
  {
    id: 'sample-4',
    icon: Timer,
    title: 'Mobility flow',
    meta: 'Recovery · gentle',
    when: 'Wednesday, 8:15 PM',
    duration: '18 min',
    calories: '85 kcal',
    tone: 'violet',
  },
]

export const quickAddOptions = [
  { value: 'strength', label: 'Strength session', icon: Dumbbell },
  { value: 'walk', label: 'Walk', icon: Footprints },
  { value: 'ride', label: 'Ride', icon: Bike },
  { value: 'mobility', label: 'Mobility flow', icon: Timer },
]

export const habits = [
  { label: 'Mon', complete: true },
  { label: 'Tue', complete: true },
  { label: 'Wed', complete: true },
  { label: 'Thu', complete: true },
  { label: 'Fri', complete: true },
  { label: 'Sat', complete: true },
  { label: 'Sun', complete: false },
]

export const quickActions = [
  { to: '/features/workout-studio', label: 'Workout Studio', caption: 'Plan your next session', icon: Dumbbell },
  { to: '/features/nutrition-tracker', label: 'Nutrition', caption: 'Log a meal', icon: Utensils },
  { to: '/features/hydration-tracker', label: 'Hydration', caption: 'Track a glass', icon: Droplets },
  { to: '/features/habit-builder', label: 'Habits', caption: 'Keep the streak', icon: Repeat2 },
  { to: '/features/sleep-tracking', label: 'Sleep', caption: 'Review your rest', icon: MoonStar },
  { to: '/features/ai-wellness-coach', label: 'AI Coach', caption: 'Get a suggestion', icon: BrainCircuit },
]
