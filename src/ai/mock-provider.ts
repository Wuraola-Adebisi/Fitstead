import type { TrainingAssistantContext, TrainingAssistantProvider } from './provider'

const mockProvider: TrainingAssistantProvider = {
  respond({ question, profile, completedSessions, scheduledSessions }) {
    const q = question.toLowerCase()
    if (q.includes('home') || q.includes('equipment')) return 'For your ' + profile.location + ' setup, build sessions around squat, hinge, push, pull, and core patterns. Your listed equipment is ' + (profile.equipment.join(', ') || 'not specified') + '. Choose movements you can perform with control and safe setup.'
    if (q.includes('schedule') || q.includes('time') || q.includes('busy')) return 'Your profile is set to ' + profile.days_per_week + ' training days per week and ' + profile.session_minutes + ' minutes per session. You currently have ' + scheduledSessions + ' planned sessions. Protect recovery time and schedule only the sessions you can repeat consistently.'
    if (q.includes('progress') || q.includes('plateau') || q.includes('history')) return 'Your history contains ' + completedSessions + ' completed sessions. Compare repetitions, load, and consistency across similar workouts. If performance stalls, review recovery, technique, and whether the current plan is realistic before adding more volume.'
    if (q.includes('goal') || q.includes('muscle') || q.includes('strength')) return 'Your selected goal is ' + profile.goal.replaceAll('-', ' ') + ' and your experience level is ' + profile.experience + '. Keep your programme aligned with that goal and repeat key movements long enough to measure progress. Increase difficulty gradually.'
    return 'Start with a manageable session, keep one or two reps in reserve on most sets, and record what you complete. Build up gradually rather than changing everything at once. Your current plan is ' + profile.days_per_week + ' days per week at about ' + profile.session_minutes + ' minutes per session.'
  },
}
export function mockTrainingAssistant(context: TrainingAssistantContext): string { return mockProvider.respond(context) }
