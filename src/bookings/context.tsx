import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from 'react'
import {
  INITIAL_AVAILABILITY,
  INITIAL_REQUESTS,
  INITIAL_UPCOMING,
  type Availability,
  type Request,
  type Upcoming,
} from './data'

export type Toast = { id: number; text: string; action?: { label: string; run: () => void } }

type Ctx = {
  requests: Request[]
  setRequests: (fn: (r: Request[]) => Request[]) => void
  upcoming: Upcoming[]
  setUpcoming: (fn: (u: Upcoming[]) => Upcoming[]) => void
  saved: Availability
  setSaved: (a: Availability) => void
  /** availability edits not yet saved; null = no changes */
  draft: Availability | null
  setDraft: (a: Availability | null) => void
  toast: Toast | null
  showToast: (text: string, action?: Toast['action']) => void
  /** navigation guard for unsaved availability changes */
  guard: { current: ((go: () => void) => boolean) | null }
}

const BookingsCtx = createContext<Ctx | null>(null)
const KEY = 'creators-app-bookings-v1'

type Persisted = { requests: Request[]; upcoming: Upcoming[]; saved: Availability }

function load(): Persisted {
  try {
    const raw = sessionStorage.getItem(KEY)
    if (raw) return JSON.parse(raw)
  } catch {
    /* ignore */
  }
  return { requests: INITIAL_REQUESTS, upcoming: INITIAL_UPCOMING, saved: INITIAL_AVAILABILITY }
}

export function BookingsProvider({ children }: { children: ReactNode }) {
  const [init] = useState(load)
  const [requests, setReq] = useState(init.requests)
  const [upcoming, setUp] = useState(init.upcoming)
  const [saved, setSaved] = useState(init.saved)
  const [draft, setDraft] = useState<Availability | null>(null)
  const [toast, setToast] = useState<Toast | null>(null)
  const timer = useRef<number | undefined>(undefined)
  const guard = useRef<((go: () => void) => boolean) | null>(null)

  useEffect(() => {
    sessionStorage.setItem(KEY, JSON.stringify({ requests, upcoming, saved }))
  }, [requests, upcoming, saved])

  const showToast = useCallback((text: string, action?: Toast['action']) => {
    window.clearTimeout(timer.current)
    setToast({ id: Date.now(), text, action })
    timer.current = window.setTimeout(() => setToast(null), action ? 6000 : 3500)
  }, [])

  const setRequests = useCallback((fn: (r: Request[]) => Request[]) => setReq(fn), [])
  const setUpcoming = useCallback((fn: (u: Upcoming[]) => Upcoming[]) => setUp(fn), [])

  return (
    <BookingsCtx.Provider
      value={{ requests, setRequests, upcoming, setUpcoming, saved, setSaved, draft, setDraft, toast, showToast, guard }}
    >
      {children}
    </BookingsCtx.Provider>
  )
}

// eslint-disable-next-line react-refresh/only-export-components
export function useBookings() {
  const ctx = useContext(BookingsCtx)
  if (!ctx) throw new Error('useBookings must be used inside BookingsProvider')
  return ctx
}

export function resetBookingsStorage() {
  sessionStorage.removeItem(KEY)
}
