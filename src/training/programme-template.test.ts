import { describe, expect, it } from 'vitest'
import { buildProgrammeTemplate } from './programme-template'

const catalogue = [
  { id: 'goblet-squat', name: 'Goblet squat', equipment: 'Dumbbell', locations: ['gym', 'home'] },
  { id: 'push-up', name: 'Push-up', equipment: 'Bodyweight', locations: ['gym', 'home'] },
  { id: 'db-row', name: 'Dumbbell row', equipment: 'Dumbbell', locations: ['gym', 'home'] },
  { id: 'lat-pulldown', name: 'Lat pulldown', equipment: 'Cable machine', locations: ['gym'] },
]

describe('buildProgrammeTemplate', () => {
  it('creates the requested number of days and respects home equipment', () => {
    const result = buildProgrammeTemplate(catalogue, { location: 'home', days_per_week: 3, equipment: [] })
    expect(result).toHaveLength(3)
    expect(result.every((day) => day.exercises.every((exercise) => exercise.equipment === 'Bodyweight'))).toBe(true)
  })

  it('uses the selected gym equipment and excludes unavailable machines', () => {
    const result = buildProgrammeTemplate(catalogue, { location: 'gym', days_per_week: 2, equipment: ['Dumbbell'] })
    const ids = result.flatMap((day) => day.exercises.map((exercise) => exercise.id))
    expect(ids).toContain('goblet-squat')
    expect(ids).toContain('push-up')
    expect(ids).not.toContain('lat-pulldown')
  })

  it('caps the weekly schedule at seven sessions', () => {
    expect(buildProgrammeTemplate(catalogue, { location: 'both', days_per_week: 9, equipment: ['Dumbbell'] })).toHaveLength(7)
  })
})
