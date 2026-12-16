import { useState, type FormEvent } from 'react'
import { Navigate, useNavigate } from 'react-router-dom'
import {
  AuthCard,
  AuthScreen,
  BackButton,
  EmailChip,
  FieldError,
  PasswordField,
  PrimaryButton,
  StepHeading,
} from './AuthUI'
import { isStrongPassword, useStore } from '../store'

/** 3b — Continue with Email (Existing Account) */
export function ExistingPassword() {
  const { state, set } = useStore()
  const navigate = useNavigate()
  const [pw, setPw] = useState('')
  const [error, setError] = useState(false)

  if (!state.email) return <Navigate to="/signin" replace />

  const submit = (e: FormEvent) => {
    e.preventDefault()
    if (state.accounts[state.email] !== pw) {
      setError(true)
      return
    }
    const known = state.email === 'aanya@example.com'
    set({
      signedIn: true,
      ...(known && !state.profile.firstName
        ? { profile: { firstName: 'Aanya', lastName: 'Kapoor', username: 'aanya', photo: null } }
        : {}),
    })
    navigate(state.profile.firstName || known ? '/bookings' : '/onboarding/profile')
  }

  return (
    <AuthScreen overlay="strong">
      <AuthCard className="auth-card--padded">
        <form className="stack-24" onSubmit={submit} noValidate>
          <BackButton onClick={() => navigate('/signin')} />
          <EmailChip value={state.email} onEdit={() => navigate('/signin')} />
          <StepHeading title="Enter your password" sub="Welcome back! Enter your password to continue." />
          <div className="stack-8">
            <PasswordField
              aria-label="Password"
              autoComplete="current-password"
              placeholder="Password"
              value={pw}
              invalid={error}
              onChange={(e) => {
                setPw(e.target.value)
                setError(false)
              }}
              autoFocus
            />
            {error && <FieldError>Incorrect password. Try again or reset it.</FieldError>}
            <div className="forgot-row">
              <button type="button" className="link-strong" onClick={() => navigate('/reset')}>
                Forgot password?
              </button>
            </div>
          </div>
          <PrimaryButton type="submit" disabled={!pw}>
            Log In
          </PrimaryButton>
        </form>
      </AuthCard>
    </AuthScreen>
  )
}

/** 3c — Continue with Email (New Account) */
export function CreatePassword() {
  const { state, set } = useStore()
  const navigate = useNavigate()
  const [pw, setPw] = useState('')
  const [touched, setTouched] = useState(false)

  if (!state.email) return <Navigate to="/signin" replace />

  const weak = touched && pw.length > 0 && !isStrongPassword(pw)

  const submit = (e: FormEvent) => {
    e.preventDefault()
    setTouched(true)
    if (!isStrongPassword(pw)) return
    set({ accounts: { ...state.accounts, [state.email]: pw }, signedIn: true })
    navigate('/onboarding/profile')
  }

  return (
    <AuthScreen overlay="strong">
      <AuthCard className="auth-card--padded">
        <form className="stack-24" onSubmit={submit} noValidate>
          <BackButton onClick={() => navigate('/signin')} />
          <EmailChip value={state.email} onEdit={() => navigate('/signin')} />
          <StepHeading title="Create a password" sub="You're creating a new Creators.app account." />
          <div className="stack-12">
            <PasswordField
              aria-label="New password"
              autoComplete="new-password"
              placeholder="Password"
              value={pw}
              invalid={weak}
              onChange={(e) => setPw(e.target.value)}
              onBlur={() => setTouched(true)}
              autoFocus
            />
            {weak ? (
              <FieldError>Password must be 8+ characters and include a letter, a number, and a symbol.</FieldError>
            ) : (
              <p className="field-hint">Use 8+ characters with a mix of letters, numbers &amp; symbols.</p>
            )}
          </div>
          <PrimaryButton type="submit" disabled={!pw || weak}>
            Create Account
          </PrimaryButton>
        </form>
      </AuthCard>
    </AuthScreen>
  )
}

/** 3b-recovery-1 / 3b-recovery-2 */
export function ResetPassword() {
  const { state } = useStore()
  const navigate = useNavigate()
  const [sent, setSent] = useState(false)
  const [resent, setResent] = useState(false)

  if (!state.email) return <Navigate to="/signin" replace />

  return (
    <AuthScreen overlay="strong">
      <AuthCard className="auth-card--padded">
        <div className="stack-24">
          <BackButton onClick={() => (sent ? setSent(false) : navigate('/signin/password'))} />
          <EmailChip value={state.email} onEdit={() => navigate('/signin')} />
          {sent ? (
            <>
              <StepHeading title="Check your inbox" sub={`We've sent a password reset link to ${state.email}.`} />
              <PrimaryButton type="button" onClick={() => navigate('/signin/password')}>
                Back to Log In
              </PrimaryButton>
              <p className="resend-link">
                Didn't get it?{' '}
                <button type="button" onClick={() => setResent(true)}>
                  {resent ? 'Link sent again' : 'Resend link'}
                </button>
              </p>
            </>
          ) : (
            <>
              <StepHeading title="Reset your password" sub="We'll send a reset link to the email above." />
              <PrimaryButton type="button" onClick={() => setSent(true)}>
                Send Reset Link
              </PrimaryButton>
            </>
          )}
        </div>
      </AuthCard>
    </AuthScreen>
  )
}
