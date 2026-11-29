import { describe, expect, it } from 'vitest'
import { buildWeeklyActivity, summarizePerformance } from './progress'

describe('buildWeeklyActivity', () => {
  it('counts completed sessions in Monday-based weeks and ignores planned workouts', () => {
    const now = new Date(2026, 10, 29, 12)
    const result = buildWeeklyActivity([
      { status: 'completed', completed_at: new Date(2026, 10, 24, 9).toISOString() },
      { status: 'completed', completed_at: new Date(2026, 10, 25, 9).toISOString() },
      { status: 'planned', completed_at: new Date(2026, 10, 26, 9).toISOString() },
      { status: 'completed', completed_at: new Date(2026, 10, 17, 9).toISOString() },
    ], now, 2)
    expect(result.map((week) => week.sessions)).toEqual([1, 2])
  })

  it('returns the requested number of empty weeks', () => {
    expect(buildWeeklyActivity([], new Date(2026, 10, 29), 8)).toHaveLength(8)
    expect(buildWeeklyActivity([], new Date(2026, 10, 29), 8).every((week) => week.sessions === 0)).toBe(true)
  })
})

describe('summarizePerformance', () => {
  it('calculates completed sets, reps and volume while excluding unfinished sets', () => {
    expect(summarizePerformance([
      { reps: 10, weight_kg: 20, completed: true },
      { reps: 8, weight_kg: 25, completed: true },
      { reps: 12, weight_kg: 10, completed: false },
    ])).toEqual({ completedSets: 2, totalReps: 18, volumeKg: 400 })
  })

  it('handles bodyweight sets with no recorded load', () => {
    expect(summarizePerformance([{ reps: 15, weight_kg: null, completed: true }])).toEqual({ completedSets: 1, totalReps: 15, volumeKg: 0 })
  })
})
