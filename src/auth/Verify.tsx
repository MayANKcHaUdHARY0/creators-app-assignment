import { useEffect, useRef, useState, type ClipboardEvent, type FormEvent, type KeyboardEvent } from 'react'
import { Navigate, useNavigate } from 'react-router-dom'
import { AuthCard, AuthScreen, BackButton, FieldError, PrimaryButton, StepHeading } from './AuthUI'
import { DEMO, useStore } from '../store'

const LEN = 6

/** 3e — OTP Verification */
export default function Verify() {
  const { state, set } = useStore()
  const navigate = useNavigate()
  const [digits, setDigits] = useState<string[]>(Array(LEN).fill(''))
  const [error, setError] = useState(false)
  const [seconds, setSeconds] = useState(30)
  const refs = useRef<(HTMLInputElement | null)[]>([])

  useEffect(() => {
    if (seconds <= 0) return
    const t = setTimeout(() => setSeconds((s) => s - 1), 1000)
    return () => clearTimeout(t)
  }, [seconds])

  if (!state.phone) return <Navigate to="/signin" replace />

  const focus = (i: number) => refs.current[Math.max(0, Math.min(LEN - 1, i))]?.focus()

  const setAt = (i: number, v: string) => {
    setError(false)
    setDigits((d) => {
      const next = [...d]
      next[i] = v
      return next
    })
  }

  const onChange = (i: number, raw: string) => {
    const v = raw.replace(/\D/g, '')
    if (!v) return setAt(i, '')
    if (v.length > 1) return fill(v, i)
    setAt(i, v)
    focus(i + 1)
  }

  const fill = (v: string, from = 0) => {
    setError(false)
    setDigits((d) => {
      const next = [...d]
      for (let k = 0; k < v.length && from + k < LEN; k++) next[from + k] = v[k]
      return next
    })
    focus(from + v.length)
  }

  const onKey = (i: number, e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace' && !digits[i]) {
      e.preventDefault()
      setAt(i - 1 < 0 ? 0 : i - 1, '')
      focus(i - 1)
    } else if (e.key === 'ArrowLeft') focus(i - 1)
    else if (e.key === 'ArrowRight') focus(i + 1)
  }

  const onPaste = (e: ClipboardEvent<HTMLInputElement>) => {
    const v = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, LEN)
    if (v) {
      e.preventDefault()
      fill(v, 0)
    }
  }

  const code = digits.join('')
  const submit = (e: FormEvent) => {
    e.preventDefault()
    if (code !== DEMO.otp) {
      setError(true)
      return
    }
    set({ signedIn: true })
    navigate(state.profile.firstName ? '/bookings' : '/onboarding/profile')
  }

  const mmss = `00:${String(seconds).padStart(2, '0')}`

  return (
    <AuthScreen overlay="strong">
      <AuthCard className="auth-card--padded">
        <form className="stack-24" onSubmit={submit} noValidate>
          <BackButton onClick={() => navigate('/signin')} />
          <StepHeading title="Enter verification code" sub={`We sent a 6-digit code to ${state.phone}.`} />
          <div className="otp-row" role="group" aria-label="Verification code">
            {digits.map((d, i) => (
              <input
                key={i}
                ref={(el) => {
                  refs.current[i] = el
                }}
                className={`otp-digit ${error ? 'otp-digit--invalid' : ''}`}
                inputMode="numeric"
                autoComplete={i === 0 ? 'one-time-code' : 'off'}
                aria-label={`Digit ${i + 1}`}
                maxLength={LEN}
                value={d}
                autoFocus={i === 0}
                onChange={(e) => onChange(i, e.target.value)}
                onKeyDown={(e) => onKey(i, e)}
                onPaste={onPaste}
                onFocus={(e) => e.target.select()}
              />
            ))}
          </div>
          {error && <FieldError>That code didn't match. Try again.</FieldError>}
          <p className="resend">
            <span>Didn't get a code?</span>
            {seconds > 0 ? (
              <strong>Resend in {mmss}</strong>
            ) : (
              <button
                type="button"
                onClick={() => {
                  setSeconds(30)
                  setDigits(Array(LEN).fill(''))
                  setError(false)
                  focus(0)
                }}
              >
                Resend code
              </button>
            )}
          </p>
          <PrimaryButton type="submit" disabled={code.length < LEN}>
            Verify
          </PrimaryButton>
        </form>
      </AuthCard>
    </AuthScreen>
  )
}
