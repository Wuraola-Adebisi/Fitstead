import { useEffect } from 'react'
import { Navigate, Route, Routes } from 'react-router-dom'
import { AuthProvider, useAuth } from './auth/AuthProvider'
import { PublicSite, AuthPage, LegalPage } from './pages/PublicSite'
import { Workspace } from './pages/Workspace'

function ProtectedApp() {
  const { user, loading, configured } = useAuth()
  useEffect(() => {
    const robots = document.querySelector('meta[name="robots"]')
    if (robots) robots.setAttribute('content', 'noindex,nofollow')
  }, [])
  if (!configured) return <div className="setup-screen"><a className="wordmark" href="/">fitstead<span>.</span></a><div className="setup-card"><p className="eyebrow">ONE LAST CONNECTION</p><h1>Connect your training space.</h1><p>Fitstead's account and training data are powered by Supabase. Add the project URL and publishable key to your deployment environment, then apply the migrations in the repository.</p><code>VITE_SUPABASE_URL</code><code>VITE_SUPABASE_PUBLISHABLE_KEY</code><a className="button button-dark" href="/">Back to Fitstead</a></div></div>
  if (loading) return <div className="loading-screen">Opening your training space…</div>
  return user ? <Workspace /> : <Navigate to="/sign-in" replace />
}

export default function App() {
  return <AuthProvider><Routes>
    <Route path="/" element={<PublicSite />} />
    <Route path="/about" element={<PublicSite page="about" />} />
    <Route path="/features" element={<PublicSite page="features" />} />
    <Route path="/sign-in" element={<AuthPage mode="signin" />} />
    <Route path="/sign-up" element={<AuthPage mode="signup" />} />
    <Route path="/reset-password" element={<AuthPage mode="reset" />} />
    <Route path="/app/*" element={<ProtectedApp />} />
    <Route path="/terms" element={<LegalPage page="terms" />} />
    <Route path="/privacy" element={<LegalPage page="privacy" />} />
    <Route path="/medical" element={<LegalPage page="medical" />} />
    <Route path="*" element={<Navigate to="/" replace />} />
  </Routes></AuthProvider>
}
