import { useEffect, useState } from 'react'
import type { FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, ArrowUpRight, Check, Menu, X, Activity, CalendarDays } from 'lucide-react'
import { useAuth } from '../auth/AuthProvider'

const photo = (id: number, width: number) => `https://images.pexels.com/photos/${id}/pexels-photo-${id}.jpeg?auto=compress&cs=tinysrgb&w=${width}`
const heroImage = 'https://images.unsplash.com/photo-1546483875-ad9014c88eba?auto=format&fit=crop&w=1400&q=85'
const trainingImage = 'https://images.unsplash.com/photo-1518611012118-696072aa579a?auto=format&fit=crop&w=1100&q=85'
const gymImage = photo(3837757, 1100)
const homeImage = 'https://images.unsplash.com/photo-1546483875-ad9014c88eba?auto=format&fit=crop&w=600&q=85'

const weekDays = ['M', 'T', 'W', 'T', 'F', 'S', 'S']
const activeDays = [0, 2, 4]
const weeklyBars = [30, 55, 40, 70, 60, 85, 65, 100]

export function PublicSite({ page = 'home' }: { page?: 'home' | 'about' | 'features' }) {
  const [menuOpen, setMenuOpen] = useState(false)
  const { user } = useAuth()
  const isHome = page === 'home'
  useEffect(() => {
    const pageMeta = {
      home: { title: 'Fitstead | Train with structure. Progress with purpose.', description: 'Build a training routine around your goals, schedule, and equipment. Plan workouts, log sessions, review progress, and explore Fitstead’s developing AI-assisted training experience.' },
      about: { title: 'Our approach | Fitstead', description: 'Learn why Fitstead is built around practical routines, flexible training, measurable progress, and a thoughtful approach to AI-assisted fitness support.' },
      features: { title: 'Training tools | Fitstead', description: 'Explore Fitstead tools for weekly planning, four-week programmes, workout building, session logging, progress summaries, and the developing training assistant.' },
    }[page]
    document.title = pageMeta.title
    const robots = document.querySelector('meta[name="robots"]')
    if (robots) robots.setAttribute('content', 'index,follow')
    const description = document.querySelector('meta[name="description"]')
    if (description) description.setAttribute('content', pageMeta.description)
    const canonicalUrl = `https://www.fitsteadspace.com${page === 'home' ? '/' : `/${page}`}`
    const canonical = document.querySelector('link[rel="canonical"]')
    if (canonical) canonical.setAttribute('href', canonicalUrl)
    const ogUrl = document.querySelector('meta[property="og:url"]')
    if (ogUrl) ogUrl.setAttribute('content', canonicalUrl)
    const ogTitle = document.querySelector('meta[property="og:title"]')
    if (ogTitle) ogTitle.setAttribute('content', pageMeta.title)
    const ogDescription = document.querySelector('meta[property="og:description"]')
    if (ogDescription) ogDescription.setAttribute('content', pageMeta.description)
    const twitterTitle = document.querySelector('meta[name="twitter:title"]')
    if (twitterTitle) twitterTitle.setAttribute('content', pageMeta.title)
    const twitterDescription = document.querySelector('meta[name="twitter:description"]')
    if (twitterDescription) twitterDescription.setAttribute('content', pageMeta.description)
  }, [page])
  return <div className="marketing">
    <header className="site-header">
      <Link className="wordmark" to="/"><span className="brand-mark"><Activity size={17}/></span>fitstead<span>.</span></Link>
      <button className="mobile-menu" onClick={() => setMenuOpen(!menuOpen)} aria-label="Toggle navigation">{menuOpen ? <X/> : <Menu/>}</button>
      <nav className={menuOpen ? 'site-nav is-open' : 'site-nav'}>
        <Link to="/features">Features</Link><Link to="/about">Our approach</Link><a href="/#how-it-works">How it works</a>
        <Link className="nav-login" to={user ? '/app' : '/sign-in'}>{user ? 'Open workspace' : 'Sign in'}</Link>
        <Link className="button button-dark nav-cta" to={user ? '/app' : '/sign-up'}>{user ? 'Go to Fitstead' : 'Get started'} <ArrowRight className="arrow-chip"/></Link>
      </nav>
    </header>
    {isHome ? <main>
      <section className="hero">
        <div className="hero-card">
          <div className="hero-copy">
            <span className="eyebrow"><span className="eyebrow-dot"/>Train with intention</span>
            <h1>Make your training <em>mean something.</em></h1>
            <p>Build a routine that fits your life. Follow a plan, log the work, and see how far consistency can take you.</p>
            <div className="hero-actions">
              <Link className="button button-dark" to="/sign-up">Build your training space <ArrowRight className="arrow-chip"/></Link>
              <a className="text-link" href="#how-it-works">See how it works</a>
            </div>
            <div className="chip-row"><span className="chip">Home and gym</span><span className="chip">Four-week programmes</span><span className="chip">kg or lb</span></div>
          </div>
          <div className="hero-visual">
            <svg className="hero-waves" viewBox="0 0 420 300" aria-hidden="true"><path d="M0 70 C70 20 130 110 210 66 S350 20 420 76"/><path d="M0 104 C70 54 130 144 210 100 S350 54 420 110"/><path d="M0 138 C70 88 130 178 210 134 S350 88 420 144"/></svg>
            <div className="hero-arch"><img src={heroImage} alt="Athlete training with free weights in a bright gym"/></div>
            <img className="bubble b1" src={trainingImage} alt="" />
            <img className="bubble b2" src={homeImage} alt="" />
            <img className="bubble b3" src={homeImage} alt="" />
            <div className="session-card"><b>Week 2, upper body</b><small>6 of 8 sets logged</small><div className="progress-track"><span/></div></div>
          </div>
        </div>
      </section>

      <section className="bento-section">
        <div className="section-heading"><span className="eyebrow">What is inside</span><h2>Training is more than the session.</h2><p>Fitstead brings the pieces together, so each workout has a place in a bigger picture.</p></div>
        <div className="bento">
          <article className="bento-card bento-photo bento-a">
            <img src={trainingImage} alt="Athlete performing a strength training exercise"/>
            <span className="tag">Routine</span>
            <div className="bento-foot"><h3>Start with a plan that makes sense.</h3><Link className="round-link" to="/features" aria-label="Explore planning"><ArrowUpRight size={20}/></Link></div>
          </article>
          <article className="bento-card bento-lime bento-b">
            <span className="tag">Weekly plan</span>
            <h3>Give your week some structure.</h3>
            <p>Build programmes around your goals, equipment, schedule and experience.</p>
            <div className="week-strip" aria-hidden="true">{weekDays.map((d, i) => <span key={i} className={activeDays.includes(i) ? 'on' : ''}>{d}</span>)}</div>
          </article>
          <article className="bento-card bento-pine bento-c">
            <span className="tag">Session log</span>
            <h3>Make every session count.</h3>
            <p>Record sets and reps and keep a reliable history of what you did.</p>
            <div className="log-demo" aria-hidden="true">
              <div><span>Goblet squat, set 1</span><span>10 reps</span><i><Check size={13}/></i></div>
              <div><span>Goblet squat, set 2</span><span>10 reps</span><i><Check size={13}/></i></div>
              <div><span>Goblet squat, set 3</span><span>10 reps</span><i className="todo"/></div>
            </div>
          </article>
          <article className="bento-card bento-photo bento-d">
            <img src={gymImage} alt="Athlete preparing for a strength training session"/>
            <span className="tag">Progress</span>
            <div>
              <h3>Notice the work adding up.</h3>
              <div className="bento-foot" style={{ marginTop: 20 }}>
                <div style={{ flex: 1 }}><p className="mini-caption">Sessions per week</p><div className="mini-bars" aria-hidden="true">{weeklyBars.map((h, i) => <span key={i} style={{ height: h + '%' }}/>)}</div></div>
                <Link className="round-link" to="/features" aria-label="Explore progress"><ArrowUpRight size={20}/></Link>
              </div>
            </div>
          </article>
        </div>
      </section>

      <section className="steps-section" id="how-it-works">
        <div className="steps-intro">
          <span className="eyebrow">How it works</span>
          <h2>Built for the way real people train.</h2>
          <p>Whether you have a full gym, a few dumbbells, or just enough room to move, your training should work with what you have.</p>
          <div className="chip-row"><span className="chip">Home and gym training</span><span className="chip">Flexible weekly schedules</span><span className="chip">Personal workout history</span><span className="chip">Metric and imperial units</span><span className="chip">Training assistant</span></div>
          <Link className="button button-dark" to="/sign-up">Find your rhythm <ArrowRight className="arrow-chip"/></Link>
        </div>
        <ol className="steps-list">
          <li><span className="step-num">1</span><div><h3>Set your baseline</h3><p>Add your goal, experience, equipment, training days and session length.</p></div></li>
          <li><span className="step-num">2</span><div><h3>Build a four-week programme</h3><p>Each training day comes with exercises and set and rep targets you can schedule as workouts.</p></div></li>
          <li><span className="step-num">3</span><div><h3>Log every session</h3><p>Record reps and weight for each set, then complete the workout to save it to your history.</p></div></li>
          <li><span className="step-num">4</span><div><h3>Review your progress</h3><p>Weekly consistency and training volume update from the sessions you complete.</p></div></li>
        </ol>
      </section>

      <section className="audience-section">
        <div className="audience-heading"><span className="eyebrow">A place to start, and room to grow</span><h2>Your training can look different. Your system can stay simple.</h2><p>Fitstead is for people building a routine around real schedules, real spaces, and goals that change over time.</p></div>
        <div className="audience-grid">
          <article><span>01</span><h3>Getting started</h3><p>Turn good intentions into a practical weekly plan. Start with your experience, goals, and what you have available.</p></article>
          <article><span>02</span><h3>Finding your rhythm</h3><p>Bring your sessions into one place, keep track of what you complete, and make training easier to return to.</p></article>
          <article><span>03</span><h3>Building on experience</h3><p>Use your workout history and performance summaries to understand what you have been doing and where to focus next.</p></article>
        </div>
      </section>
      <section className="workflow-section">
        <div className="workflow-image"><img src="https://images.pexels.com/photos/6456300/pexels-photo-6456300.jpeg?auto=compress&cs=tinysrgb&w=1200" alt="Woman stretching before a training session"/></div>
        <div className="workflow-copy"><span className="eyebrow">A practical training loop</span><h2>Know the plan. Do the session. Learn from it.</h2>
          <ol><li><b>Set your starting point.</b><span>Add your goals, experience, preferred training location, and available equipment.</span></li><li><b>Shape your week.</b><span>Create workouts and organise sessions around the time you can give them.</span></li><li><b>Record the work.</b><span>Log exercises, sets, reps, and the sessions you complete.</span></li><li><b>Review your progress.</b><span>See your recent training activity and performance totals in one place.</span></li></ol>
        </div>
      </section>
      <section className="tools-section">
        <div className="section-heading"><span className="eyebrow">Made to be useful, not complicated</span><h2>The essentials, connected.</h2><p>Tools that support the full training cycle without turning your routine into another full-time job.</p></div>
        <div className="tools-grid">
          <article><CalendarDays/><h3>Weekly planning</h3><p>Build a schedule that reflects your availability and preferred training days.</p></article>
          <article><Activity/><h3>Workout builder</h3><p>Choose exercises, set targets, and prepare sessions before you train.</p></article>
          <article><Check/><h3>Session logging</h3><p>Keep a record of completed work, including sets and reps.</p></article>
          <article><ArrowUpRight/><h3>Progress summaries</h3><p>Review training consistency, completed sets, reps, and training volume over time.</p></article>
        </div>
      </section>
      <section className="home-ai-section">
        <div className="home-ai-visual"><img src="https://images.pexels.com/photos/6456300/pexels-photo-6456300.jpeg?auto=compress&cs=tinysrgb&w=1100" alt="Woman preparing for a training session"/></div>
        <div className="home-ai-copy"><span className="eyebrow">A thoughtful role for AI</span><h2>More context for your training. You stay in control.</h2><p>Fitstead is being developed towards an AI-assisted training companion that can help make workout planning, exercise information, and progress easier to understand. The aim is useful suggestions, not another voice telling you what your body should do.</p><p className="ai-status-note"><strong>Where it stands today:</strong> the assistant interface currently uses deterministic, rules-based responses. Live model-powered AI is not connected yet.</p><Link className="text-link" to="/features">Explore the approach <ArrowRight className="arrow-chip"/></Link></div>
      </section>
      <section className="equipment-section">
        <div><span className="eyebrow">Your space is enough to begin</span><h2>Home setup or gym floor. Start with what you have.</h2><p>Choose your training location and available equipment when setting up your profile. Fitstead helps keep your plans relevant to the space you can actually use.</p><Link className="text-link" to="/features">See the product features <ArrowRight className="arrow-chip"/></Link></div>
        <div className="equipment-tags"><span>Home workouts</span><span>Full gym</span><span>Free weights</span><span>Bodyweight</span><span>Flexible schedules</span><span>Metric &amp; imperial</span></div>
      </section>
      <section className="faq-section">
        <div className="section-heading"><span className="eyebrow">Good to know</span><h2>Questions, answered.</h2></div>
        <div className="faq-list">
          <details><summary>Is Fitstead for beginners?</summary><p>Yes. You can set your experience level and goals during onboarding, then build a routine that matches your starting point.</p></details>
          <details><summary>Do I need a gym membership?</summary><p>No. Fitstead supports home and gym training. Set your location and available equipment so your plan reflects what you can access.</p></details>
          <details><summary>Can I track my workouts?</summary><p>Yes. You can record sessions, exercises, sets, and reps, then review your workout history and progress summaries.</p></details>
          <details><summary>Does Fitstead provide medical or professional coaching advice?</summary><p>No. Fitstead provides fitness planning and tracking tools. Its guidance is informational and does not replace a qualified coach or healthcare professional.</p></details>
        </div>
      </section>
      <section className="closing">
        <div className="closing-cta"><span className="eyebrow">The next session is yours</span><h2>Train with structure.<br/><em>Progress with purpose.</em></h2><Link className="button button-lime" to="/sign-up">Create your free account <ArrowRight className="arrow-chip"/></Link></div>
      </section>
    </main> : <main className="subpage">
      <section className="subpage-hero"><span className="eyebrow">{page === 'about' ? 'Why Fitstead exists' : 'The Fitstead toolkit'}</span><h1>{page === 'about' ? <>A better relationship<br/><em>with your training.</em></> : <>The tools behind<br/><em>consistent progress.</em></>}</h1><p>{page === 'about' ? 'Fitness is personal. Your training system should be practical, flexible, and built around the life you actually live.' : 'One connected workspace for planning sessions, following programmes, tracking performance, and learning from your training history.'}</p><Link className="button button-dark" to="/sign-up">Get started <ArrowRight className="arrow-chip"/></Link></section>
      <section className="subpage-image"><img src={page === 'about' ? gymImage : trainingImage} alt="Strength training in a gym"/></section>
      <section className="subpage-details"><div><span className="eyebrow">{page === 'about' ? 'The principle' : 'One connected workflow'}</span><h2>{page === 'about' ? 'Consistency over complexity.' : 'Everything connects.'}</h2></div><div><p>{page === 'about' ? 'Fitstead is built around a simple belief: a useful training routine should fit into your life, not take it over. Your plan should reflect your starting point, available equipment, time, and priorities.' : 'Planning, programming, workout logging, and progress review belong together. Fitstead keeps those steps in one workspace so your training history can inform what you do next.'}</p><p>It is a training tool, not a substitute for qualified medical or coaching advice. You stay in control of your goals, schedule, and decisions.</p></div></section>
      {page === 'about' ? <>
        <section className="story-section">
          <div className="story-copy"><span className="eyebrow">A more grounded approach</span><h2>Fitness should meet you where you are.</h2><p>Not everyone trains in the same place, follows the same schedule, or starts with the same experience. Fitstead is designed to make those differences part of the setup rather than obstacles to getting started.</p><p>Choose the environment and equipment you have. Set the days you can realistically train. Build from there, then adjust as your routine changes.</p></div>
          <img src="https://images.pexels.com/photos/6456300/pexels-photo-6456300.jpeg?auto=compress&cs=tinysrgb&w=1200" alt="Woman preparing for a mobility and strength session"/>
        </section>
        <section className="principles-section"><div className="section-heading"><span className="eyebrow">What guides the product</span><h2>Useful by design.</h2></div><div className="principles-grid">
          <article><span>01</span><h3>Practical over perfect</h3><p>A plan you can follow consistently is more useful than an elaborate plan that does not fit your week.</p></article>
          <article><span>02</span><h3>Progress you can review</h3><p>Keep a record of completed sessions and use your own history to understand the work you are putting in.</p></article>
          <article><span>03</span><h3>Flexible, not prescriptive</h3><p>Your training location, equipment, schedule, and goals can change. Your tools should accommodate that.</p></article>
        </div></section>
        <section className="ai-position-section"><div><span className="eyebrow">A thoughtful role for AI</span><h2>Technology should support your judgement, not replace it.</h2></div><div><p>We are building Fitstead towards an AI-assisted training companion that can make planning easier, help explain training information, and make your progress easier to interpret.</p><p><strong>Current status:</strong> the assistant interface is present, but it currently uses a deterministic rules-based provider. Live model-powered AI responses are not enabled yet. We will be clear when that changes.</p></div></section>
      </> : <>
        <section className="feature-story"><div className="feature-story-image"><img src={trainingImage} alt="Woman training with free weights"/></div><div className="feature-story-copy"><span className="eyebrow">Plan with context</span><h2>A programme that starts with your reality.</h2><p>Set your experience, goals, training location, available equipment, and preferred training days. Fitstead uses those details to shape a four-week programme scaffold with exercise prescriptions you can turn into scheduled workouts.</p><Link className="text-link" to="/sign-up">Set up your training profile <ArrowRight className="arrow-chip"/></Link></div></section>
        <section className="feature-list-section"><div className="section-heading"><span className="eyebrow">The training toolkit</span><h2>From intention to a recorded session.</h2><p>Each feature supports a different part of the training cycle.</p></div><div className="feature-list-grid">
          <article><CalendarDays/><h3>Plan your week</h3><p>Schedule sessions around the days and time you have available. Keep your plan visible and manageable.</p></article>
          <article><Activity/><h3>Build workouts</h3><p>Search the exercise catalogue, select movements, and set targets for sets and reps before you begin.</p></article>
          <article><Check/><h3>Log the details</h3><p>Record completed sets, reps, and weights. Save the session to build a useful training history.</p></article>
          <article><ArrowUpRight/><h3>Review the pattern</h3><p>See weekly activity and summaries for completed sets, reps, and training volume.</p></article>
        </div></section>
        <section className="ai-position-section"><div><span className="eyebrow">AI, with clear boundaries</span><h2>A training companion should make the work clearer.</h2></div><div><p>Fitstead is being developed towards AI-assisted support for workout planning, exercise explanations, and interpreting training history. The goal is useful context and suggestions that you can assess, edit, or ignore.</p><p><strong>What works today:</strong> the assistant interface currently runs on deterministic, rules-based responses. A live AI model is not connected yet, so the product does not currently generate model-powered advice. We will update this page when that capability is available.</p><p>AI suggestions will not be medical advice, diagnosis, or a replacement for a qualified coach. Your safety and decisions remain yours.</p></div></section>
        <section className="feature-visual-band"><img src="https://images.pexels.com/photos/6456300/pexels-photo-6456300.jpeg?auto=compress&cs=tinysrgb&w=1400" alt="Athlete stretching in a bright training space"/><div><span className="eyebrow">Built around your routine</span><h2>Make room for training that lasts.</h2><p>Start with what you have. Keep the plan realistic. Let the record show the work.</p><Link className="button button-dark" to="/sign-up">Create your training space <ArrowRight className="arrow-chip"/></Link></div></section>
      </>}
      <section className="subpage-cta"><span className="eyebrow">Your next step</span><h2>Build a routine you can return to.</h2><p>Start with your goals, your schedule, and the space you have.</p><Link className="button button-lime" to="/sign-up">Get started with Fitstead <ArrowRight className="arrow-chip"/></Link></section>
    </main>}
    <SiteFooter/>
  </div>
}

export function AuthPage({ mode }: { mode: 'signin' | 'signup' | 'reset' }) {
  const { signIn, signUp, resetPassword, updatePassword, configured, user } = useAuth()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [name, setName] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [recoveryMode, setRecoveryMode] = useState(mode === 'reset' && window.location.hash.includes('type=recovery'))
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  useEffect(() => {
    const robots = document.querySelector('meta[name="robots"]')
    if (robots) robots.setAttribute('content', 'noindex,nofollow')
    if (mode === 'reset' && window.location.hash.includes('type=recovery')) setRecoveryMode(true)
  }, [mode])
  const title = mode === 'signin' ? 'Welcome back.' : mode === 'signup' ? 'Make room for progress.' : recoveryMode ? 'Choose a new password.' : 'Reset your password.'
  async function submit(e: FormEvent) {
    e.preventDefault(); setBusy(true); setError(''); setMessage('')
    try {
      if (mode === 'signin') await signIn(email, password)
      else if (mode === 'signup') { await signUp(email, password, name); setMessage('Your account request is in. Check your inbox if email confirmation is enabled.') }
      else if (recoveryMode) { await updatePassword(newPassword); setMessage('Your password has been updated. You can continue using Fitstead.') }
      else { await resetPassword(email); setMessage('If an account exists for that address, a reset link is on its way.') }
    } catch (err) { setError(err instanceof Error ? err.message : 'Something went wrong. Try again.') }
    finally { setBusy(false) }
  }
  if (user && mode !== 'reset') return <div className="auth-page"><div className="auth-card"><h1>You are already signed in.</h1><Link className="button button-dark" to="/app">Open Fitstead</Link></div></div>
  return <div className="auth-page"><Link className="wordmark" to="/"><span className="brand-mark"><Activity size={17}/></span>fitstead<span>.</span></Link><div className="auth-card"><span className="eyebrow">Your training space</span><h1>{title}</h1><p>{mode === 'signin' ? 'Sign in to pick up where you left off.' : mode === 'signup' ? 'Create an account to build a routine around your life.' : recoveryMode ? 'Choose a new password for your Fitstead account.' : 'Enter your email and we will send a reset link.'}</p>
    {!configured && <div className="notice">Authentication is not connected yet. Add the Supabase project URL and publishable key to enable accounts.</div>}
    <form onSubmit={submit}>{mode === 'signup' && <label>Your name<input value={name} onChange={e=>setName(e.target.value)} required autoComplete="name"/></label>}{!(mode === 'reset' && recoveryMode) && <label>Email address<input type="email" value={email} onChange={e=>setEmail(e.target.value)} required autoComplete="email"/></label>}{mode !== 'reset' && <label>Password<input type="password" minLength={8} value={password} onChange={e=>setPassword(e.target.value)} required autoComplete={mode === 'signin' ? 'current-password' : 'new-password'}/><small>Use at least 8 characters.</small></label>}{mode === 'reset' && recoveryMode && <label>New password<input type="password" minLength={8} value={newPassword} onChange={e=>setNewPassword(e.target.value)} required autoComplete="new-password"/><small>Use at least 8 characters.</small></label>}{error && <div className="form-error">{error}</div>}{message && <div className="form-success">{message}</div>}<button className="button button-dark full-width" disabled={busy || !configured}>{busy ? 'Please wait…' : mode === 'signin' ? 'Sign in' : mode === 'signup' ? 'Create account' : recoveryMode ? 'Update password' : 'Send reset link'} <ArrowRight size={15}/></button></form>
    {mode === 'signin' ? <p className="auth-switch"><Link to="/reset-password">Forgot password?</Link> · New to Fitstead? <Link to="/sign-up">Create an account</Link></p> : mode === 'signup' ? <p className="auth-switch">Already have an account? <Link to="/sign-in">Sign in</Link></p> : <p className="auth-switch"><Link to="/sign-in">Back to sign in</Link></p>}
  </div><p className="auth-legal">By continuing, you agree to our <Link to="/terms">Terms</Link> and <Link to="/privacy">Privacy Policy</Link>.</p></div>
}

export function LegalPage({ page }: { page: 'terms' | 'privacy' | 'medical' }) {
  const content = {
    terms: { title: 'Terms of Service', updated: 'November 29, 2026', intro: 'These terms govern your access to and use of Fitstead. By creating an account or using the service, you agree to them.', sections: [['1. The service', 'Fitstead provides tools for fitness planning, workout scheduling, exercise reference, performance logging, progress summaries, and automated training suggestions. Features may change as the product develops.'],['2. Accounts and security','You are responsible for keeping your sign-in credentials secure and for activity carried out through your account. Provide accurate information and notify us if you believe your account has been accessed without permission.'],['3. Appropriate use','Do not misuse the service, attempt to access another person’s account or data, interfere with platform security, reverse engineer the service except where permitted by law, or upload unlawful or harmful material.'],['4. Fitness information and risk','Exercise involves physical risk. Fitstead is not a medical provider and does not diagnose, treat, or prevent conditions. You are responsible for deciding whether an activity is appropriate and for seeking qualified advice where needed.'],['5. AI-assisted suggestions','Training assistant responses are generated guidance, not professional coaching or medical advice. Suggestions may be incomplete or unsuitable. Review them before acting.'],['6. Your content','You retain rights to information you submit. You grant Fitstead permission to process it only as needed to operate, secure, and improve the service in accordance with the Privacy Policy.'],['7. Availability and changes','We aim to keep Fitstead available but do not guarantee uninterrupted or error-free operation. We may update, suspend, or discontinue features. Material changes to these terms will be reflected on this page.'],['8. Liability','To the extent permitted by applicable law, Fitstead is provided without warranties of uninterrupted availability or fitness for a particular purpose. Nothing in these terms excludes liability that cannot lawfully be excluded.'],['9. Termination','You may stop using Fitstead at any time. We may suspend access for serious misuse, security risks, or legal requirements. Account deletion and data handling are described in the Privacy Policy.'],['10. Contact','For questions about these terms, email hello@fitsteadspace.com.']] },
    privacy: { title: 'Privacy Policy', updated: 'November 29, 2026', intro: 'This policy explains what information Fitstead processes, why it is used, and the choices available to you.', sections: [['1. Information we collect','Account information such as email address and display name; fitness preferences such as goals, experience, equipment, schedule and unit settings; and training data such as plans, workouts, sets, notes and progress history.'],['2. How we use information','We use information to provide account access, personalise training workflows, save plans and workout records, calculate progress summaries, respond to support requests, maintain security, and improve reliability.'],['3. Where information is processed','Fitstead uses Supabase for authentication and database services. Data is processed by infrastructure providers needed to operate the product. Provider terms and security practices also apply.'],['4. AI assistant','The initial training assistant uses a deterministic mock provider. It does not send your data to a live AI model. If a live provider is introduced later, this policy will be updated before that processing begins.'],['5. Sharing','We do not sell personal information. Information may be processed by infrastructure providers, disclosed where required by law, or used to protect the service and its users.'],['6. Retention and deletion','We retain account and training records while needed to provide the service. You may request account or data deletion through the published contact channel. Some records may remain where retention is legally required or necessary for security.'],['7. Security','We use access controls and database row-level security to limit access to account data. No online service can guarantee absolute security. Keep your credentials private and use a unique password.'],['8. Your choices','You can review and edit your fitness profile and training records in the app. You may stop using the service or request deletion. Depending on your location, additional privacy rights may apply.'],['9. Children','Fitstead is not designed for children under 16. Do not create an account if you are below the minimum age applicable in your location.'],['10. Changes and contact','We may update this policy as the product changes. The latest version and effective date will appear here. For privacy requests, email hello@fitsteadspace.com.']] },
    medical: { title: 'Fitness and Medical Disclaimer', updated: 'November 29, 2026', intro: 'Fitstead is a fitness organisation and tracking tool. It is not a healthcare service.', sections: [['Not medical advice','Information in Fitstead, including exercise descriptions, plans, progress summaries, and assistant responses, is for general informational purposes. It is not medical advice, diagnosis, or treatment.'],['Know your limits','Consult a qualified healthcare professional before beginning a new exercise programme, particularly if you have an injury, medical condition, are pregnant, or have concerns about your ability to exercise safely.'],['Stop when necessary','Stop exercising if you experience pain, dizziness, faintness, unusual shortness of breath, chest discomfort, or other concerning symptoms. Seek appropriate medical attention.'],['Use your judgement','Exercise instructions and suggested loads may not suit your body, experience, equipment, or environment. Check equipment, use safe technique, and seek qualified coaching when needed.'],['No guarantees','Fitstead does not guarantee specific fitness, strength, body composition, or health outcomes. Results vary between individuals.']] },
  }[page]
  useEffect(() => {
    document.title = `${content.title} | Fitstead`
    const description = content.intro
    const metaDescription = document.querySelector('meta[name="description"]')
    if (metaDescription) metaDescription.setAttribute('content', description)
    const canonicalUrl = `https://www.fitsteadspace.com/${page}`
    const canonical = document.querySelector('link[rel="canonical"]')
    if (canonical) canonical.setAttribute('href', canonicalUrl)
    const ogTitle = document.querySelector('meta[property="og:title"]')
    if (ogTitle) ogTitle.setAttribute('content', document.title)
    const ogDescription = document.querySelector('meta[property="og:description"]')
    if (ogDescription) ogDescription.setAttribute('content', description)
    const ogUrl = document.querySelector('meta[property="og:url"]')
    if (ogUrl) ogUrl.setAttribute('content', canonicalUrl)
    const robots = document.querySelector('meta[name="robots"]')
    if (robots) robots.setAttribute('content', 'index,follow')
  }, [content.intro, content.title, page])
  return <div className="legal-page"><header className="site-header"><Link className="wordmark" to="/"><span className="brand-mark"><Activity size={17}/></span>fitstead<span>.</span></Link><Link className="button button-dark" to="/sign-up">Get started</Link></header><article className="legal-content"><span className="eyebrow">Fitstead legal</span><h1>{content.title}</h1><p className="legal-updated">Last updated: {content.updated}</p><p className="legal-intro">{content.intro}</p>{content.sections.map(([heading, body])=><section key={heading}><h2>{heading}</h2><p>{body}</p></section>)}</article><SiteFooter/></div>
}

function SiteFooter(){return <footer className="site-footer"><Link className="wordmark" to="/"><span className="brand-mark"><Activity size={16}/></span>fitstead<span>.</span></Link><p>Train with structure. Progress with purpose.</p><div><Link to="/about">About</Link><Link to="/features">Features</Link><Link to="/terms">Terms</Link><Link to="/privacy">Privacy</Link><Link to="/medical">Fitness disclaimer</Link><a href="mailto:hello@fitsteadspace.com">Contact</a></div><small>© {new Date().getFullYear()} Fitstead. Built for the long game.</small></footer>}
