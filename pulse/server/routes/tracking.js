import { Router } from 'express'
import { query } from '../db.js'
import { requireAuth } from '../middleware/requireAuth.js'
import { ApiError, asyncHandler } from '../utils/http.js'
import {
  collectErrors,
  localDateTime,
  today,
  validateChoice,
  validateDate,
  validateDateTime,
  validateNumber,
  validateText,
} from '../utils/validateTracking.js'

const router = Router()

router.use(requireAuth)

const activityTypes = ['strength', 'walk', 'ride', 'mobility', 'hiit', 'yoga', 'sport', 'other']
const efforts = ['easy', 'steady', 'strong']
const mealTypes = ['breakfast', 'lunch', 'dinner', 'snack']
const qualities = ['poor', 'fair', 'good', 'great']
const tones = ['emerald', 'lime', 'blue', 'violet', 'amber', 'rose']

const defaultGoals = {
  move_goal_min: 60,
  hydration_goal_ml: 2400,
  sleep_goal_min: 8,
  calorie_goal: 2200,
}

const activityTones = {
  strength: 'emerald',
  walk: 'lime',
  ride: 'blue',
  mobility: 'violet',
  hiit: 'amber',
  yoga: 'violet',
  sport: 'lime',
  other: 'emerald',
}

const dayLabels = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']

function periodBounds(period, shift = 0) {
  const now = new Date()

  if (period === 'month') {
    return {
      start: new Date(now.getFullYear(), now.getMonth() + shift, 1),
      end: new Date(now.getFullYear(), now.getMonth() + shift + 1, 0, 23, 59, 59, 999),
    }
  }

  const base = new Date(now)
  base.setHours(0, 0, 0, 0)
  base.setDate(base.getDate() + shift * 7)
  const mondayOffset = (base.getDay() + 6) % 7
  const start = new Date(base)
  start.setDate(base.getDate() - mondayOffset)
  const end = new Date(start)
  end.setDate(start.getDate() + 6)
  end.setHours(23, 59, 59, 999)

  return { start, end }
}

function ymd(date) {
  const value = new Date(date)
  const offset = value.getTimezoneOffset() * 60000
  return new Date(value.getTime() - offset).toISOString().slice(0, 10)
}

function sqlDate(value) {
  return ymd(value)
}

function sqlDateTime(value) {
  return localDateTime(value)
}

function formatNumber(value) {
  return Math.round(Number(value) || 0).toLocaleString('en-US')
}

// mysql2 returns DATE/TIMESTAMP columns as Date objects. Calling String() on
// one yields "Sun Dec 06 2026 22:09:00 GMT+0100 (...)", and replacing the first
// space with "T" produces "SunTDec 06 ..." which never parses, so the value
// must be handled as a Date rather than a string.
function toDate(value) {
  if (value instanceof Date) return new Date(value.getTime())
  return new Date(String(value).replace(' ', 'T'))
}

function formatWhen(value) {
  const date = toDate(value)
  if (Number.isNaN(date.getTime())) return 'Recently'

  const time = date.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })
  const todayKey = today()
  const dateKey = ymd(date)
  const yesterday = new Date(`${todayKey}T00:00:00`)
  yesterday.setDate(yesterday.getDate() - 1)

  if (dateKey === todayKey) return `Today, ${time}`
  if (dateKey === ymd(yesterday)) return `Yesterday, ${time}`
  return `${date.toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}, ${time}`
}

function trendFor(current, previous) {
  if (!previous) return current > 0 ? 'New' : '+0%'
  const change = Math.round(((current - previous) / previous) * 100)
  if (change > 0) return `+${change}%`
  return `${change}%`
}

function calculateStreak(checkinDays) {
  const days = new Set(checkinDays.map((entry) => entry.day))
  const cursor = new Date(`${today()}T00:00:00`)

  if (!days.has(ymd(cursor))) cursor.setDate(cursor.getDate() - 1)

  let streak = 0
  while (days.has(ymd(cursor))) {
    streak += 1
    cursor.setDate(cursor.getDate() - 1)
  }

  return streak
}

async function findOwned(table, id, userId) {
  const rows = await query(`SELECT * FROM ${table} WHERE id = ? AND user_id = ?`, [id, userId])
  if (!rows[0]) throw new ApiError(404, 'Entry not found.')
  return rows[0]
}

function sendValidationError(res, details, message = 'Please check your details.') {
  return res.status(400).json({ error: message, details })
}

/* ---------------------------------- summary --------------------------------- */

router.get(
  '/summary',
  asyncHandler(async (req, res) => {
    const period = req.query.period === 'month' ? 'month' : 'week'
    const bounds = periodBounds(period)
    const previous = periodBounds(period, -1)
    const userId = req.user.id

    const [goalRows, workouts, workoutsPrevious, hydrationRows, mealRows, sleepRows, weekCheckins, streakCheckins] =
      await Promise.all([
        query('SELECT * FROM user_goals WHERE user_id = ?', [userId]),
        query(
          'SELECT * FROM workouts WHERE user_id = ? AND performed_at BETWEEN ? AND ? ORDER BY performed_at DESC',
          [userId, sqlDateTime(bounds.start), sqlDateTime(bounds.end)],
        ),
        query(
          'SELECT COALESCE(SUM(duration_min), 0) AS total FROM workouts WHERE user_id = ? AND performed_at BETWEEN ? AND ?',
          [userId, sqlDateTime(previous.start), sqlDateTime(previous.end)],
        ),
        query(
          'SELECT COALESCE(SUM(amount_ml), 0) AS total FROM hydration_entries WHERE user_id = ? AND logged_at BETWEEN ? AND ?',
          [userId, sqlDateTime(bounds.start), sqlDateTime(bounds.end)],
        ),
        query(
          'SELECT COALESCE(SUM(calories), 0) AS calories FROM meals WHERE user_id = ? AND logged_at BETWEEN ? AND ?',
          [userId, sqlDateTime(bounds.start), sqlDateTime(bounds.end)],
        ),
        query(
          'SELECT AVG(hours) AS average FROM sleep_entries WHERE user_id = ? AND logged_at BETWEEN ? AND ?',
          [userId, sqlDate(bounds.start), sqlDate(bounds.end)],
        ),
        query(
          "SELECT DISTINCT DATE_FORMAT(checkin_date, '%Y-%m-%d') AS day FROM habit_checkins WHERE user_id = ? AND checkin_date BETWEEN ? AND ?",
          [userId, sqlDate(bounds.start), sqlDate(bounds.end)],
        ),
        query(
          "SELECT DISTINCT DATE_FORMAT(checkin_date, '%Y-%m-%d') AS day FROM habit_checkins WHERE user_id = ? AND checkin_date >= ?",
          [userId, sqlDate(new Date(Date.now() - 90 * 24 * 60 * 60 * 1000))],
        ),
      ])

    const goals = { ...defaultGoals, ...(goalRows[0] || {}) }
    const activeMinutes = workouts.reduce((sum, item) => sum + Number(item.duration_min || 0), 0)
    const caloriesBurned = workouts.reduce((sum, item) => sum + Number(item.calories || 0), 0)
    const hydrationMl = Number(hydrationRows[0]?.total || 0)
    const mealCalories = Number(mealRows[0]?.calories || 0)
    const averageSleep = Number(sleepRows[0]?.average || 0)
    const streak = calculateStreak(streakCheckins)

    const label = period === 'month' ? 'month' : 'week'
    const chartGoal = period === 'month' ? Number(goals.move_goal_min) * 4 : Number(goals.move_goal_min)
    const weekCount = 7
    const monthCount = Math.ceil(
      new Date(bounds.end.getFullYear(), bounds.end.getMonth() + 1, 0).getDate() / 7,
    )
    const labels = period === 'month'
      ? Array.from({ length: monthCount }, (_, index) => `W${index + 1}`)
      : dayLabels
    const totals = labels.map(() => 0)

    workouts.forEach((workout) => {
      const date = toDate(workout.performed_at)
      if (Number.isNaN(date.getTime())) return

      const index = period === 'month'
        ? Math.min(labels.length - 1, Math.floor((date.getDate() - 1) / 7))
        : (date.getDay() + 6) % 7

      if (index >= 0) totals[index] += Number(workout.duration_min || 0)
    })

    const chart = {
      title: period === 'month' ? 'Monthly activity' : 'Weekly activity',
      subtitle: period === 'month' ? 'Minutes moved each week' : 'Minutes moved each day',
      goal: chartGoal,
      goalLabel: period === 'month' ? 'weekly goal' : 'daily goal',
      points: labels.map((labelText, index) => ({ label: labelText, value: totals[index] })),
      trend: trendFor(activeMinutes, Number(workoutsPrevious[0]?.total || 0)),
    }

    const metrics = [
      {
        key: 'active',
        label: 'Active minutes',
        value: activeMinutes,
        unit: 'min',
        note: `${chart.trend} vs last ${label}`,
        tone: 'emerald',
      },
      {
        key: 'calories',
        label: 'Calories burned',
        value: caloriesBurned,
        unit: 'kcal',
        note: `${formatNumber(caloriesBurned)} logged this ${label}`,
        tone: 'amber',
      },
      {
        key: 'hydration',
        label: 'Hydration',
        value: Number((hydrationMl / 1000).toFixed(1)),
        unit: 'L',
        note: `${Math.round((hydrationMl / Number(goals.hydration_goal_ml)) * 100) || 0}% of ${label}ly target`,
        tone: 'blue',
      },
      {
        key: 'sleep',
        label: 'Average sleep',
        value: Number(averageSleep.toFixed(1)),
        unit: 'hrs',
        note: `${Number(goals.sleep_goal_min)} hr goal`,
        tone: 'violet',
      },
      {
        key: 'streak',
        label: 'Current streak',
        value: streak,
        unit: streak === 1 ? 'day' : 'days',
        note: streak > 0 ? 'Keep it going' : 'Start a new streak',
        tone: 'lime',
      },
    ]

    const goalList = [
      {
        label: 'Move',
        value: Math.min(100, Math.round((activeMinutes / Number(goals.move_goal_min)) * 100) || 0),
        caption: `${formatNumber(activeMinutes)} of ${formatNumber(goals.move_goal_min)} min`,
        tone: 'emerald',
      },
      {
        label: 'Nourish',
        value: Math.min(100, Math.round((mealCalories / Number(goals.calorie_goal)) * 100) || 0),
        caption: `${formatNumber(mealCalories)} of ${formatNumber(goals.calorie_goal)} kcal`,
        tone: 'lime',
      },
      {
        label: 'Hydrate',
        value: Math.min(100, Math.round((hydrationMl / Number(goals.hydration_goal_ml)) * 100) || 0),
        caption: `${(hydrationMl / 1000).toFixed(1)} of ${(Number(goals.hydration_goal_ml) / 1000).toFixed(1)} L`,
        tone: 'blue',
      },
      {
        label: 'Rest',
        value: Math.min(100, Math.round((averageSleep / Number(goals.sleep_goal_min)) * 100) || 0),
        caption: `${averageSleep.toFixed(1)} of ${goals.sleep_goal_min} hrs`,
        tone: 'violet',
      },
    ]

    const completedDays = new Set(weekCheckins.map((entry) => entry.day))
    const monday = periodBounds('week').start
    const habits = dayLabels.map((labelText, index) => {
      const date = new Date(monday)
      date.setDate(monday.getDate() + index)
      return { label: labelText, complete: completedDays.has(ymd(date)) }
    })

    const activities = workouts.slice(0, 8).map((workout) => ({
      id: String(workout.id),
      type: workout.activity_type,
      title: workout.title,
      meta: `${workout.effort} · ${workout.activity_type}`,
      when: formatWhen(workout.performed_at),
      duration: `${workout.duration_min} min`,
      calories: `${workout.calories} kcal`,
      tone: activityTones[workout.activity_type] || 'emerald',
    }))

    const hasData =
      workouts.length > 0 ||
      hydrationMl > 0 ||
      mealCalories > 0 ||
      sleepRows[0]?.average != null ||
      weekCheckins.length > 0

    res.json({
      period,
      hasData,
      chart,
      metrics,
      goals: goalList,
      activities,
      habits,
      streak,
      goalSettings: goals,
      weekCount,
    })
  }),
)

/* ---------------------------------- workouts -------------------------------- */

router.get(
  '/workouts',
  asyncHandler(async (req, res) => {
    const rows = await query(
      'SELECT * FROM workouts WHERE user_id = ? ORDER BY performed_at DESC LIMIT 50',
      [req.user.id],
    )
    res.json({ workouts: rows })
  }),
)

router.post(
  '/workouts',
  asyncHandler(async (req, res) => {
    const activityType = req.body?.activityType
    const title = req.body?.title
    const durationMin = req.body?.durationMin
    const calories = req.body?.calories ?? 0
    const effort = req.body?.effort || 'steady'
    const performedAt = req.body?.performedAt

    const details = collectErrors([
      validateChoice(activityType, activityTypes, 'activity type'),
      validateText(title, 'Title', { max: 80 }),
      validateNumber(durationMin, 'Duration', { min: 1, max: 600 }),
      validateNumber(calories, 'Calories', { max: 10000 }),
      validateChoice(effort, efforts, 'effort'),
      validateDateTime(performedAt, 'Workout date'),
    ])
    if (details.length) return sendValidationError(res, details)

    const result = await query(
      `INSERT INTO workouts
        (user_id, activity_type, title, duration_min, calories, effort, performed_at, note)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        req.user.id,
        activityType,
        String(title).trim(),
        Math.round(Number(durationMin)),
        Math.round(Number(calories)),
        effort,
        sqlDateTime(performedAt),
        req.body?.note ? String(req.body.note).slice(0, 255) : null,
      ],
    )
    const rows = await query('SELECT * FROM workouts WHERE id = ?', [result.insertId])
    res.status(201).json({ workout: rows[0] })
  }),
)

router.delete(
  '/workouts/:id',
  asyncHandler(async (req, res) => {
    await query('DELETE FROM workouts WHERE id = ? AND user_id = ?', [req.params.id, req.user.id])
    res.json({ ok: true })
  }),
)

/* ----------------------------------- meals ---------------------------------- */

router.get(
  '/meals',
  asyncHandler(async (req, res) => {
    const rows = await query(
      'SELECT * FROM meals WHERE user_id = ? ORDER BY logged_at DESC LIMIT 50',
      [req.user.id],
    )
    res.json({ meals: rows })
  }),
)

router.post(
  '/meals',
  asyncHandler(async (req, res) => {
    const mealType = req.body?.mealType
    const foods = req.body?.foods
    const calories = req.body?.calories ?? 0
    const protein = req.body?.protein ?? 0
    const carbs = req.body?.carbs ?? 0
    const fat = req.body?.fat ?? 0
    const loggedAt = req.body?.loggedAt

    const details = collectErrors([
      validateChoice(mealType, mealTypes, 'meal type'),
      validateText(foods, 'Foods', { max: 255 }),
      validateNumber(calories, 'Calories', { max: 10000 }),
      validateNumber(protein, 'Protein', { max: 1000 }),
      validateNumber(carbs, 'Carbs', { max: 1000 }),
      validateNumber(fat, 'Fat', { max: 1000 }),
      validateDateTime(loggedAt, 'Meal date'),
    ])
    if (details.length) return sendValidationError(res, details)

    const result = await query(
      `INSERT INTO meals
        (user_id, meal_type, foods, calories, protein_g, carbs_g, fat_g, logged_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        req.user.id,
        mealType,
        String(foods).trim(),
        Math.round(Number(calories)),
        Number(protein),
        Number(carbs),
        Number(fat),
        sqlDateTime(loggedAt),
      ],
    )
    const rows = await query('SELECT * FROM meals WHERE id = ?', [result.insertId])
    res.status(201).json({ meal: rows[0] })
  }),
)

router.delete(
  '/meals/:id',
  asyncHandler(async (req, res) => {
    await query('DELETE FROM meals WHERE id = ? AND user_id = ?', [req.params.id, req.user.id])
    res.json({ ok: true })
  }),
)

/* --------------------------------- hydration -------------------------------- */

router.get(
  '/hydration',
  asyncHandler(async (req, res) => {
    const rows = await query(
      'SELECT * FROM hydration_entries WHERE user_id = ? ORDER BY logged_at DESC LIMIT 50',
      [req.user.id],
    )
    res.json({ entries: rows })
  }),
)

router.post(
  '/hydration',
  asyncHandler(async (req, res) => {
    const amountMl = req.body?.amountMl
    const loggedAt = req.body?.loggedAt

    const details = collectErrors([
      validateNumber(amountMl, 'Amount', { min: 50, max: 3000 }),
      validateDateTime(loggedAt, 'Hydration date'),
    ])
    if (details.length) return sendValidationError(res, details)

    const result = await query(
      'INSERT INTO hydration_entries (user_id, amount_ml, logged_at) VALUES (?, ?, ?)',
      [req.user.id, Math.round(Number(amountMl)), sqlDateTime(loggedAt)],
    )
    const rows = await query('SELECT * FROM hydration_entries WHERE id = ?', [result.insertId])
    res.status(201).json({ entry: rows[0] })
  }),
)

router.delete(
  '/hydration/:id',
  asyncHandler(async (req, res) => {
    await query('DELETE FROM hydration_entries WHERE id = ? AND user_id = ?', [req.params.id, req.user.id])
    res.json({ ok: true })
  }),
)

/* ---------------------------------- habits ---------------------------------- */

router.get(
  '/habits',
  asyncHandler(async (req, res) => {
    const rows = await query(
      `SELECT h.*,
        (SELECT COUNT(*) FROM habit_checkins c WHERE c.habit_id = h.id) AS checkin_count
       FROM habits h WHERE h.user_id = ? ORDER BY h.created_at DESC LIMIT 50`,
      [req.user.id],
    )
    res.json({ habits: rows })
  }),
)

router.get(
  '/habits/checkins',
  asyncHandler(async (req, res) => {
    const rows = await query(
      `SELECT habit_id, DATE_FORMAT(checkin_date, '%Y-%m-%d') AS date
       FROM habit_checkins
       WHERE user_id = ? AND checkin_date >= ?
       ORDER BY checkin_date DESC`,
      [req.user.id, sqlDate(new Date(Date.now() - 30 * 24 * 60 * 60 * 1000))],
    )
    res.json({ checkins: rows })
  }),
)

router.post(
  '/habits',
  asyncHandler(async (req, res) => {
    const name = req.body?.name
    const tone = req.body?.tone || 'emerald'

    const details = collectErrors([
      validateText(name, 'Habit name', { max: 80 }),
      validateChoice(tone, tones, 'color'),
    ])
    if (details.length) return sendValidationError(res, details)

    const result = await query(
      'INSERT INTO habits (user_id, name, tone) VALUES (?, ?, ?)',
      [req.user.id, String(name).trim(), tone],
    )
    const rows = await query('SELECT * FROM habits WHERE id = ?', [result.insertId])
    res.status(201).json({ habit: rows[0] })
  }),
)

router.post(
  '/habits/:id/checkin',
  asyncHandler(async (req, res) => {
    const date = req.body?.date || today()
    const details = collectErrors([validateDate(date, 'Check-in date')])
    if (details.length) return sendValidationError(res, details)

    await findOwned('habits', req.params.id, req.user.id)
    await query(
      'INSERT IGNORE INTO habit_checkins (habit_id, user_id, checkin_date) VALUES (?, ?, ?)',
      [req.params.id, req.user.id, date],
    )
    res.status(201).json({ ok: true, date })
  }),
)

router.delete(
  '/habits/:id/checkin',
  asyncHandler(async (req, res) => {
    const date = req.query.date || today()
    const details = collectErrors([validateDate(date, 'Check-in date')])
    if (details.length) return sendValidationError(res, details)

    await findOwned('habits', req.params.id, req.user.id)
    await query(
      'DELETE FROM habit_checkins WHERE habit_id = ? AND user_id = ? AND checkin_date = ?',
      [req.params.id, req.user.id, date],
    )
    res.json({ ok: true })
  }),
)

router.delete(
  '/habits/:id',
  asyncHandler(async (req, res) => {
    await query('DELETE FROM habits WHERE id = ? AND user_id = ?', [req.params.id, req.user.id])
    res.json({ ok: true })
  }),
)

/* ----------------------------------- sleep ---------------------------------- */

router.get(
  '/sleep',
  asyncHandler(async (req, res) => {
    const rows = await query(
      'SELECT * FROM sleep_entries WHERE user_id = ? ORDER BY logged_at DESC LIMIT 50',
      [req.user.id],
    )
    res.json({ entries: rows })
  }),
)

router.post(
  '/sleep',
  asyncHandler(async (req, res) => {
    const hours = req.body?.hours
    const quality = req.body?.quality || 'good'
    const loggedAt = req.body?.loggedAt || today()
    const note = req.body?.note

    const details = collectErrors([
      validateNumber(hours, 'Hours', { min: 0.5, max: 16 }),
      validateChoice(quality, qualities, 'sleep quality'),
      validateDate(loggedAt, 'Sleep date'),
    ])
    if (details.length) return sendValidationError(res, details)

    const result = await query(
      'INSERT INTO sleep_entries (user_id, hours, quality, logged_at, note) VALUES (?, ?, ?, ?, ?)',
      [
        req.user.id,
        Number(hours),
        quality,
        loggedAt,
        note ? String(note).slice(0, 255) : null,
      ],
    )
    const rows = await query('SELECT * FROM sleep_entries WHERE id = ?', [result.insertId])
    res.status(201).json({ entry: rows[0] })
  }),
)

router.delete(
  '/sleep/:id',
  asyncHandler(async (req, res) => {
    await query('DELETE FROM sleep_entries WHERE id = ? AND user_id = ?', [req.params.id, req.user.id])
    res.json({ ok: true })
  }),
)

/* ---------------------------------- weight ---------------------------------- */

router.get(
  '/weight',
  asyncHandler(async (req, res) => {
    const rows = await query(
      'SELECT * FROM weight_entries WHERE user_id = ? ORDER BY logged_at DESC LIMIT 50',
      [req.user.id],
    )
    res.json({ entries: rows })
  }),
)

router.post(
  '/weight',
  asyncHandler(async (req, res) => {
    const kg = req.body?.kg
    const loggedAt = req.body?.loggedAt || today()

    const details = collectErrors([
      validateNumber(kg, 'Weight', { min: 20, max: 400 }),
      validateDate(loggedAt, 'Weight date'),
    ])
    if (details.length) return sendValidationError(res, details)

    const result = await query(
      'INSERT INTO weight_entries (user_id, kg, logged_at) VALUES (?, ?, ?)',
      [req.user.id, Number(kg), loggedAt],
    )
    const rows = await query('SELECT * FROM weight_entries WHERE id = ?', [result.insertId])
    res.status(201).json({ entry: rows[0] })
  }),
)

router.delete(
  '/weight/:id',
  asyncHandler(async (req, res) => {
    await query('DELETE FROM weight_entries WHERE id = ? AND user_id = ?', [req.params.id, req.user.id])
    res.json({ ok: true })
  }),
)

/* ----------------------------------- goals ---------------------------------- */

router.get(
  '/goals',
  asyncHandler(async (req, res) => {
    const rows = await query('SELECT * FROM user_goals WHERE user_id = ?', [req.user.id])
    await query('INSERT IGNORE INTO user_goals (user_id) VALUES (?)', [req.user.id])
    const saved = rows[0] || { ...defaultGoals }
    res.json({ goals: { ...defaultGoals, ...saved } })
  }),
)

router.put(
  '/goals',
  asyncHandler(async (req, res) => {
    const moveGoalMin = req.body?.moveGoalMin
    const hydrationGoalMl = req.body?.hydrationGoalMl
    const sleepGoalMin = req.body?.sleepGoalMin
    const calorieGoal = req.body?.calorieGoal

    const details = collectErrors([
      validateNumber(moveGoalMin, 'Move goal', { min: 5, max: 600 }),
      validateNumber(hydrationGoalMl, 'Hydration goal', { min: 500, max: 10000 }),
      validateNumber(sleepGoalMin, 'Sleep goal', { min: 4, max: 14 }),
      validateNumber(calorieGoal, 'Calorie goal', { min: 800, max: 8000 }),
    ])
    if (details.length) return sendValidationError(res, details)

    await query(
      `INSERT INTO user_goals
        (user_id, move_goal_min, hydration_goal_ml, sleep_goal_min, calorie_goal)
       VALUES (?, ?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE
        move_goal_min = VALUES(move_goal_min),
        hydration_goal_ml = VALUES(hydration_goal_ml),
        sleep_goal_min = VALUES(sleep_goal_min),
        calorie_goal = VALUES(calorie_goal)`,
      [
        req.user.id,
        Math.round(Number(moveGoalMin)),
        Math.round(Number(hydrationGoalMl)),
        Number(sleepGoalMin),
        Math.round(Number(calorieGoal)),
      ],
    )
    const rows = await query('SELECT * FROM user_goals WHERE user_id = ?', [req.user.id])
    res.json({ goals: rows[0] })
  }),
)

export default router
