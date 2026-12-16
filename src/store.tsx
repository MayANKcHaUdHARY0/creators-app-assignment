import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react'

/**
 * Tiny app-wide store for the demo. Everything is mocked on the client and
 * persisted to sessionStorage so a refresh keeps you where you were.
 */

export const DEMO = {
  existingEmail: 'aanya@example.com',
  password: 'Creator@123',
  otp: '482916',
  takenUsername: 'aanya',
}

export type Profile = {
  firstName: string
  lastName: string
  username: string
  photo: string | null
}

type State = {
  method: 'email' | 'phone'
  email: string
  phone: string
  /** ISO code of the picked country (IN, US …) — +1 is shared by US and Canada */
  phoneCountry: string
  /** accounts that exist (email -> password) */
  accounts: Record<string, string>
  signedIn: boolean
  profile: Profile
  siteColor: string
  siteFont: string
  bookingsSetUp: boolean
  /** demo control for the "next call" states (C1 / C48 / C50 / C51 / C51b) */
  callPhase: 'scheduled' | 'soon' | 'live'
  notifDismissed: '' | 'soon' | 'live'
}

const initial: State = {
  method: 'email',
  email: '',
  phone: '',
  phoneCountry: 'IN',
  accounts: { [DEMO.existingEmail]: DEMO.password },
  signedIn: false,
  profile: { firstName: '', lastName: '', username: '', photo: null },
  siteColor: 'purple',
  siteFont: 'Geist',
  bookingsSetUp: false,
  callPhase: 'scheduled',
  notifDismissed: '',
}

const KEY = 'creators-app-state-v1'

function load(): State {
  try {
    const raw = sessionStorage.getItem(KEY)
    if (raw) return { ...initial, ...JSON.parse(raw) }
  } catch {
    /* ignore */
  }
  return initial
}

type Ctx = {
  state: State
  set: (patch: Partial<State>) => void
  reset: () => void
}

const StoreCtx = createContext<Ctx | null>(null)

export function StoreProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<State>(load)

  useEffect(() => {
    try {
      sessionStorage.setItem(KEY, JSON.stringify(state))
    } catch {
      /* storage full (large photo) – ignore */
    }
  }, [state])

  const set = useCallback((patch: Partial<State>) => setState((s) => ({ ...s, ...patch })), [])
  const reset = useCallback(() => setState(initial), [])

  return <StoreCtx.Provider value={{ state, set, reset }}>{children}</StoreCtx.Provider>
}

// eslint-disable-next-line react-refresh/only-export-components
export function useStore() {
  const ctx = useContext(StoreCtx)
  if (!ctx) throw new Error('useStore must be used inside StoreProvider')
  return ctx
}

export const isValidEmail = (v: string) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim())
export const isStrongPassword = (v: string) =>
  v.length >= 8 && /[a-z]/i.test(v) && /\d/.test(v) && /[^a-z0-9]/i.test(v)
