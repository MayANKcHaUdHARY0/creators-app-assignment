import { useEffect, useState } from 'react'
import { Navigate, Route, Routes, useLocation, useNavigate } from 'react-router-dom'
import { Check, List, VideoCamera, X } from '@phosphor-icons/react'
import Sidebar from './Sidebar'
import Intro from './Intro'
import Calls from './Calls'
import Availability from './Availability'
import Home from './Home'
import { BookingsProvider, useBookings } from './context'
import { useStore } from '../store'
import './app.css'

function ToastHost() {
  const { toast } = useBookings()
  if (!toast) return null
  return (
    <div className={`toast ${toast.action ? 'toast--undo' : ''}`} role="status" key={toast.id}>
      <Check size={16} weight="bold" color="#fff" />
      <span>{toast.text}</span>
      {toast.action && (
        <button type="button" onClick={toast.action.run}>
          {toast.action.label}
        </button>
      )}
    </div>
  )
}

/** C51 / C51b — call notification on any page */
function CallNotification() {
  const { state, set } = useStore()
  const navigate = useNavigate()
  const phase = state.callPhase
  if (phase === 'scheduled' || state.notifDismissed === phase) return null
  const live = phase === 'live'
  const dismiss = () => set({ notifDismissed: phase })
  return (
    <div className="call-notif" role="alert">
      <div className="call-notif__head">
        <span className="avatar-letter avatar-letter--40">K</span>
        <div className="call-notif__text">
          {live ? (
            <p className="call-notif__eyebrow call-notif__eyebrow--live">
              <i /> LIVE NOW
            </p>
          ) : (
            <p className="call-notif__eyebrow">STARTS IN 10 MIN</p>
          )}
          <p className="call-notif__title">
            {live ? 'Kabir is waiting — your call has started' : 'Your call with Kabir is coming up'}
          </p>
          <p className="call-notif__meta">Kabir Singh · Video · 30 min</p>
        </div>
        <button type="button" className="call-notif__x" onClick={dismiss} aria-label="Dismiss">
          <X size={13} />
        </button>
      </div>
      <div className="call-notif__actions">
        <button type="button" className="btn btn--outline" onClick={dismiss}>
          {live ? 'Dismiss' : 'Remind me in 5 min'}
        </button>
        <button
          type="button"
          className={`btn ${live ? 'btn--danger' : 'btn--dark'}`}
          onClick={() => {
            dismiss()
            navigate('/app/bookings')
          }}
        >
          <VideoCamera size={14} /> {live ? 'Join now' : 'Open lobby'}
        </button>
      </div>
    </div>
  )
}

function Shell() {
  const { state } = useStore()
  const location = useLocation()
  const [menuOpen, setMenuOpen] = useState(false)

  useEffect(() => setMenuOpen(false), [location.pathname])

  if (!state.signedIn) return <Navigate to="/signin" replace />

  return (
    <div className="app">
      <button type="button" className="app-menu-btn" onClick={() => setMenuOpen(true)} aria-label="Open menu">
        <List size={20} />
      </button>
      <Sidebar open={menuOpen} onClose={() => setMenuOpen(false)} />
      <div className="app-main">
        <Routes>
          <Route path="home" element={<Home />} />
          <Route path="bookings" element={state.bookingsSetUp ? <Calls /> : <Intro />} />
          <Route path="bookings/availability" element={<Availability />} />
          <Route path="*" element={<Navigate to="/app/bookings" replace />} />
        </Routes>
      </div>
      <CallNotification />
      <ToastHost />
    </div>
  )
}

export default function AppShellRoutes() {
  return (
    <BookingsProvider>
      <Shell />
    </BookingsProvider>
  )
}
