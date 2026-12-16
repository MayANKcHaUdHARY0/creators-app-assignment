import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Flask, X } from '@phosphor-icons/react'
import { DEMO, useStore } from './store'
import { resetBookingsStorage } from './bookings/context'
import './demo.css'

/**
 * Reviewer helper — not part of the Figma design.
 * Shows the demo credentials and lets you jump to states that depend on time
 * (call starting soon / live) without waiting for them.
 */
export default function DemoPanel() {
  const [open, setOpen] = useState(false)
  const { state, set } = useStore()
  const navigate = useNavigate()

  const signInAsDemo = (to: string, extra: Partial<typeof state> = {}) => {
    set({
      ...(state.signedIn
        ? {}
        : {
            signedIn: true,
            method: 'email' as const,
            email: DEMO.existingEmail,
            profile: { firstName: 'Aanya', lastName: 'Kapoor', username: 'aanya', photo: state.profile.photo },
          }),
      ...extra,
    })
    navigate(to)
  }

  return (
    <>
      <button type="button" className="demo-tab" onClick={() => setOpen((o) => !o)} aria-expanded={open}>
        <Flask size={14} /> Demo
      </button>
      {open && (
        <div className="demo-panel" role="dialog" aria-label="Demo controls">
          <div className="demo-head">
            <b>Demo controls</b>
            <button type="button" onClick={() => setOpen(false)} aria-label="Close demo controls">
              <X size={14} />
            </button>
          </div>
          <p className="demo-note">Not part of the design — helpers for reviewing the flows.</p>

          <p className="demo-label">Credentials</p>
          <dl className="demo-creds">
            <dt>Existing email</dt>
            <dd>{DEMO.existingEmail}</dd>
            <dt>Password</dt>
            <dd>{DEMO.password}</dd>
            <dt>Phone OTP</dt>
            <dd>{DEMO.otp}</dd>
            <dt>Taken username</dt>
            <dd>{DEMO.takenUsername}</dd>
          </dl>
          <p className="demo-hint">Any other email starts the sign-up flow.</p>

          <p className="demo-label">Jump to</p>
          <div className="demo-row">
            <button type="button" onClick={() => navigate('/signin')}>
              Sign in
            </button>
            <button type="button" onClick={() => signInAsDemo('/app/bookings', { bookingsSetUp: false })}>
              Bookings intro
            </button>
            <button type="button" onClick={() => signInAsDemo('/app/bookings', { bookingsSetUp: true })}>
              Calls
            </button>
            <button type="button" onClick={() => signInAsDemo('/app/bookings/availability')}>
              Availability
            </button>
            <button type="button" onClick={() => signInAsDemo('/app/home')}>
              Home
            </button>
          </div>

          <p className="demo-label">Next call with Kabir</p>
          <div className="demo-seg" role="radiogroup" aria-label="Next call state">
            {(
              [
                ['scheduled', 'In 2h 15m'],
                ['soon', 'In 10 min'],
                ['live', 'Live now'],
              ] as const
            ).map(([k, l]) => (
              <button
                key={k}
                type="button"
                role="radio"
                aria-checked={state.callPhase === k}
                className={state.callPhase === k ? 'is-on' : ''}
                onClick={() => set({ callPhase: k, notifDismissed: '' })}
              >
                {l}
              </button>
            ))}
          </div>

          <button
            type="button"
            className="demo-reset"
            onClick={() => {
              // clear storage and reload straight to the landing page (no in-app redirect on the way)
              sessionStorage.clear()
              resetBookingsStorage()
              window.location.assign('/')
            }}
          >
            Reset all demo data
          </button>
        </div>
      )}
    </>
  )
}
