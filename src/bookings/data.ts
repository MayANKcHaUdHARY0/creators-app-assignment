import av1 from '../assets/av-1.jpg'
import av2 from '../assets/av-2.jpg'
import av3 from '../assets/av-3.jpg'
import av4 from '../assets/av-4.jpg'
import av5 from '../assets/av-5.jpg'

/** The design's "today" — Mon, Oct 5 2026 (Upcoming shows TODAY 5, WED 7, SAT 10). */
export const DEMO_TODAY = new Date(2026, 9, 5)

export type CallKind = 'video' | 'voice'

export type Request = {
  id: string
  name: string
  handle: string
  history: string
  fanSince: string
  kind: CallKind
  minutes: number
  price: number
  date: string // yyyy-mm-dd
  start: number // minutes from midnight
  respondIn: string
  conflict?: string
  message: string
  longMessage: string
  avatar: string
  avatarBg: string
}

export type Upcoming = {
  id: string
  name: string
  kind: CallKind
  minutes: number
  price: number
  date: string
  start: number
  avatar: string
  avatarBg: string
}

export const INITIAL_REQUESTS: Request[] = [
  {
    id: 'priya',
    name: 'Priya Sharma',
    handle: '@priya.wellness',
    history: 'First-time booking',
    fanSince: 'Aug 2026',
    kind: 'video',
    minutes: 30,
    price: 1500,
    date: '2026-10-08',
    start: 16 * 60,
    respondIn: '22h',
    conflict: '1 other request for this time',
    message: '"Excited to chat about my wellness routine — first time booking!"',
    longMessage: '“Excited to chat about my wellness routine — first time booking! I’d love tips on building a morning habit.”',
    avatar: av1,
    avatarBg: '#ffe8cc',
  },
  {
    id: 'rohan',
    name: 'Rohan Mehta',
    handle: '@rohan.lifts',
    history: 'Booked 2 calls before',
    fanSince: 'Mar 2026',
    kind: 'voice',
    minutes: 15,
    price: 800,
    date: '2026-10-09',
    start: 11 * 60,
    respondIn: '40h',
    message: '"Quick fitness Q&A, following up on your last reel."',
    longMessage: '“Quick fitness Q&A, following up on your last reel. Want to check my form on deadlifts.”',
    avatar: av2,
    avatarBg: '#c6ede5',
  },
]

export const INITIAL_UPCOMING: Upcoming[] = [
  { id: 'kabir', name: 'Kabir Singh', kind: 'video', minutes: 30, price: 1500, date: '2026-10-05', start: 16 * 60, avatar: av3, avatarBg: '#e1d7fd' },
  { id: 'ananya', name: 'Ananya Rao', kind: 'voice', minutes: 15, price: 800, date: '2026-10-07', start: 18 * 60, avatar: av4, avatarBg: '#c6ede5' },
  { id: 'meera', name: 'Meera Iyer', kind: 'video', minutes: 30, price: 1500, date: '2026-10-10', start: 12 * 60, avatar: av5, avatarBg: '#e7defd' },
]

/** Calls further out that the "Add unavailable days" modal warns about. */
export const LATER_BOOKINGS = [
  { name: 'Ananya Rao', date: '2026-10-21', start: 18 * 60, kind: 'Voice' },
  { name: 'Mamaearth', date: '2026-10-22', start: 14 * 60, kind: 'Video' },
]

/* ---------------- availability ---------------- */

export type Block = { start: number; end: number }
export type Day = { key: string; label: string; short: string; on: boolean; blocks: Block[] }
export type Override = { id: string; from: string; to: string; note: string }
export type Rules = { breakMin: string; notice: string; horizon: string }

export type Availability = {
  timezone: string
  days: Day[]
  overrides: Override[]
  rules: Rules
  prices: { video: number; voice: number }
}

const h = (hh: number, mm = 0) => hh * 60 + mm

export const RECOMMENDED_RULES: Rules = { breakMin: '15 min', notice: '24 hours', horizon: '30 days ahead' }

export const INITIAL_AVAILABILITY: Availability = {
  timezone: 'Asia/Kolkata (IST)',
  days: [
    { key: 'mon', label: 'Monday', short: 'Mon', on: true, blocks: [{ start: h(10), end: h(13) }, { start: h(15), end: h(18) }] },
    { key: 'tue', label: 'Tuesday', short: 'Tue', on: true, blocks: [{ start: h(10), end: h(13) }, { start: h(14), end: h(18) }] },
    { key: 'wed', label: 'Wednesday', short: 'Wed', on: true, blocks: [{ start: h(10), end: h(18) }] },
    { key: 'thu', label: 'Thursday', short: 'Thu', on: true, blocks: [{ start: h(11), end: h(13) }, { start: h(14), end: h(18) }] },
    { key: 'fri', label: 'Friday', short: 'Fri', on: true, blocks: [{ start: h(10), end: h(16) }] },
    { key: 'sat', label: 'Saturday', short: 'Sat', on: true, blocks: [{ start: h(11), end: h(14) }] },
    { key: 'sun', label: 'Sunday', short: 'Sun', on: false, blocks: [] },
  ],
  overrides: [{ id: 'o1', from: '2026-10-15', to: '2026-10-18', note: 'Travelling' }],
  rules: RECOMMENDED_RULES,
  prices: { video: 1500, voice: 800 },
}

export const TIMEZONES = [
  'Asia/Kolkata (IST)',
  'Asia/Dubai (GST)',
  'Europe/London (GMT)',
  'America/New_York (EST)',
  'America/Los_Angeles (PST)',
  'Asia/Singapore (SGT)',
]

export const RULE_OPTIONS = {
  breakMin: ['No break', '5 min', '10 min', '15 min', '30 min'],
  notice: ['2 hours', '6 hours', '12 hours', '24 hours', '48 hours'],
  horizon: ['7 days ahead', '14 days ahead', '30 days ahead', '60 days ahead'],
}

/* ---------------- formatting ---------------- */

export const rupees = (n: number) => '₹' + n.toLocaleString('en-IN')

const parts = (m: number) => {
  const hh = Math.floor(m / 60) % 24
  const mm = m % 60
  const period = hh >= 12 ? 'PM' : 'AM'
  const h12 = hh % 12 === 0 ? 12 : hh % 12
  return { t: `${h12}:${String(mm).padStart(2, '0')}`, period }
}

export const fmtTime = (m: number) => {
  const p = parts(m)
  return `${p.t} ${p.period}`
}

/** "10:00 AM – 1:00 PM" or "3:00 – 6:00 PM" when both are in the same half of the day. */
export const fmtRange = (a: number, b: number) => {
  const pa = parts(a)
  const pb = parts(b)
  return pa.period === pb.period ? `${pa.t} – ${pb.t} ${pb.period}` : `${pa.t} ${pa.period} – ${pb.t} ${pb.period}`
}

export const fmtBlocks = (blocks: Block[]) => blocks.map((b) => fmtRange(b.start, b.end)).join(', ')

export const sameBlocks = (a: Block[], b: Block[]) =>
  a.length === b.length && a.every((x, i) => x.start === b[i].start && x.end === b[i].end)

export const toDate = (iso: string) => {
  const [y, m, d] = iso.split('-').map(Number)
  return new Date(y, m - 1, d)
}

export const toIso = (d: Date) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`

export const WEEKDAY = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
export const MONTH = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
export const MONTH_LONG = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
]

export const fmtDay = (iso: string) => {
  const d = toDate(iso)
  return `${WEEKDAY[d.getDay()]}, ${MONTH[d.getMonth()]} ${d.getDate()}`
}

export const daysBetween = (a: string, b: string) => Math.round((toDate(b).getTime() - toDate(a).getTime()) / 86400000)
