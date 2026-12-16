import { useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  ArrowLeft,
  ArrowUpRight,
  Calendar,
  CaretDown,
  CaretLeft,
  CaretRight,
  Check,
  CurrencyCircleDollar,
  Globe,
  Phone,
  Plus,
  Shield,
  VideoCamera,
  Warning,
  X,
} from '@phosphor-icons/react'
import { useStore } from '../store'
import { useBookings } from './context'
import { Modal, Select } from './ui'
import {
  DEMO_TODAY,
  LATER_BOOKINGS,
  MONTH,
  MONTH_LONG,
  RECOMMENDED_RULES,
  RULE_OPTIONS,
  TIMEZONES,
  WEEKDAY,
  fmtBlocks,
  fmtDay,
  fmtRange,
  fmtTime,
  rupees,
  sameBlocks,
  toDate,
  toIso,
  daysBetween,
  type Availability as Avail,
  type Block,
  type Override,
} from './data'

const clone = <T,>(x: T): T => JSON.parse(JSON.stringify(x))
const TIME_OPTIONS = Array.from({ length: 35 }, (_, i) => 6 * 60 + i * 30) // 6:00 AM – 11:00 PM

/* ---------------- time dropdown (C25) ---------------- */
function TimeSelect({
  value,
  onChange,
  disabled,
  active,
  label,
}: {
  value: number
  onChange: (v: number) => void
  disabled: (t: number) => boolean
  active?: boolean
  label: string
}) {
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)
  const listRef = useRef<HTMLUListElement>(null)
  useEffect(() => {
    if (!open) return
    const close = (e: MouseEvent) => !ref.current?.contains(e.target as Node) && setOpen(false)
    document.addEventListener('mousedown', close)
    const sel = listRef.current?.querySelector('.is-on') as HTMLElement | null
    if (sel && listRef.current) listRef.current.scrollTop = sel.offsetTop - 40
    return () => document.removeEventListener('mousedown', close)
  }, [open])
  return (
    <div className="tsel" ref={ref}>
      <button
        type="button"
        className={`tsel-btn ${open || active ? 'is-active' : ''}`}
        aria-label={`${label}: ${fmtTime(value)}`}
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
      >
        {fmtTime(value)} <CaretDown size={11} />
      </button>
      {open && (
        <div className="tsel-pop">
          <ul role="listbox" aria-label={label} ref={listRef}>
            {TIME_OPTIONS.map((t) => {
              const dis = disabled(t)
              return (
                <li key={t}>
                  <button
                    type="button"
                    role="option"
                    aria-selected={t === value}
                    aria-disabled={dis}
                    className={`${t === value ? 'is-on' : ''} ${dis ? 'is-off' : ''}`}
                    onClick={() => {
                      if (dis) return
                      onChange(t)
                      setOpen(false)
                    }}
                  >
                    <span>{fmtTime(t)}</span>
                    {dis && <small>In use</small>}
                    {t === value && !dis && <Check size={12} />}
                  </button>
                </li>
              )
            })}
          </ul>
          <p className="tsel-foot">Times already in your hours are greyed out.</p>
        </div>
      )}
    </div>
  )
}

/* ---------------- copy popover (C26 / C26b) ---------------- */
function CopyPopover({
  from,
  days,
  onCancel,
  onCopy,
}: {
  from: number
  days: Avail['days']
  onCancel: () => void
  onCopy: (targets: number[]) => void
}) {
  const src = days[from]
  const [picked, setPicked] = useState<number[]>([])
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const close = (e: MouseEvent) => !ref.current?.contains(e.target as Node) && onCancel()
    const esc = (e: KeyboardEvent) => e.key === 'Escape' && onCancel()
    document.addEventListener('mousedown', close)
    window.addEventListener('keydown', esc)
    return () => {
      document.removeEventListener('mousedown', close)
      window.removeEventListener('keydown', esc)
    }
  }, [onCancel])

  const others = days.map((d, i) => ({ d, i })).filter((x) => x.i !== from)
  const same = others.filter((x) => x.d.on && sameBlocks(x.d.blocks, src.blocks))
  const sameNames = same.map((x) => x.d.short)
  const list = (a: string[]) => (a.length > 1 ? `${a.slice(0, -1).join(', ')} and ${a[a.length - 1]}` : a[0])
  const btnLabel =
    picked.length === 0 ? 'Copy' : picked.length === 1 ? `Copy to ${days[picked[0]].label}` : `Copy to ${picked.length} days`

  return (
    <div className="copy-pop" ref={ref} role="dialog" aria-label={`Copy ${src.label}’s hours`}>
      <p className="copy-title">Copy {src.label}’s hours to</p>
      <p className="copy-sub">{fmtBlocks(src.blocks)}</p>
      {same.length > 0 && (
        <p className="copy-note">
          {list(sameNames)} already {same.length > 1 ? 'have' : 'has'} these hours — nothing to copy there.
        </p>
      )}
      <div className="copy-opts">
        {others.map(({ d, i }) => {
          const isSame = same.some((x) => x.i === i)
          const on = picked.includes(i)
          return (
            <label key={d.key} className={`copy-opt ${isSame ? 'is-same' : ''}`}>
              <input
                type="checkbox"
                disabled={isSame}
                checked={isSame || on}
                onChange={() => setPicked((p) => (on ? p.filter((x) => x !== i) : [...p, i]))}
              />
              <span className={`cbox ${on ? 'is-on' : ''} ${isSame ? 'is-same' : ''}`} aria-hidden="true">
                {(on || isSame) && <Check size={12} weight="bold" />}
              </span>
              <span className="copy-day">{d.label}</span>
              {isSame && <small>Same hours</small>}
              {!isSame && !d.on && <small>Turns it on</small>}
            </label>
          )
        })}
      </div>
      <p className="copy-foot">Replaces the hours on the days you pick.</p>
      <div className="copy-actions">
        <button type="button" className="btn btn--outline" onClick={onCancel}>
          Cancel
        </button>
        <button type="button" className="btn btn--dark" disabled={picked.length === 0} onClick={() => onCopy(picked)}>
          {btnLabel}
        </button>
      </div>
    </div>
  )
}

/* ---------------- add unavailable days (C27) ---------------- */
function inRange(iso: string, a: string, b: string) {
  return iso >= a && iso <= b
}

function AddDaysModal({
  overrides,
  onClose,
  onAdd,
}: {
  overrides: Override[]
  onClose: () => void
  onAdd: (o: Override) => void
}) {
  const { upcoming } = useBookings()
  const [month, setMonth] = useState(new Date(DEMO_TODAY.getFullYear(), DEMO_TODAY.getMonth(), 1))
  const [from, setFrom] = useState<string | null>(null)
  const [to, setTo] = useState<string | null>(null)
  const [note, setNote] = useState('')
  const todayIso = toIso(DEMO_TODAY)

  const cells = useMemo(() => {
    const first = new Date(month)
    const offset = (first.getDay() + 6) % 7 // Monday first
    const daysIn = new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate()
    const out: (string | null)[] = Array(offset).fill(null)
    for (let d = 1; d <= daysIn; d++) out.push(toIso(new Date(month.getFullYear(), month.getMonth(), d)))
    while (out.length % 7) out.push(null)
    return out
  }, [month])

  const existing = (iso: string) => overrides.find((o) => inRange(iso, o.from, o.to))
  const end = to ?? from
  const pick = (iso: string) => {
    if (!from || (from && to)) {
      setFrom(iso)
      setTo(null)
    } else if (iso < from) {
      setTo(from)
      setFrom(iso)
    } else setTo(iso)
  }

  const blockedInMonth = overrides.filter(
    (o) => toDate(o.from).getMonth() === month.getMonth() && toDate(o.from).getFullYear() === month.getFullYear(),
  )

  const affected =
    from && end
      ? [
          ...upcoming
            .filter((u) => inRange(u.date, from, end))
            .map((u) => ({ name: u.name, date: u.date, start: u.start, kind: u.kind === 'video' ? 'Video' : 'Voice' })),
          ...LATER_BOOKINGS.filter((b) => inRange(b.date, from, end)),
        ]
      : []

  const count = from && end ? daysBetween(from, end) + 1 : 0
  const clash = from && end ? overrides.find((o) => o.from <= end && o.to >= from) : undefined

  return (
    <Modal onClose={onClose} labelledBy="add-days-title" className="modal--days">
      <div className="modal-head">
        <div>
          <h2 id="add-days-title" className="modal-title modal-title--20">
            Add unavailable days
          </h2>
          <p className="modal-sub">Pick the days you’re not available. No one can book you on these days.</p>
        </div>
        <button type="button" className="icon-x" onClick={onClose} aria-label="Close">
          <X size={15} />
        </button>
      </div>

      <div className="cal">
        <div className="cal-head">
          <button
            type="button"
            aria-label="Previous month"
            disabled={month <= new Date(DEMO_TODAY.getFullYear(), DEMO_TODAY.getMonth(), 1)}
            onClick={() => setMonth(new Date(month.getFullYear(), month.getMonth() - 1, 1))}
          >
            <CaretLeft size={14} />
          </button>
          <b>
            {MONTH_LONG[month.getMonth()]} {month.getFullYear()}
          </b>
          <button
            type="button"
            aria-label="Next month"
            onClick={() => setMonth(new Date(month.getFullYear(), month.getMonth() + 1, 1))}
          >
            <CaretRight size={14} />
          </button>
        </div>
        <div className="cal-grid cal-grid--wk">
          {['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'].map((w) => (
            <span key={w}>{w}</span>
          ))}
        </div>
        <div className="cal-grid">
          {cells.map((iso, i) => {
            if (!iso) return <span key={i} className="cal-day cal-day--empty" />
            const past = iso < todayIso
            const off = existing(iso)
            const isStart = iso === from
            const isEnd = iso === end
            const mid = from && end && iso > from && iso < end
            const cls = [
              'cal-day',
              past && 'is-past',
              off && 'is-off',
              (isStart || isEnd) && 'is-sel',
              isStart && 'is-start',
              isEnd && 'is-end',
              mid && 'is-mid',
              iso === todayIso && 'is-today',
            ]
              .filter(Boolean)
              .join(' ')
            return (
              <button
                type="button"
                key={iso}
                className={cls}
                disabled={past || !!off}
                aria-pressed={!!(isStart || isEnd || mid)}
                aria-label={`${fmtDay(iso)}${off ? ` — already unavailable (${off.note})` : ''}`}
                onClick={() => pick(iso)}
              >
                {toDate(iso).getDate()}
              </button>
            )
          })}
        </div>
        {blockedInMonth.map((o) => (
          <p className="cal-note" key={o.id}>
            {MONTH[toDate(o.from).getMonth()]} {toDate(o.from).getDate()}
            {o.to !== o.from ? `–${toDate(o.to).getDate()}` : ''} is already unavailable ({o.note || 'Unavailable'})
          </p>
        ))}
      </div>

      {from && end && (
        <p className={`info-note info-note--strong ${clash ? 'info-note--warn' : ''}`}>
          <Calendar size={14} />
          {from === end ? fmtDay(from) : `${fmtDay(from)} – ${fmtDay(end)}`} · {count} {count === 1 ? 'day' : 'days'}{' '}
          unavailable
          {clash && ` · overlaps ${clash.note || 'existing days off'}`}
        </p>
      )}

      <div className="field-block field-block--6">
        <label className="field-label field-label--12" htmlFor="days-note">
          Note for yourself (optional)
        </label>
        <input
          id="days-note"
          className="input"
          value={note}
          maxLength={40}
          placeholder="e.g. Goa shoot"
          onChange={(e) => setNote(e.target.value)}
        />
      </div>

      {affected.length > 0 && (
        <div className="affected">
          <p className="affected-title">
            <Warning size={14} /> {affected.length} booked {affected.length === 1 ? 'call falls' : 'calls fall'} on these
            days
          </p>
          {affected.map((a) => (
            <p className="affected-row" key={a.name + a.date}>
              <b>{a.name}</b>
              <span>
                {fmtDay(a.date)} · {fmtTime(a.start)} · {a.kind}
              </span>
            </p>
          ))}
          <p className="affected-text">
            These calls stay booked. If you can’t make one, cancel it from Upcoming — they’ll get your booking link to
            pick another time.
          </p>
        </div>
      )}

      <div className="modal-footer">
        <button type="button" className="btn btn--lg btn--outline" onClick={onClose}>
          Cancel
        </button>
        <button
          type="button"
          className="btn btn--lg btn--dark"
          disabled={!from || !!clash}
          onClick={() => from && end && onAdd({ id: `o${Date.now()}`, from, to: end, note: note.trim() })}
        >
          Add unavailable days
        </button>
      </div>
    </Modal>
  )
}

/* ---------------- unsaved changes (C41 / C42) ---------------- */
function UnsavedModal({
  kind,
  onDiscard,
  onSave,
  onStay,
}: {
  kind: 'leave' | 'tab'
  onDiscard: () => void
  onSave: () => void
  onStay: () => void
}) {
  return (
    <Modal onClose={onStay} labelledBy="unsaved-title" className="modal--small">
      <h2 id="unsaved-title" className="modal-title modal-title--18">
        Save changes to availability?
      </h2>
      <p className="modal-text">
        {kind === 'leave'
          ? 'You changed your weekly hours. If you leave now, these changes won’t be saved.'
          : 'You changed your weekly hours. Save them before you switch to Pricing, or they’ll be lost.'}
      </p>
      <div className="modal-footer modal-footer--split">
        <button type="button" className="btn btn--lg btn--outline" onClick={onDiscard}>
          Discard
        </button>
        <button type="button" className="btn btn--lg btn--dark" onClick={onSave} autoFocus>
          {kind === 'leave' ? 'Save and leave' : 'Save availability'}
        </button>
      </div>
      <button type="button" className="link-center" onClick={onStay}>
        {kind === 'leave' ? 'Keep editing' : 'Stay on Availability'}
      </button>
    </Modal>
  )
}

/* ---------------- page ---------------- */
type Editing = { day: number; index: number; start: number; end: number; field: 'start' | 'end' }

export default function Availability() {
  const navigate = useNavigate()
  const { state, set } = useStore()
  const { saved, setSaved, draft, setDraft, showToast, guard } = useBookings()
  const cur = draft ?? saved
  const dirty = draft !== null

  const [tab, setTab] = useState<'availability' | 'pricing'>('availability')
  const [saving, setSaving] = useState(false)
  const [editing, setEditing] = useState<Editing | null>(null)
  const [copyFrom, setCopyFrom] = useState<number | null>(null)
  const [addDays, setAddDays] = useState(false)
  const [pending, setPending] = useState<{ kind: 'leave' | 'tab'; go: () => void } | null>(null)

  const update = (fn: (a: Avail) => void) => {
    const next = clone(cur)
    fn(next)
    setDraft(JSON.stringify(next) === JSON.stringify(saved) ? null : next)
  }

  // guard navigation (sidebar, back link) while there are unsaved changes
  useEffect(() => {
    guard.current = (go) => {
      if (!dirty) return false
      setPending({ kind: 'leave', go })
      return true
    }
    return () => {
      guard.current = null
    }
  }, [dirty, guard])

  // browser-level guard (refresh / close tab)
  useEffect(() => {
    if (!dirty) return
    const h = (e: BeforeUnloadEvent) => e.preventDefault()
    window.addEventListener('beforeunload', h)
    return () => window.removeEventListener('beforeunload', h)
  }, [dirty])

  const save = (after?: () => void) => {
    if (!draft || saving) return
    setSaving(true)
    setEditing(null)
    window.setTimeout(() => {
      setSaved(draft)
      setDraft(null)
      setSaving(false)
      if (!state.bookingsSetUp) set({ bookingsSetUp: true })
      showToast('Availability saved · Your booked calls stay as they are')
      after?.()
    }, 900)
  }

  const goBack = () => {
    const run = () => navigate('/app/bookings')
    if (dirty) setPending({ kind: 'leave', go: run })
    else run()
  }

  const switchTab = (t: 'availability' | 'pricing') => {
    if (t === tab) return
    if (t === 'pricing' && dirty) setPending({ kind: 'tab', go: () => setTab('pricing') })
    else setTab(t)
  }

  /* ---- weekly hours editing ---- */
  const startAdd = (day: number) => {
    const blocks = cur.days[day].blocks
    const lastEnd = blocks.length ? blocks[blocks.length - 1].end : 9 * 60
    const start = Math.min(blocks.length ? lastEnd + 60 : 9 * 60, 21 * 60)
    setCopyFrom(null)
    setEditing({ day, index: -1, start, end: Math.min(start + 120, 23 * 60), field: 'start' })
  }

  const startEdit = (day: number, index: number) => {
    const b = cur.days[day].blocks[index]
    setCopyFrom(null)
    setEditing({ day, index, start: b.start, end: b.end, field: 'start' })
  }

  const otherBlocks = (e: Editing) => cur.days[e.day].blocks.filter((_, i) => i !== e.index)
  const overlaps = (e: Editing) => otherBlocks(e).some((b) => e.start < b.end && e.end > b.start)

  const commitEdit = () => {
    if (!editing) return
    if (editing.end <= editing.start || overlaps(editing)) return
    const e = editing
    update((a) => {
      const d = a.days[e.day]
      const blocks = e.index === -1 ? [...d.blocks, { start: e.start, end: e.end }] : d.blocks.map((b, i) => (i === e.index ? { start: e.start, end: e.end } : b))
      d.blocks = blocks.sort((x, y) => x.start - y.start)
      d.on = true
    })
    setEditing(null)
  }

  const removeBlock = (day: number, index: number) => {
    update((a) => {
      const d = a.days[day]
      d.blocks.splice(index, 1)
      if (d.blocks.length === 0) d.on = false
    })
    setEditing(null)
  }

  const toggleDay = (day: number) => {
    update((a) => {
      const d = a.days[day]
      d.on = !d.on
      if (d.on && d.blocks.length === 0) d.blocks = [{ start: 10 * 60, end: 18 * 60 }]
    })
    if (editing?.day === day) setEditing(null)
  }

  const copyTo = (targets: number[]) => {
    if (copyFrom === null) return
    const src = cur.days[copyFrom].blocks
    update((a) => {
      targets.forEach((t) => {
        a.days[t].blocks = clone(src)
        a.days[t].on = true
      })
    })
    showToast(
      `Copied ${cur.days[copyFrom].label}’s hours to ${targets.length === 1 ? cur.days[targets[0]].label : `${targets.length} days`}`,
    )
    setCopyFrom(null)
  }

  const editErr = editing
    ? editing.end <= editing.start
      ? 'End time must be after the start time.'
      : overlaps(editing)
        ? 'This overlaps another block on this day.'
        : ''
    : ''

  const inUse = (t: number, e: Editing, field: 'start' | 'end') =>
    otherBlocks(e).some((b: Block) => (field === 'start' ? t >= b.start && t < b.end : t > b.start && t <= b.end))

  const rulesAreRecommended = JSON.stringify(cur.rules) === JSON.stringify(RECOMMENDED_RULES)
  const link = `creator.link/${state.profile.username || 'aisha'}`

  return (
    <main className="page page--avail">
      <button type="button" className="back-link" onClick={goBack}>
        <ArrowLeft size={14} /> Bookings
      </button>

      <header className="page-head page-head--avail">
        <div>
          <h1 className="page-title">Availability</h1>
          <p className="page-sub">Set when people can book you, and what your calls cost.</p>
        </div>
        <Select
          className="sel--tz"
          label="Timezone"
          value={cur.timezone}
          options={TIMEZONES}
          icon={<Globe size={14} color="#353241" />}
          onChange={(v) => update((a) => void (a.timezone = v))}
        />
        <button
          type="button"
          className={`btn btn--lg btn--save ${saving ? 'is-saving' : dirty ? 'is-dirty' : ''}`}
          disabled={!dirty || saving}
          onClick={() => save()}
        >
          {saving ? 'Saving…' : 'Save availability'}
        </button>
      </header>

      <div className="tabs" role="tablist" aria-label="Availability and pricing">
        <button type="button" role="tab" aria-selected={tab === 'availability'} className={tab === 'availability' ? 'is-on' : ''} onClick={() => switchTab('availability')}>
          <Calendar size={15} /> Availability
        </button>
        <button type="button" role="tab" aria-selected={tab === 'pricing'} className={tab === 'pricing' ? 'is-on' : ''} onClick={() => switchTab('pricing')}>
          <CurrencyCircleDollar size={15} /> Pricing
        </button>
      </div>

      {tab === 'pricing' ? (
        <section className="card card--pricing">
          <h2 className="card-title card-title--16">Call prices</h2>
          <p className="card-sub">What fans pay to book a call with you. Brands negotiate separately.</p>
          {(
            [
              ['video', 'Video call · 30 min', VideoCamera],
              ['voice', 'Voice call · 15 min', Phone],
            ] as const
          ).map(([k, label, Icon]) => (
            <label className="price-row" key={k}>
              <span className="detail-ic">
                <Icon size={15} color="#353241" />
              </span>
              <span className="price-label">{label}</span>
              <span className="price-input">
                ₹
                <input
                  inputMode="numeric"
                  value={cur.prices[k]}
                  aria-label={`${label} price`}
                  onChange={(e) => {
                    const n = Number(e.target.value.replace(/\D/g, '').slice(0, 6))
                    update((a) => void (a.prices[k] = n))
                  }}
                />
              </span>
            </label>
          ))}
          <p className="card-sub">Fans see {rupees(cur.prices.video)} for video and {rupees(cur.prices.voice)} for voice calls.</p>
        </section>
      ) : (
        <div className="avail-body">
          <div className="avail-left">
            <section className="card card--hours">
              <div>
                <h2 className="card-title card-title--16">Weekly hours</h2>
                <p className="card-sub card-sub--13">
                  Set when you’re free. Fans and brands book from these hours — you approve every request. Brand calls
                  follow your AI agent’s hours while it’s on.
                </p>
              </div>
              <div className="days">
                {cur.days.map((d, di) => (
                  <div className={`day ${d.on ? '' : 'is-off'}`} key={d.key}>
                    <label className="day-check">
                      <input type="checkbox" checked={d.on} onChange={() => toggleDay(di)} aria-label={`${d.label} available`} />
                      <span className={`cbox cbox--20 ${d.on ? 'is-on' : ''}`} aria-hidden="true">
                        {d.on && <Check size={13} weight="bold" />}
                      </span>
                    </label>
                    <span className="day-name">{d.label}</span>
                    <div className="blocks">
                      {!d.on && <span className="day-unavail">Unavailable</span>}
                      {d.on &&
                        d.blocks.map((b, bi) =>
                          editing && editing.day === di && editing.index === bi ? null : (
                            <span className="tblock" key={bi}>
                              <button type="button" className="tblock-main" onClick={() => startEdit(di, bi)} aria-label={`Edit ${fmtRange(b.start, b.end)}`}>
                                {fmtRange(b.start, b.end)}
                              </button>
                              <button type="button" className="tblock-x" onClick={() => removeBlock(di, bi)} aria-label={`Remove ${fmtRange(b.start, b.end)}`}>
                                <X size={10} />
                              </button>
                            </span>
                          ),
                        )}
                      {editing && editing.day === di && (
                        <div className="tedit">
                          <TimeSelect
                            label="Start time"
                            value={editing.start}
                            active
                            disabled={(t) => inUse(t, editing, 'start')}
                            onChange={(v) => setEditing({ ...editing, start: v, end: editing.end <= v ? Math.min(v + 60, 23 * 60) : editing.end })}
                          />
                          <span className="tedit-dash">–</span>
                          <TimeSelect
                            label="End time"
                            value={editing.end}
                            disabled={(t) => t <= editing.start || inUse(t, editing, 'end')}
                            onChange={(v) => setEditing({ ...editing, end: v })}
                          />
                          <button type="button" className="tedit-ok" onClick={commitEdit} disabled={!!editErr} aria-label="Save hours">
                            <Check size={14} weight="bold" />
                          </button>
                          <button type="button" className="tedit-no" onClick={() => setEditing(null)} aria-label="Cancel">
                            <X size={11} />
                          </button>
                          {editErr && <p className="tedit-err">{editErr}</p>}
                        </div>
                      )}
                      {d.on && !(editing && editing.day === di) && (
                        <button type="button" className="tadd" onClick={() => startAdd(di)} aria-label={`Add hours to ${d.label}`}>
                          <Plus size={14} />
                        </button>
                      )}
                    </div>
                    <div className="copy-wrap">
                      <button
                        type="button"
                        className="copy-btn"
                        disabled={!d.on || d.blocks.length === 0}
                        onClick={() => {
                          setEditing(null)
                          setCopyFrom(copyFrom === di ? null : di)
                        }}
                      >
                        Copy
                      </button>
                      {copyFrom === di && (
                        <CopyPopover from={di} days={cur.days} onCancel={() => setCopyFrom(null)} onCopy={copyTo} />
                      )}
                    </div>
                  </div>
                ))}
              </div>
              <p className="approval-note">
                <Shield size={14} color="#353241" />
                <span>
                  Changes to your hours only apply to new bookings — calls already booked won’t change. Every request
                  needs your approval, and unanswered requests expire after 48h or 2h before the call.
                </span>
              </p>
            </section>
          </div>

          <div className="avail-right">
            <section className="card card--side">
              <h2 className="card-title">Unavailable days</h2>
              <p className="card-sub">No one can book you on these days. If your AI agent is on, it still takes brand calls.</p>
              {cur.overrides.map((o) => {
                const a = toDate(o.from)
                const b = toDate(o.to)
                const sameMonth = a.getMonth() === b.getMonth()
                return (
                  <div className="override" key={o.id}>
                    <div className="override-date">
                      <span>{MONTH[a.getMonth()].toUpperCase()}</span>
                      <b>{o.from === o.to ? a.getDate() : sameMonth ? `${a.getDate()}–${b.getDate()}` : `${a.getDate()}–${MONTH[b.getMonth()]} ${b.getDate()}`}</b>
                    </div>
                    <div className="override-text">
                      <b>{o.note || (o.from === o.to ? WEEKDAY[a.getDay()] + ' off' : 'Time off')}</b>
                      <span>Unavailable all day</span>
                    </div>
                    <button
                      type="button"
                      className="override-x"
                      aria-label={`Remove ${o.note || 'unavailable days'}`}
                      onClick={() => update((x) => void (x.overrides = x.overrides.filter((y) => y.id !== o.id)))}
                    >
                      <X size={12} />
                    </button>
                  </div>
                )
              })}
              <button type="button" className="btn btn--outline btn--block" onClick={() => setAddDays(true)}>
                Add unavailable days
              </button>
            </section>

            <section className="card card--side card--rules">
              <h2 className="card-title">Booking rules</h2>
              <p className="card-sub">Recommended settings — most creators keep these.</p>
              {(
                [
                  ['breakMin', 'Break between calls'],
                  ['notice', 'Notice before a booking'],
                  ['horizon', 'Book up to'],
                ] as const
              ).map(([k, label]) => (
                <div className="rule" key={k}>
                  <span>{label}</span>
                  <Select label={label} value={cur.rules[k]} options={RULE_OPTIONS[k]} onChange={(v) => update((a) => void (a.rules[k] = v))} />
                </div>
              ))}
              <button
                type="button"
                className="link-btn link-btn--12"
                disabled={rulesAreRecommended}
                onClick={() => update((a) => void (a.rules = { ...RECOMMENDED_RULES }))}
              >
                Reset to recommended
              </button>
            </section>

            <section className="card card--side card--barter">
              <h2 className="card-title">Barter collaborations</h2>
              <p className="card-sub">
                Whether brands can offer you a product-exchange deal instead of a paid one — based on your Instagram
                follower count.
              </p>
              <p className="barter-status">
                <i /> Available to you — under 10,000 Instagram followers
              </p>
              <p className="card-sub">AI never takes a barter call, even if your AI agent is on. You’ll handle those yourself.</p>
            </section>
          </div>
        </div>
      )}

      <div className="link-pill">
        <Globe size={16} color="#353241" />
        <div className="link-pill__text">
          <span>Your booking page</span>
          <b>{link}</b>
        </div>
        <button
          type="button"
          className="btn btn--outline btn--pill"
          onClick={() => {
            navigator.clipboard?.writeText('https://' + link).catch(() => {})
            showToast('Link copied')
          }}
        >
          Copy
        </button>
        <button type="button" className="btn btn--dark btn--pill" onClick={() => showToast('Your booking page opens here once it’s published')}>
          <ArrowUpRight size={14} /> Open
        </button>
      </div>

      {addDays && (
        <AddDaysModal
          overrides={cur.overrides}
          onClose={() => setAddDays(false)}
          onAdd={(o) => {
            update((a) => {
              a.overrides = [...a.overrides, o].sort((x, y) => x.from.localeCompare(y.from))
            })
            setAddDays(false)
          }}
        />
      )}

      {pending && (
        <UnsavedModal
          kind={pending.kind}
          onStay={() => setPending(null)}
          onDiscard={() => {
            const go = pending.go
            setDraft(null)
            setEditing(null)
            setPending(null)
            guard.current = null
            go()
          }}
          onSave={() => {
            const go = pending.go
            setPending(null)
            save(() => {
              guard.current = null
              go()
            })
          }}
        />
      )}
    </main>
  )
}
