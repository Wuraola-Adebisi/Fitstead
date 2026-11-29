import { useEffect, useState } from 'react'
import type { ReactNode } from 'react'
import { Activity, BarChart3, Clock3, Dumbbell } from 'lucide-react'
import { supabase } from '../lib/supabase'
import { buildWeeklyActivity, summarizePerformance } from '../lib/progress'
import type { CompletedWorkout, SetPerformance } from '../lib/progress'

type ProgressWorkout = CompletedWorkout & { id: string; title: string }
type Props = { userId: string; workouts: ProgressWorkout[] }
type PerformanceRow = SetPerformance

export function ProgressInsights({ userId, workouts }: Props) {
  const [sets, setSets] = useState<PerformanceRow[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true
    async function loadPerformance() {
      if (!supabase) { setLoading(false); return }
      setLoading(true)
      const { data, error: queryError } = await supabase
        .from('exercise_sets')
        .select('reps,weight_kg,completed,workout_exercises!inner(workout_id,workouts!inner(user_id,status))')
        .eq('workout_exercises.workouts.user_id', userId)
        .eq('workout_exercises.workouts.status', 'completed')
      if (!active) return
      if (queryError) setError('Performance details could not be loaded. Your session history is still available.')
      setSets((data ?? []) as PerformanceRow[])
      setLoading(false)
    }
    void loadPerformance()
    return () => { active = false }
  }, [userId, workouts.length])

  const weekly = buildWeeklyActivity(workouts)
  const performance = summarizePerformance(sets)
  const maxSessions = Math.max(1, ...weekly.map((week) => week.sessions))
  const activeWeeks = weekly.filter((week) => week.sessions > 0).length
  const completedSessions = workouts.filter((workout) => workout.status === 'completed').length
  const averageWeekly = (weekly.reduce((sum, week) => sum + week.sessions, 0) / weekly.length).toFixed(1)

  return <>
    <div className="metric-grid">
      <Metric label="Completed sessions" value={String(completedSessions)} note="All-time total" icon={<Activity size={16}/>}/>
      <Metric label="Completed sets" value={loading ? '…' : String(performance.completedSets)} note="Across logged workouts" icon={<Dumbbell size={16}/>}/>
      <Metric label="Training volume" value={loading ? '…' : performance.volumeKg.toLocaleString() + ' kg'} note="Reps × recorded load" icon={<BarChart3 size={16}/>}/>
      <Metric label="Average per week" value={averageWeekly} note={activeWeeks + ' active weeks in this view'} icon={<Clock3 size={16}/>}/>
    </div>
    <section className="workspace-panel analytics-panel">
      <div className="panel-title"><div><span className="eyebrow">CONSISTENCY</span><h2>Sessions over the last eight weeks</h2></div><span className="analytics-total">{weekly.reduce((sum, week) => sum + week.sessions, 0)} sessions</span></div>
      <div className="weekly-chart" role="img" aria-label={weekly.map((week) => week.label + ': ' + week.sessions + ' sessions').join(', ')}>
        {weekly.map((week) => <div className="weekly-column" key={week.key}><div className="weekly-track"><span style={{ height: (week.sessions / maxSessions * 100) + '%' }} /></div><b>{week.sessions}</b><small>{week.label}</small></div>)}
      </div>
      <p className="analytics-footnote">A completed session is counted in the week it was finished. Planned workouts are not included.</p>{weekly.every(week=>week.sessions===0)&&<div className="analytics-empty"><Activity size={20}/><div><b>Your consistency timeline starts with your first completed session.</b><p>Schedule a workout, record the sets you complete, and this chart will begin showing your weekly activity.</p></div></div>}<p className="analytics-footnote">Training volume uses completed repetitions multiplied by recorded external load. Bodyweight work without a recorded load is not included in the volume total.</p>
      {error && <p className="analytics-error" role="status">{error}</p>}
    </section>
    <section className="workspace-panel">
      <span className="eyebrow">TRAINING HISTORY</span><h2>Recent completed sessions</h2>
      {completedSessions ? workouts.filter((workout) => workout.status === 'completed').slice(0, 12).map((workout) => <div className="workout-row" key={workout.id}><div><b>{workout.title}</b><small>{workout.completed_at ? new Date(workout.completed_at).toLocaleDateString() : 'Completion date unavailable'}</small></div><span className="status-pill completed">completed</span></div>) : <div className="empty-message"><Activity size={20}/><p>Complete and log workouts to build your training history. Your weekly consistency and performance totals will update as you go.</p></div>}
    </section>
  </>
}

function Metric({ label, value, note, icon }: { label: string; value: string; note: string; icon: ReactNode }) {
  return <div className="metric-card"><div className="metric-label">{icon}<span>{label}</span></div><b>{value}</b><small>{note}</small></div>
}
