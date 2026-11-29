import { useEffect, useMemo, useState } from 'react'
import type { FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Activity, ArrowLeft, CalendarDays, Check, ChevronDown, CircleHelp, Dumbbell, House, LogOut, MessageCircle, Plus, Save, Search, Settings, Trash2 } from 'lucide-react'
import { useAuth } from '../auth/AuthProvider'
import { supabase } from '../lib/supabase'
import { exercises as seedExercises } from '../data/exercises'
import { mockTrainingAssistant } from '../ai/mock-provider'
import { ProgressInsights } from './ProgressInsights'
import { buildProgrammeTemplate } from '../training/programme-template'

type Exercise = { id:string; name:string; muscle_group?:string; muscle?:string; equipment:string; locations?:string[]; location?:string[]; level:string; description:string; instructions?:string[] }
type Profile = { display_name:string; goal:string; location:string; experience:string; days_per_week:number; session_minutes:number; equipment:string[]; unit_system:string }
type Workout = { id:string; title:string; status:string; planned_date?:string|null; started_at?:string|null; completed_at?:string|null; duration_seconds?:number|null; notes?:string|null }
type Plan = { id:string; title:string; goal:string|null; duration_weeks:number; status:string; starts_on:string|null }
type PlanDay = { id:string; week_id:string; day_number:number; title:string; focus:string|null; week_number:number; plan_title:string }
const defaultProfile:Profile = { display_name:'', goal:'build-consistency', location:'both', experience:'beginner', days_per_week:3, session_minutes:45, equipment:[], unit_system:'metric' }
const nav = [['overview','My space'],['training','Training plan'],['workouts','Workouts'],['exercises','Exercise library'],['progress','Progress'],['coach','Training assistant'],['profile','Fitness profile']] as const

export function Workspace() {
  const { user, signOut } = useAuth()
  const navigate = useNavigate()
  const [tab,setTab] = useState<(typeof nav)[number][0]>('overview')
  const [showOnboarding,setShowOnboarding] = useState(false)
  const [mobileNav,setMobileNav] = useState(false)
  const [profile,setProfile] = useState<Profile>(defaultProfile)
  const [workouts,setWorkouts] = useState<Workout[]>([])
  const [plans,setPlans] = useState<Plan[]>([])
  const [planDays,setPlanDays] = useState<PlanDay[]>([])
  const [selectedPlanDay,setSelectedPlanDay] = useState('')
  const [prescriptions,setPrescriptions] = useState<Record<string,{sets:number;reps:string}>>({})
  const [exerciseNames,setExerciseNames] = useState<Record<string,string>>({})
  const [catalogue,setCatalogue] = useState<Exercise[]>([])
  const [loading,setLoading] = useState(true)
  const [error,setError] = useState('')
  const [notice,setNotice] = useState('')
  const [search,setSearch] = useState('')
  const [filter,setFilter] = useState('all')
  const [selected,setSelected] = useState<Exercise|null>(null)
  const [builder,setBuilder] = useState(false)
  const [selectedIds,setSelectedIds] = useState<string[]>([])
  const [workoutTitle,setWorkoutTitle] = useState('My workout')
  const [plannedDate,setPlannedDate] = useState(new Date().toISOString().slice(0,10))
  const [programmeTitle,setProgrammeTitle] = useState('My training programme')
  const [coachInput,setCoachInput] = useState('')
  const [coachAnswer,setCoachAnswer] = useState('')
  const [activeWorkout,setActiveWorkout] = useState<Workout|null>(null)
  const [setLogs,setSetLogs] = useState<Record<string,{reps:string;weight:string;done:boolean}>>({})
  const [duration,setDuration] = useState('45')
  const [notes,setNotes] = useState('')

  async function refresh() {
    if (!supabase || !user) return
    setLoading(true); setError('')
    const [p, f, w, plansResult, ex] = await Promise.all([
      supabase.from('profiles').select('display_name,onboarding_completed').eq('id',user.id).maybeSingle(),
      supabase.from('fitness_profiles').select('*').eq('user_id',user.id).maybeSingle(),
      supabase.from('workouts').select('*').eq('user_id',user.id).order('created_at',{ascending:false}).limit(100),
      supabase.from('training_plans').select('*').eq('user_id',user.id).order('created_at',{ascending:false}),
      supabase.from('exercises').select('*').order('name'),
    ])
    if (p.error || f.error || w.error || plansResult.error) setError('Some account data could not be loaded. Check your Supabase migrations and table permissions.')
    setProfile({ ...defaultProfile, ...(f.data ?? {}), display_name:p.data?.display_name ?? '' })
    if (p.data && p.data.onboarding_completed === false) { setShowOnboarding(true); setTab('profile') }
    setWorkouts(w.data ?? [])
    setPlans(plansResult.data ?? [])
    const planRows = plansResult.data ?? []
    const { data: weekRows } = planRows.length ? await supabase.from('plan_weeks').select('id,plan_id,week_number').in('plan_id',planRows.map(plan=>plan.id)) : { data: [] }
    const weeks = weekRows ?? []
    const { data: dayRows } = weeks.length ? await supabase.from('plan_days').select('id,week_id,day_number,title,focus').in('week_id',weeks.map(week=>week.id)) : { data: [] }
    setPlanDays((dayRows ?? []).map(day=>({ ...day, week_number:weeks.find(week=>week.id===day.week_id)?.week_number ?? 1, plan_title:planRows.find(plan=>plan.id===weeks.find(week=>week.id===day.week_id)?.plan_id)?.title ?? 'Training programme' })))
    setCatalogue(ex.data?.length ? ex.data : seedExercises.map(x=>({ ...x, muscle_group:x.muscle })))
    setLoading(false)
  }
  useEffect(()=>{ void refresh() },[user?.id])
  const completed = workouts.filter(w=>w.status==='completed')
  const totalMinutes = completed.reduce((sum,w)=>sum+Math.round((w.duration_seconds ?? 0)/60),0)
  const today = new Date().toLocaleDateString('en-CA')
  const monday = new Date(); monday.setHours(0,0,0,0); monday.setDate(monday.getDate()-((monday.getDay()+6)%7))
  const completedThisWeek = completed.filter(w=>w.completed_at && new Date(w.completed_at)>=monday).length
  const upcomingWorkouts = workouts.filter(w=>w.status==='planned' && w.planned_date && w.planned_date>=today).sort((a,b)=>(a.planned_date??'').localeCompare(b.planned_date??'')).slice(0,4)
  const filteredExercises = useMemo(()=>catalogue.filter(ex=>{
    const match = (ex.name+' '+(ex.muscle_group ?? ex.muscle ?? '')+' '+ex.equipment).toLowerCase().includes(search.toLowerCase())
    const places = ex.locations ?? ex.location ?? []
    return match && (filter==='all' || places.some(x=>x.toLowerCase()===filter))
  }),[catalogue,search,filter])
  async function saveProfile(e:FormEvent) {
    e.preventDefault(); if(!supabase||!user)return
    setError(''); setNotice('')
    const [a,b] = await Promise.all([
      supabase.from('profiles').upsert({id:user.id,display_name:profile.display_name,onboarding_completed:true}),
      supabase.from('fitness_profiles').upsert({user_id:user.id,goal:profile.goal,location:profile.location,experience:profile.experience,days_per_week:profile.days_per_week,session_minutes:profile.session_minutes,equipment:profile.equipment,unit_system:profile.unit_system}),
    ])
    if(a.error||b.error){setError(a.error?.message ?? b.error?.message ?? 'Could not save profile');return}
    setNotice('Your fitness profile has been saved.')
    setShowOnboarding(false)
  }
  async function loadPlanDay(dayId:string) {
    setSelectedPlanDay(dayId);setSelectedIds([]);setPrescriptions({})
    if(!supabase||!dayId)return
    const {data,error:loadError}=await supabase.from('planned_exercises').select('exercise_id,sets,rep_min,rep_max').eq('plan_day_id',dayId).order('position')
    if(loadError){setError(loadError.message);return}
    const rows=data??[]
    setSelectedIds(rows.map(row=>row.exercise_id))
    setPrescriptions(Object.fromEntries(rows.map(row=>[row.exercise_id,{sets:row.sets,reps:row.rep_min&&row.rep_max?row.rep_min+'–'+row.rep_max:'8–12'}])))
  }
  async function createWorkout(e:FormEvent) {
    e.preventDefault(); if(!supabase||!user||selectedIds.length===0)return
    setError(''); setNotice('')
    const {data,error:insertError}=await supabase.from('workouts').insert({user_id:user.id,title:workoutTitle,status:'planned',planned_date:plannedDate,plan_day_id:selectedPlanDay || null}).select().single()
    if(insertError||!data){setError(insertError?.message ?? 'Could not create workout');return}
    const rows=selectedIds.map((id,i)=>{const ex=catalogue.find(x=>x.id===id)!;const prescription=prescriptions[id];return {workout_id:data.id,exercise_id:id,exercise_name_snapshot:ex.name,muscle_group_snapshot:ex.muscle_group??ex.muscle??'',position:i+1,prescribed_sets:prescription?.sets??3,prescribed_reps:prescription?.reps??'8–12'}})
    const {error:exerciseError}=await supabase.from('workout_exercises').insert(rows)
    if(exerciseError){await supabase.from('workouts').delete().eq('id',data.id);setError(exerciseError.message);return}
    setBuilder(false);setSelectedIds([]);setSelectedPlanDay('');setPrescriptions({});setNotice('Workout added to your schedule with its planned exercises.');await refresh()
  }
  async function createProgramme(e:FormEvent) {
    e.preventDefault();if(!supabase||!user)return
    const {data,error:planError}=await supabase.from('training_plans').insert({user_id:user.id,title:programmeTitle,goal:profile.goal,duration_weeks:4,status:'active',starts_on:new Date().toISOString().slice(0,10)}).select().single()
    if(planError||!data){setError(planError?.message??'Could not create programme');return}
    const weekRows=Array.from({length:4},(_,i)=>({plan_id:data.id,week_number:i+1}))
    const {data:weeks,error:weekError}=await supabase.from('plan_weeks').insert(weekRows).select()
    if(weekError||!weeks){setError(weekError?.message??'Programme created, but weeks could not be added');return}
    const templates=buildProgrammeTemplate(catalogue,profile)
    const days=weeks.flatMap(week=>templates.map((template,index)=>({week_id:week.id,day_number:index+1,title:template.title,focus:template.focus})))
    const {data:createdDays,error:dayError}=await supabase.from('plan_days').insert(days).select('id,week_id,day_number')
    if(dayError||!createdDays){setError(dayError?.message??'Programme days could not be created');return}
    const plannedRows=createdDays.flatMap(day=>templates[day.day_number-1].exercises.map((exercise,index)=>({plan_day_id:day.id,exercise_id:exercise.id,position:index+1,sets:3,rep_min:8,rep_max:12,rest_seconds:profile.experience==='beginner'?90:75})))
    if(plannedRows.length){const {error:plannedError}=await supabase.from('planned_exercises').insert(plannedRows);if(plannedError){setError('Programme structure was created, but exercise prescriptions could not be saved: '+plannedError.message);return}}
    setNotice('Your four-week programme is ready. Each training day now has exercises and set-and-rep targets you can turn into a scheduled workout.');await refresh()
  }
  async function startWorkout(workout:Workout) {
    if(!supabase)return
    const {error:e}=await supabase.from('workouts').update({status:'in-progress',started_at:workout.started_at??new Date().toISOString()}).eq('id',workout.id)
    if(e){setError(e.message);return}
    const {data:items,error:itemError}=await supabase.from('workout_exercises').select('id,exercise_name_snapshot,prescribed_sets').eq('workout_id',workout.id).order('position')
    if(itemError){setError(itemError.message);return}
    const itemIds=(items??[]).map(item=>item.id)
    const {data:savedSets,error:savedSetError}=itemIds.length?await supabase.from('exercise_sets').select('workout_exercise_id,set_number,reps,weight_kg,completed').in('workout_exercise_id',itemIds):{data:[],error:null}
    if(savedSetError){setError(savedSetError.message);return}
    const savedByKey=new Map((savedSets??[]).map(row=>[row.workout_exercise_id+'-'+row.set_number,row]))
    const initial:Record<string,{reps:string;weight:string;done:boolean}>={}
    const names:Record<string,string>={}
    for(const item of items??[]){for(let i=1;i<=Math.max(1,item.prescribed_sets??3);i++){const key=item.id+'-'+i;const saved=savedByKey.get(key);initial[key]={reps:String(saved?.reps??10),weight:saved?.weight_kg==null?'':String(saved.weight_kg),done:Boolean(saved?.completed)};names[key]=item.exercise_name_snapshot}}
    setExerciseNames(names)
    setSetLogs(initial);setNotes(workout.notes??'');setDuration(String(Math.max(1,Math.round((workout.duration_seconds??0)/60))||profile.session_minutes));setActiveWorkout(workout);await refresh()
  }
  async function finishWorkout() {
    if(!supabase||!activeWorkout)return
    const {data:items,error:itemsError}=await supabase.from('workout_exercises').select('id,prescribed_sets').eq('workout_id',activeWorkout.id)
    if(itemsError){setError(itemsError.message);return}
    const rows=(items??[]).flatMap(item=>Array.from({length:Math.max(1,item.prescribed_sets??3)},(_,i)=>{
      const value=setLogs[item.id+'-'+(i+1)]??{reps:'0',weight:'',done:false}
      return {workout_exercise_id:item.id,set_number:i+1,reps:Number(value.reps)||0,weight_kg:Number(value.weight)||0,completed:value.done}
    }))
    const {error:logError}=await supabase.from('exercise_sets').upsert(rows,{onConflict:'workout_exercise_id,set_number'})
    if(logError){setError(logError.message);return}
    const {error:finishError}=await supabase.from('workouts').update({status:'completed',completed_at:new Date().toISOString(),duration_seconds:(Number(duration)||45)*60,notes}).eq('id',activeWorkout.id)
    if(finishError){setError(finishError.message);return}
    setActiveWorkout(null);setNotice('Workout completed. Your performance has been saved.');await refresh()
  }
  async function removeWorkout(id:string){if(!supabase)return;const {error:e}=await supabase.from('workouts').delete().eq('id',id);if(e)setError(e.message);else await refresh()}
  function askCoach(e:FormEvent){e.preventDefault();setCoachAnswer(mockTrainingAssistant({question:coachInput,profile,completedSessions:completed.length,scheduledSessions:workouts.filter(w=>w.status==='planned').length}))}
  const title=nav.find(x=>x[0]===tab)?.[1]??'My space'
  return <div className="app-shell"><aside className={mobileNav ? "app-sidebar mobile-open" : "app-sidebar"}><Link to="/" className="wordmark"><span className="brand-mark"><Activity size={16}/></span>fitstead<span>.</span></Link><p className="sidebar-caption">YOUR TRAINING SPACE</p><nav>{nav.map(([id,label])=><button key={id} className={tab===id?'app-nav active':'app-nav'} onClick={()=>{setTab(id);setActiveWorkout(null);setMobileNav(false)}}>{id==='overview'?<House/>:id==='training'?<CalendarDays/>:id==='workouts'?<Dumbbell/>:id==='exercises'?<Search/>:id==='progress'?<Activity/>:id==='coach'?<MessageCircle/>:<Settings/>}{label}</button>)}</nav><div className="sidebar-user"><div className="user-avatar">{(profile.display_name||user?.email||'F').slice(0,1).toUpperCase()}</div><div><b>{profile.display_name||'Your account'}</b><small>{user?.email}</small></div><button aria-label="Sign out" onClick={async()=>{await signOut();navigate('/')}}><LogOut size={16}/></button></div></aside>
    <main className="app-main"><header className="app-topbar"><button className="mobile-app-menu" onClick={()=>setMobileNav(!mobileNav)}>Menu</button><div><span>FITSTEAD /</span> {title.toUpperCase()}</div><button onClick={async()=>{await signOut();navigate('/')}}>Sign out <LogOut size={15}/></button></header><div className="workspace-content">{showOnboarding && <div className="onboarding-banner"><b>Let’s set your baseline.</b><span>Tell Fitstead what you’re working towards and how you prefer to train. Save your profile to finish onboarding.</span></div>}
      {error&&<div className="notice error-notice">{error}<button onClick={()=>setError('')}>Dismiss</button></div>}{notice&&<div className="notice success-notice">{notice}<button onClick={()=>setNotice('')}>Dismiss</button></div>}
      {loading?<div className="loading-screen">Loading your training data…</div>:activeWorkout?<section className="workspace-panel"><button className="back-link" onClick={()=>setActiveWorkout(null)}><ArrowLeft size={15}/> Back to workouts</button><span className="eyebrow">SESSION IN PROGRESS</span><h1>{activeWorkout.title}</h1><p>Record each set as you go. Weight is stored in kilograms.</p><label className="inline-field">Session duration (minutes)<input type="number" min="1" value={duration} onChange={e=>setDuration(e.target.value)}/></label>
        <div className="session-progress"><b>{Object.values(setLogs).filter(value=>value.done).length} of {Object.keys(setLogs).length} sets completed</b><div className="target-track"><span style={{width:(Object.keys(setLogs).length?Object.values(setLogs).filter(value=>value.done).length/Object.keys(setLogs).length*100:0)+'%'}}/></div></div><div className="log-list">{Object.entries(setLogs).map(([key,value])=><div className="log-row" key={key}><label><input type="checkbox" checked={value.done} onChange={e=>setSetLogs(old=>({...old,[key]:{...old[key],done:e.target.checked}}))}/> {exerciseNames[key]??'Exercise'} · Set {key.split('-').at(-1)}</label><label>Reps<input aria-label={'Reps for '+(exerciseNames[key]??'exercise')+' set '+key.split('-').at(-1)} type="number" min="0" value={value.reps} onChange={e=>setSetLogs(old=>({...old,[key]:{...old[key],reps:e.target.value}}))}/></label><label>kg<input aria-label={'Weight in kilograms for '+(exerciseNames[key]??'exercise')+' set '+key.split('-').at(-1)} type="number" min="0" step=".5" value={value.weight} onChange={e=>setSetLogs(old=>({...old,[key]:{...old[key],weight:e.target.value}}))}/></label></div>)}</div><label className="form-label">Session notes<textarea value={notes} onChange={e=>setNotes(e.target.value)} rows={3}/></label><button className="button button-dark" onClick={()=>void finishWorkout()}><Check size={16}/> Complete workout</button></section>
      :<><div className="workspace-heading"><div><span className="eyebrow">{tab==='overview'?'YOUR SPACE / TODAY':'YOUR TRAINING / '+title.toUpperCase()}</span><h1>{showOnboarding?'Let’s set up your training.':tab==='overview'?`Welcome back${profile.display_name.trim()?', '+profile.display_name.trim().split(/\s+/)[0]:''}.`:title}</h1><p>{tab==='overview'?'Make a little room for movement today. Your routine should fit your life, not the other way around.':tab==='training'?'Create programmes and schedule sessions around your week.':tab==='workouts'?'Plan a session, start training, and record your performance.':tab==='exercises'?'Find movements that fit your equipment and training environment.':tab==='progress'?'Use your training history to understand consistency over time.':tab==='coach'?'A contextual, rules-based training helper. Not a live AI coach.':'Set your training preferences and keep your profile current.'}</p></div>{tab!=='profile'&&<button className="button button-dark" onClick={()=>{setBuilder(true);setTab('workouts')}}><Plus size={16}/> {tab==='overview'?'Plan a session':'New workout'}</button>}</div>
      {tab==='overview'&&<><div className="personal-home"><section className="personal-hero"><div className="personal-hero-copy"><span className="personal-date">{new Intl.DateTimeFormat(undefined,{weekday:'long',month:'long',day:'numeric'}).format(new Date())}</span><h2>A little progress<br/>goes a long way.</h2><p>{completed.length?`You’ve shown up ${completed.length} ${completed.length===1?'time':'times'} so far. Keep finding a rhythm that works for you.`:'No need to have it all figured out. Start with one session, then take it from there.'}</p><button onClick={()=>setTab('training')}>See my training plan <ArrowLeft size={15}/></button></div><img src="https://images.pexels.com/photos/2294361/pexels-photo-2294361.jpeg?auto=compress&cs=tinysrgb&w=1000" alt="Athlete preparing for a workout"/></section><div className="personal-week-layout"><section className="personal-week-card"><span className="personal-kicker">YOUR WEEK</span><h2>Find your rhythm.</h2><div className="personal-week-count"><b>{completedThisWeek}</b><span>of {profile.days_per_week} planned training {profile.days_per_week===1?'day':'days'}</span></div><div className="personal-progress-track"><span style={{width:Math.min(100,completedThisWeek/Math.max(1,profile.days_per_week)*100)+'%'}}/></div><p>{completedThisWeek>=profile.days_per_week?'You’ve reached the goal you set for this week. Take a moment to enjoy that.':completedThisWeek===0?'Your week is still open. Pick a day and make a little time for yourself.':`${profile.days_per_week-completedThisWeek} more ${profile.days_per_week-completedThisWeek===1?'session':'sessions'} to meet your weekly intention. No pressure to rush it.`}</p><button onClick={()=>setTab('progress')}>Look at my progress <ArrowLeft size={14}/></button></section><section className="personal-next"><div className="personal-section-heading"><div><span className="personal-kicker">WHEN YOU’RE READY</span><h2>Coming up</h2></div><button onClick={()=>setTab('workouts')}>My schedule</button></div>{upcomingWorkouts.length?upcomingWorkouts.map(w=><WorkoutRow key={w.id} workout={w} onStart={()=>void startWorkout(w)}/>):<div className="personal-empty"><p>Nothing planned just yet. That’s alright. Choose a day that feels manageable and put something on the calendar.</p><button className="button button-outline" onClick={()=>{setBuilder(true);setTab('workouts')}}>Plan a session</button></div>}</section></div><section className="personal-history"><div className="personal-section-heading"><div><span className="personal-kicker">YOUR TRAINING JOURNAL</span><h2>Sessions you’ve put in</h2></div><button onClick={()=>setTab('workouts')}>See all sessions</button></div>{completed.slice(0,5).length?completed.slice(0,5).map(w=><WorkoutRow key={w.id} workout={w} onStart={()=>void startWorkout(w)}/>):<div className="personal-empty"><p>Your completed sessions will live here. Start wherever you are; you don’t need a perfect week to begin.</p><button className="button button-outline" onClick={()=>{setBuilder(true);setTab('workouts')}}>Build my first session</button></div>}</section><div className="personal-footer-note"><span>Made for your life, not the other way around.</span><button onClick={()=>setTab('profile')}>Adjust my preferences</button></div></div></>}
      {tab==='training'&&<div className="workspace-columns"><section className="workspace-panel"><div className="panel-title"><div><span className="eyebrow">PROGRAMMES</span><h2>Your training programmes</h2></div></div><form className="inline-create" onSubmit={createProgramme}><input value={programmeTitle} onChange={e=>setProgrammeTitle(e.target.value)} aria-label="Programme name"/><button className="button button-dark">Create programme</button></form>{plans.length?plans.map(p=><div className="programme-row" key={p.id}><div><b>{p.title}</b><small>{p.duration_weeks} weeks · {p.goal??'Personal goal'} · {p.status}</small></div><span>{p.starts_on??'No start date'}</span></div>):<Empty text="No programmes yet. Create a four-week structure based on your current profile."/>}</section><section className="workspace-panel"><span className="eyebrow">WEEKLY STRUCTURE</span><h2>Your preferred rhythm</h2><p className="muted">{profile.days_per_week} training days per week · {profile.session_minutes} minutes per session · {profile.location==='both'?'Home and gym':profile.location}</p><button className="button button-outline" onClick={()=>setTab('profile')}>Edit preferences</button><p className="small-note">Choose a programme day in the workout builder to load its prescribed exercises and turn it into a scheduled workout.</p></section></div>}
      {tab==='workouts'&&<><div className="workspace-panel"><div className="panel-title"><div><span className="eyebrow">SCHEDULE & HISTORY</span><h2>Your sessions</h2></div><button className="button button-dark" onClick={()=>setBuilder(!builder)}><Plus size={15}/> Build a workout</button></div>{builder&&<form className="builder" onSubmit={createWorkout}><div className="builder-fields"><label>Workout name<input value={workoutTitle} onChange={e=>setWorkoutTitle(e.target.value)} required/></label><label>Schedule date<input type="date" value={plannedDate} onChange={e=>setPlannedDate(e.target.value)} required/></label><label>Programme day<select value={selectedPlanDay} onChange={e=>void loadPlanDay(e.target.value)}><option value="">Standalone session</option>{planDays.map(day=><option key={day.id} value={day.id}>{day.plan_title} · Week {day.week_number}, {day.title}</option>)}</select></label></div><div className="builder-picker-heading"><p>Select exercises to include:</p><label className="builder-search"><Search size={15}/><input aria-label="Search exercises for this workout" placeholder="Find an exercise…" value={search} onChange={e=>setSearch(e.target.value)}/></label></div><div className="builder-exercises">{catalogue.filter(ex=>(ex.name+' '+(ex.muscle_group??ex.muscle??'')+' '+ex.equipment).toLowerCase().includes(search.toLowerCase())).slice(0,40).map(ex=><label key={ex.id}><input type="checkbox" checked={selectedIds.includes(ex.id)} onChange={e=>setSelectedIds(old=>e.target.checked?[...old,ex.id]:old.filter(id=>id!==ex.id))}/>{ex.name}</label>)}{catalogue.filter(ex=>(ex.name+' '+(ex.muscle_group??ex.muscle??'')+' '+ex.equipment).toLowerCase().includes(search.toLowerCase())).length===0&&<p className="muted">No exercises match that search. Try another movement or muscle group.</p>}</div><button className="button button-dark" disabled={!selectedIds.length}>Save workout ({selectedIds.length} exercises)</button></form>}{workouts.length?workouts.map(w=><WorkoutRow key={w.id} workout={w} onStart={()=>void startWorkout(w)} onDelete={()=>void removeWorkout(w.id)}/>):<Empty text="No sessions yet. Build your first workout and schedule it for a day that works."/>}</div></>}
      {tab==='exercises'&&<><div className="exercise-tools"><div className="search-field"><Search size={17}/><input placeholder="Search movements, muscles, equipment…" value={search} onChange={e=>setSearch(e.target.value)}/></div><select value={filter} onChange={e=>setFilter(e.target.value)}><option value="all">All locations</option><option value="home">Home</option><option value="gym">Gym</option></select></div><div className="exercise-cards">{filteredExercises.map(ex=><button className="exercise-card" key={ex.id} onClick={()=>setSelected(ex)}><span>{(ex.muscle_group??ex.muscle??'Movement').toUpperCase()}</span><b>{ex.name}</b><small>{ex.equipment} · {ex.level}</small><ArrowIcon/></button>)}</div>{filteredExercises.length===0&&<div className="workspace-panel exercise-no-results"><Search size={22}/><h2>No matching movements</h2><p>Try a different exercise name, muscle group, equipment type, or location filter.</p><button className="button button-outline" onClick={()=>{setSearch('');setFilter('all')}}>Clear filters</button></div>}{selected&&<div className="modal-backdrop" onClick={()=>setSelected(null)}><section className="detail-modal" onClick={e=>e.stopPropagation()}><button className="modal-close" onClick={()=>setSelected(null)}>×</button><span className="eyebrow">EXERCISE REFERENCE</span><h2>{selected.name}</h2><p>{selected.description}</p><div className="detail-facts"><span>Muscles<b>{selected.muscle_group??selected.muscle}</b></span><span>Equipment<b>{selected.equipment}</b></span><span>Level<b>{selected.level}</b></span></div>{selected.instructions?.map((line,i)=><p key={i}>{i+1}. {line}</p>)}</section></div>}</>}
      {tab==='progress'&&<ProgressInsights userId={user!.id} workouts={workouts}/>}
      {tab==='coach'&&<div className="workspace-columns"><section className="workspace-panel coach-intro"><span className="eyebrow">FITSTEAD TRAINING ASSISTANT</span><h2>Think through your next session.</h2><p>This version uses a contextual, deterministic mock provider. It references your profile and logged sessions, but it does not call a live AI model or replace a qualified coach.</p><div className="notice">Suggestions are general fitness information. Use your judgement and seek professional advice when needed.</div></section><section className="workspace-panel"><span className="eyebrow">ASK A QUESTION</span><div className="coach-prompts"><span>Try asking</span>{['How can I fit training into my week?','What can I do with my available equipment?','How should I review my progress?'].map(prompt=><button type="button" key={prompt} onClick={()=>setCoachInput(prompt)}>{prompt}</button>)}</div><form onSubmit={askCoach} className="coach-form"><textarea rows={4} placeholder="Ask about your routine, schedule, goals or progress…" value={coachInput} onChange={e=>setCoachInput(e.target.value)} required/><button className="button button-dark">Get guidance</button></form>{coachAnswer&&<div className="coach-answer"><b>Fitstead assistant</b><p>{coachAnswer}</p></div>}</section></div>}
      {tab==='profile'&&<section className="workspace-panel profile-panel"><span className="eyebrow">YOUR BASELINE</span><h2>Fitness profile</h2><p className="muted">Your preferences help Fitstead organise relevant sessions and guidance. You can change these at any time.</p><form onSubmit={saveProfile} className="profile-form"><label>Display name<input value={profile.display_name} onChange={e=>setProfile({...profile,display_name:e.target.value})}/></label><label>Primary goal<select value={profile.goal} onChange={e=>setProfile({...profile,goal:e.target.value})}><option value="build-consistency">Build consistency</option><option value="build-muscle">Build muscle</option><option value="get-stronger">Get stronger</option><option value="improve-fitness">Improve fitness</option><option value="lose-fat">Lose fat</option></select></label><label>Training environment<select value={profile.location} onChange={e=>setProfile({...profile,location:e.target.value})}><option value="both">Home and gym</option><option value="home">Home</option><option value="gym">Gym</option></select></label><label>Experience<select value={profile.experience} onChange={e=>setProfile({...profile,experience:e.target.value})}><option value="beginner">Beginner</option><option value="intermediate">Intermediate</option><option value="advanced">Advanced</option></select></label><label>Days per week<input type="number" min="1" max="7" value={profile.days_per_week} onChange={e=>setProfile({...profile,days_per_week:Number(e.target.value)})}/></label><label>Minutes per session<input type="number" min="10" max="180" value={profile.session_minutes} onChange={e=>setProfile({...profile,session_minutes:Number(e.target.value)})}/></label><label>Units<select value={profile.unit_system} onChange={e=>setProfile({...profile,unit_system:e.target.value})}><option value="metric">Metric (kg, cm)</option><option value="imperial">Imperial (lb, ft)</option></select></label><fieldset><legend>Available equipment</legend>{['Bodyweight','Dumbbells','Resistance bands','Barbell','Bench','Cable machine','Kettlebell'].map(item=><label className="check-option" key={item}><input type="checkbox" checked={profile.equipment.includes(item)} onChange={e=>setProfile({...profile,equipment:e.target.checked?[...profile.equipment,item]:profile.equipment.filter(x=>x!==item)})}/>{item}</label>)}</fieldset><button className="button button-dark"><Save size={15}/> Save fitness profile</button></form></section>}
      </>}
    </div></main>
  </div>
}

function Metric({label,value,note}:{label:string;value:string;note:string}){return <div className="metric-card"><span>{label}</span><b>{value}</b><small>{note}</small></div>}
function WorkoutRow({workout,onStart,onDelete}:{workout:Workout;onStart?:()=>void;onDelete?:()=>void}){return <div className="workout-row"><div><b>{workout.title}</b><small>{workout.planned_date??(workout.completed_at?new Date(workout.completed_at).toLocaleDateString():'Unscheduled')} · {workout.status}</small></div><span className={'status-pill '+workout.status}>{workout.status}</span>{onStart&&workout.status!=='completed'&&<button onClick={onStart} className="small-action">{workout.status==='in-progress'?'Resume':'Start'}</button>}{onDelete&&<button className="icon-action" onClick={onDelete} aria-label="Delete workout"><Trash2 size={15}/></button>}</div>}
function Empty({text}:{text:string}){return <div className="empty-message"><CircleHelp size={20}/><p>{text}</p></div>}
function ArrowIcon(){return <ChevronDown className="card-arrow"/>}
