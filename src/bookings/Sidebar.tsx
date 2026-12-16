import { useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import {
  BookOpen,
  Calendar,
  CaretDown,
  CaretRight,
  CaretUp,
  ChartBar,
  ChatCircleDots,
  Handshake,
  House,
  Images,
  Lightning,
  SignOut,
  Wallet,
} from '@phosphor-icons/react'
import { useStore } from '../store'
import { resetBookingsStorage, useBookings } from './context'

type Item = { label: string; icon: typeof House; to?: string; badge?: number }

const GROUPS: { title: string; items: Item[] }[] = [
  {
    title: 'OVERVIEW',
    items: [
      { label: 'Home', icon: House, to: '/app/home' },
      { label: 'Bookings', icon: Calendar, to: '/app/bookings' },
      { label: 'Messages', icon: ChatCircleDots },
      { label: 'Analytics', icon: ChartBar },
    ],
  },
  {
    title: 'MAIN',
    items: [
      { label: 'Brands & Work', icon: Handshake, badge: 3 },
      { label: 'DM Automation', icon: Lightning },
      { label: 'Scheduling Posts', icon: Images },
    ],
  },
  {
    title: 'MORE',
    items: [
      { label: 'Wallet & Earnings', icon: Wallet },
      { label: 'Learn & Earn', icon: BookOpen },
    ],
  },
]

const initials = (s: string) =>
  s
    .split(/\s+/)
    .filter(Boolean)
    .map((w) => w[0])
    .join('')
    .slice(0, 2)
    .toUpperCase()

export default function Sidebar({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { state, reset } = useStore()
  const { showToast, guard } = useBookings()
  const navigate = useNavigate()
  const { pathname } = useLocation()
  const [acctOpen, setAcctOpen] = useState(false)

  const go = (to: string) => {
    const run = () => navigate(to)
    if (guard.current && guard.current(run)) return
    run()
  }

  const p = state.profile
  const fullName = [p.firstName, p.lastName].filter(Boolean).join(' ') || 'Karina Dang'
  const email = state.email || 'karinadang.design@gmail.com'
  const username = p.username || 'aanya'

  return (
    <>
      <div className={`sidebar-scrim ${open ? 'is-open' : ''}`} onClick={onClose} />
      <aside className={`sidebar ${open ? 'is-open' : ''}`}>
        <div className="sb-brand">
          <span className="sb-logo" />
          Creators.app
        </div>

        <div className="sb-site">
          <p className="sb-group-title sb-group-title--flush">YOUR WEBSITE</p>
          <button type="button" className="sb-site-pill" onClick={() => go('/onboarding/website')}>
            <span className="sb-initials">{p.photo ? <img src={p.photo} alt="" /> : initials(fullName) || 'AK'}</span>
            <span className="sb-site-url">creators.app/{username}</span>
            <CaretRight size={16} color="#353241" />
          </button>
        </div>

        {GROUPS.map((g) => (
          <nav className="sb-group" key={g.title} aria-label={g.title}>
            <p className="sb-group-title">{g.title}</p>
            {g.items.map((it) => {
              const active = it.to && pathname.startsWith(it.to)
              const Icon = it.icon
              return (
                <button
                  type="button"
                  key={it.label}
                  className={`sb-item ${active ? 'is-active' : ''}`}
                  aria-current={active ? 'page' : undefined}
                  onClick={() =>
                    it.to ? go(it.to) : showToast(`${it.label} isn’t part of this assignment — try Bookings`)
                  }
                >
                  <Icon size={16} color="#353241" />
                  <span>{it.label}</span>
                  {it.badge ? <span className="sb-badge">{it.badge}</span> : null}
                </button>
              )
            })}
          </nav>
        ))}

        <div className="sb-account-wrap">
          {acctOpen && (
            <div className="sb-account-menu">
              <button
                type="button"
                onClick={() => {
                  reset()
                  resetBookingsStorage()
                  navigate('/')
                }}
              >
                <SignOut size={16} /> Sign out
              </button>
            </div>
          )}
          <button type="button" className="sb-account" onClick={() => setAcctOpen((o) => !o)} aria-expanded={acctOpen}>
            <span className="sb-initials sb-initials--lg">{initials(fullName) || 'KD'}</span>
            <span className="sb-account__text">
              <span className="sb-account__name">{fullName}</span>
              <span className="sb-account__email">{email}</span>
            </span>
            <span className="sb-account__carets">
              <CaretUp size={16} color="#353241" />
              <CaretDown size={16} color="#353241" />
            </span>
          </button>
        </div>
      </aside>
    </>
  )
}
