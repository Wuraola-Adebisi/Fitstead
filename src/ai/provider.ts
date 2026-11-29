export type TrainingAssistantContext = {
  question: string
  profile: { goal: string; location: string; experience: string; days_per_week: number; session_minutes: number; equipment: string[] }
  completedSessions: number
  scheduledSessions: number
}
export interface TrainingAssistantProvider {
  respond(context: TrainingAssistantContext): string
}
