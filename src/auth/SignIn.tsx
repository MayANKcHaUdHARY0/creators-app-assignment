import { useEffect, useRef, useState, type FormEvent, type KeyboardEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { AppleLogo, CaretDown, Check, DeviceMobile, Envelope } from '@phosphor-icons/react'
import { AuthCard, AuthScreen, BrandMark, FieldError, PrimaryButton, TextField } from './AuthUI'
import { isValidEmail, useStore } from '../store'

function GoogleIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 20 20" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M19.6 10.23c0-.71-.06-1.39-.18-2.05H10v3.87h5.38a4.6 4.6 0 0 1-2 3.02v2.5h3.24c1.89-1.74 2.98-4.3 2.98-7.34z"
      />
      <path
        fill="#34A853"
        d="M10 20c2.7 0 4.96-.9 6.62-2.43l-3.24-2.5c-.9.6-2.04.95-3.38.95-2.6 0-4.8-1.76-5.59-4.12H1.07v2.59A10 10 0 0 0 10 20z"
      />
      <path fill="#FBBC05" d="M4.41 11.9A6.01 6.01 0 0 1 4.1 10c0-.66.11-1.3.31-1.9V5.51H1.07a10 10 0 0 0 0 8.98l3.34-2.59z" />
      <path
        fill="#EA4335"
        d="M10 3.98c1.47 0 2.79.5 3.82 1.5l2.87-2.87A9.62 9.62 0 0 0 10 0 10 10 0 0 0 1.07 5.51L4.41 8.1C5.2 5.74 7.4 3.98 10 3.98z"
      />
    </svg>
  )
}

const COUNTRIES = [
  { iso: 'IN', name: 'India', code: '+91' },
  { iso: 'US', name: 'United States', code: '+1' },
  { iso: 'GB', name: 'United Kingdom', code: '+44' },
  { iso: 'AE', name: 'United Arab Emirates', code: '+971' },
  { iso: 'CA', name: 'Canada', code: '+1' },
  { iso: 'AU', name: 'Australia', code: '+61' },
  { iso: 'SG', name: 'Singapore', code: '+65' },
  { iso: 'SA', name: 'Saudi Arabia', code: '+966' },
  { iso: 'DE', name: 'Germany', code: '+49' },
  { iso: 'NP', name: 'Nepal', code: '+977' },
  { iso: 'BD', name: 'Bangladesh', code: '+880' },
  { iso: 'LK', name: 'Sri Lanka', code: '+94' },
]
type Country = (typeof COUNTRIES)[number]

const PHONE_DIGITS = 10
/** "9876543210" → "98765 43210" */
const formatPhone = (d: string) => (d.length > 5 ? `${d.slice(0, 5)} ${d.slice(5)}` : d)

/** Split a saved "+91 98765 43210" back into country + digits. */
function parsePhone(saved: string, iso: string): { country: Country; digits: string } {
  const byIso = COUNTRIES.find((c) => c.iso === iso)
  const m = saved.match(/^(\+\d+)\s(.*)$/)
  const country = byIso ?? (m && COUNTRIES.find((c) => c.code === m[1])) ?? COUNTRIES[0]
  const digits = (m ? m[2] : saved).replace(/\D/g, '').slice(0, PHONE_DIGITS)
  return { country, digits }
}

function CountryPicker({ value, onChange }: { value: Country; onChange: (c: Country) => void }) {
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)
  const listRef = useRef<HTMLUListElement>(null)

  useEffect(() => {
    if (!open) return
    const close = (e: MouseEvent) => !ref.current?.contains(e.target as Node) && setOpen(false)
    document.addEventListener('mousedown', close)
    listRef.current?.querySelector<HTMLButtonElement>('[aria-selected="true"]')?.focus()
    return () => document.removeEventListener('mousedown', close)
  }, [open])

  const onKey = (e: KeyboardEvent) => {
    if (e.key === 'Escape') {
      setOpen(false)
      ;(ref.current?.querySelector('.cc-btn') as HTMLButtonElement | null)?.focus()
    }
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault()
      const items = [...(listRef.current?.querySelectorAll<HTMLButtonElement>('button') ?? [])]
      const i = items.indexOf(document.activeElement as HTMLButtonElement)
      items[(i + (e.key === 'ArrowDown' ? 1 : -1) + items.length) % items.length]?.focus()
    }
  }

  return (
    <div className="cc" ref={ref} onKeyDown={onKey}>
      <button
        type="button"
        className="cc-btn"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={`Country code: ${value.name} ${value.code}`}
        onClick={() => setOpen((o) => !o)}
      >
        {value.code}
        <CaretDown size={14} color="#5f5f69" />
      </button>
      {open && (
        <ul className="cc-list" role="listbox" aria-label="Country code" ref={listRef}>
          {COUNTRIES.map((c) => {
            const on = c.iso === value.iso
            return (
              <li key={c.iso}>
                <button
                  type="button"
                  role="option"
                  aria-selected={on}
                  className={on ? 'is-on' : ''}
                  onClick={() => {
                    onChange(c)
                    setOpen(false)
                  }}
                >
                  <span className="cc-iso">{c.iso}</span>
                  <span className="cc-name">{c.name}</span>
                  <span className="cc-code">{c.code}</span>
                  {on && <Check size={14} color="#18171d" />}
                </button>
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
}

export default function SignIn() {
  const { state, set } = useStore()
  const navigate = useNavigate()
  const [method, setMethod] = useState<'email' | 'phone'>(state.method)
  const [email, setEmail] = useState(state.email)
  const [initialPhone] = useState(() => parsePhone(state.phone, state.phoneCountry))
  const [country, setCountry] = useState<Country>(initialPhone.country)
  const [digits, setDigits] = useState(initialPhone.digits)
  const phoneInput = useRef<HTMLInputElement>(null)
  const [error, setError] = useState('')

  const value = method === 'email' ? email : digits
  const switchMethod = () => {
    setError('')
    setMethod((m) => (m === 'email' ? 'phone' : 'email'))
  }

  const submit = (e: FormEvent) => {
    e.preventDefault()
    if (method === 'email') {
      if (!isValidEmail(email)) {
        setError('Please enter a valid email address.')
        return
      }
      const clean = email.trim().toLowerCase()
      const exists = clean in state.accounts
      set({ method, email: clean })
      navigate(exists ? '/signin/password' : '/signup/password')
    } else {
      if (digits.length !== PHONE_DIGITS) {
        setError(`Please enter a valid ${PHONE_DIGITS}-digit mobile number.`)
        return
      }
      set({ method, phone: `${country.code} ${formatPhone(digits)}`, phoneCountry: country.iso })
      navigate('/verify')
    }
  }

  const social = () => {
    set({ signedIn: true })
    navigate('/onboarding/profile')
  }

  return (
    <AuthScreen overlay="soft">
      <AuthCard>
        <form className="auth-section-a" onSubmit={submit} noValidate>
          <BrandMark />
          <div className="welcome">
            <h1>Welcome to Creators.app</h1>
            <p>Please sign in or sign up below.</p>
          </div>
          <div className="field-row">
            <label htmlFor="auth-id">{method === 'email' ? 'Email' : 'Mobile number'}</label>
            <button type="button" className="method-toggle" onClick={switchMethod}>
              {method === 'email' ? (
                <>
                  <DeviceMobile size={16} color="#353241" /> Use Mobile Number
                </>
              ) : (
                <>
                  <Envelope size={16} color="#353241" /> Use Email
                </>
              )}
            </button>
          </div>
          {method === 'email' ? (
            <TextField
              id="auth-id"
              key="email"
              type="email"
              autoComplete="email"
              placeholder="you@email.com"
              value={email}
              invalid={!!error}
              aria-describedby={error ? 'auth-err' : undefined}
              onChange={(e) => {
                setEmail(e.target.value)
                setError('')
              }}
              autoFocus
            />
          ) : (
            <div className={`tf tf--phone ${error ? 'tf--invalid' : ''}`}>
              <CountryPicker
                value={country}
                onChange={(c) => {
                  setCountry(c)
                  setError('')
                  phoneInput.current?.focus()
                }}
              />
              <input
                id="auth-id"
                key="phone"
                ref={phoneInput}
                type="tel"
                inputMode="numeric"
                autoComplete="tel-national"
                placeholder="98765 43210"
                maxLength={PHONE_DIGITS + 1}
                value={formatPhone(digits)}
                aria-invalid={!!error || undefined}
                aria-describedby={error ? 'auth-err' : undefined}
                onKeyDown={(e) => {
                  // block letters and symbols as they're typed (shortcuts, navigation and editing keys still work)
                  if (e.key.length === 1 && !/\d/.test(e.key) && !e.ctrlKey && !e.metaKey) e.preventDefault()
                }}
                onChange={(e) => {
                  setDigits(e.target.value.replace(/\D/g, '').slice(0, PHONE_DIGITS))
                  setError('')
                }}
                autoFocus
              />
            </div>
          )}
          {error && <FieldError id="auth-err">{error}</FieldError>}
          <PrimaryButton type="submit" disabled={!value.trim()}>
            {method === 'email' ? 'Continue with Email' : 'Send Code'}
          </PrimaryButton>
        </form>
        <div className="auth-divider" />
        {method === 'email' && (
          <>
            <div className="auth-section-b">
              <button type="button" className="btn-social" onClick={social}>
                <GoogleIcon /> Sign in with Google
              </button>
              <button type="button" className="btn-social" onClick={social}>
                <AppleLogo size={20} weight="fill" color="#000" /> Sign in with Apple
              </button>
            </div>
          </>
        )}
      </AuthCard>
    </AuthScreen>
  )
}
