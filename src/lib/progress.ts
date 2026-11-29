export type CompletedWorkout = { completed_at?: string | null; status: string }
export type SetPerformance = { reps: number | null; weight_kg: number | null; completed: boolean }
export type WeeklyActivity = { key: string; label: string; sessions: number }

function startOfWeek(date: Date): Date {
  const start = new Date(date.getFullYear(), date.getMonth(), date.getDate())
  const day = (start.getDay() + 6) % 7
  start.setDate(start.getDate() - day)
  start.setHours(0, 0, 0, 0)
  return start
}

export function buildWeeklyActivity(workouts: CompletedWorkout[], now = new Date(), weekCount = 8): WeeklyActivity[] {
  const currentWeek = startOfWeek(now)
  return Array.from({ length: weekCount }, (_, index) => {
    const week = new Date(currentWeek)
    week.setDate(week.getDate() - (weekCount - index - 1) * 7)
    const nextWeek = new Date(week)
    nextWeek.setDate(nextWeek.getDate() + 7)
    const sessions = workouts.filter((workout) => {
      if (workout.status !== 'completed' || !workout.completed_at) return false
      const completedAt = new Date(workout.completed_at)
      return completedAt >= week && completedAt < nextWeek
    }).length
    return {
      key: [week.getFullYear(), String(week.getMonth() + 1).padStart(2, '0'), String(week.getDate()).padStart(2, '0')].join('-'),
      label: week.toLocaleDateString(undefined, { month: 'short', day: 'numeric' }),
      sessions,
    }
  })
}

export function summarizePerformance(sets: SetPerformance[]) {
  const completedSets = sets.filter((set) => set.completed)
  const totalReps = completedSets.reduce((sum, set) => sum + (Number(set.reps) || 0), 0)
  const volumeKg = completedSets.reduce((sum, set) => sum + (Number(set.reps) || 0) * (Number(set.weight_kg) || 0), 0)
  return { completedSets: completedSets.length, totalReps, volumeKg: Math.round(volumeKg) }
}
