export type TemplateExercise = { id: string; name: string; equipment: string; locations?: string[]; location?: string[] }
export type TemplateProfile = { location: string; days_per_week: number; equipment: string[] }
export type ProgrammeDayTemplate = { title: string; focus: string; exercises: TemplateExercise[] }

const focusBlocks = [
  { title: 'Session 1', focus: 'Full body', ids: ['goblet-squat', 'push-up', 'db-row', 'glute-bridge', 'plank'] },
  { title: 'Session 2', focus: 'Strength', ids: ['rdl', 'bench-press', 'lat-pulldown', 'reverse-lunge', 'dead-bug'] },
  { title: 'Session 3', focus: 'Conditioning & core', ids: ['reverse-lunge', 'shoulder-press', 'db-row', 'calf-raise', 'dead-bug'] },
  { title: 'Session 4', focus: 'Lower body & core', ids: ['goblet-squat', 'rdl', 'glute-bridge', 'calf-raise', 'plank'] },
  { title: 'Session 5', focus: 'Upper body', ids: ['push-up', 'db-row', 'shoulder-press', 'lat-pulldown', 'dead-bug'] },
  { title: 'Session 6', focus: 'Full body', ids: ['reverse-lunge', 'bench-press', 'db-row', 'glute-bridge', 'plank'] },
  { title: 'Session 7', focus: 'Movement & core', ids: ['goblet-squat', 'push-up', 'glute-bridge', 'calf-raise', 'dead-bug'] },
]

function isAvailable(exercise: TemplateExercise, profile: TemplateProfile): boolean {
  const locations = (exercise.locations ?? exercise.location ?? []).map((value) => value.toLowerCase())
  const locationMatch = profile.location === 'both'
    ? locations.includes('home') || locations.includes('gym')
    : locations.includes(profile.location.toLowerCase())
  if (!locationMatch) return false
  const equipment = exercise.equipment.toLowerCase()
  if (equipment.includes('bodyweight')) return true
  return profile.equipment.some((item) => equipment.includes(item.toLowerCase()))
}

export function buildProgrammeTemplate(exercises: TemplateExercise[], profile: TemplateProfile): ProgrammeDayTemplate[] {
  const available = new Map(exercises.filter((exercise) => isAvailable(exercise, profile)).map((exercise) => [exercise.id, exercise]))
  const fallback = exercises.filter((exercise) => available.has(exercise.id))
  const count = Math.max(1, Math.min(7, profile.days_per_week || 3))
  return Array.from({ length: count }, (_, index) => {
    const block = focusBlocks[index]
    const selected = block.ids.map((id) => available.get(id)).filter((exercise): exercise is TemplateExercise => Boolean(exercise))
    const unique = selected.length ? selected : fallback.slice(0, 4)
    return { title: block.title, focus: block.focus, exercises: unique.slice(0, 6) }
  })
}
