import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Broadcast,
  Calendar,
  CaretRight,
  Check,
  Clock,
  Phone,
  Sparkle,
  TrendUp,
  VideoCamera,
  Wallet,
  X,
} from '@phosphor-icons/react'
import { useStore } from '../store'
import { useBookings } from './context'
import { DEMO_TODAY, WEEKDAY, fmtDay, fmtRange, fmtTime, rupees, toDate, type Request, type Upcoming } from './data'
import { Modal } from './ui'

const KindIcon = ({ kind, size = 12 }: { kind: 'video' | 'voice'; size?: number }) =>
  kind === 'video' ? <VideoCamera size={size} color="#353241" /> : <Phone size={size} color="#353241" />

const firstName = (n: string) => n.split(' ')[0]

function Avatar({ src, bg }: { src: string; bg: string }) {
  return (
    <span className="avatar-24" style={{ background: bg }}>
      <img src={src} alt="" />
    </span>
  )
}

const STATS = ['Total live streams', 'Total video calls', 'Total audio calls', 'Total bookings']

/* ---------------- request card ---------------- */
function RequestCard({
  r,
  onAccept,
  onDecline,
  onDetails,
}: {
  r: Request
  onAccept: () => void
  onDecline: () => void
  onDetails: () => void
}) {
  return (
    <article className="req-card">
      <div className="req-top">
        <Avatar src={r.avatar} bg={r.avatarBg} />
        <div className="req-who">
          <div className="req-name-row">
            <h3>{r.name}</h3>
            <span className="chip chip--plain">
              <KindIcon kind={r.kind} /> {r.kind === 'video' ? 'Video' : 'Voice'} · {r.minutes} min
            </span>
          </div>
          <p className="req-handle">
            {r.handle} · {r.history}
          </p>
        </div>
        <div className="req-price">
          <b>{rupees(r.price)}</b>
          <span className="chip chip--amber">
            <Clock size={11} color="#b06810" /> Respond in {r.respondIn}
          </span>
        </div>
      </div>
      <div className="req-meta">
        <p className="req-when">
          <Calendar size={14} color="#353241" /> {fmtDay(r.date)} · {fmtRange(r.start, r.start + r.minutes)}
        </p>
        {r.conflict && (
          <p className="req-conflict">
            <Clock size={11} color="#353241" /> {r.conflict} · the first one you accept gets the slot
          </p>
        )}
      </div>
      <div className="req-actions">
        <button type="button" className="link-btn" onClick={onDetails}>
          View details <CaretRight size={12} />
        </button>
        <span className="spacer" />
        <button type="button" className="btn btn--outline" onClick={onDecline}>
          Decline
        </button>
        <button type="button" className="btn btn--dark" onClick={onAccept}>
          Accept
        </button>
      </div>
    </article>
  )
}

/* ---------------- upcoming row ---------------- */
function UpcomingRow({
  u,
  phase,
  isNext,
  onDetails,
  onJoin,
  onCancelAll,
}: {
  u: Upcoming
  phase: 'scheduled' | 'soon' | 'live'
  isNext: boolean
  onDetails: () => void
  onJoin: () => void
  onCancelAll: () => void
}) {
  const [menu, setMenu] = useState(false)
  const ref = useRef<HTMLDivElement>(null)
  const d = toDate(u.date)
  const today = d.toDateString() === DEMO_TODAY.toDateString()

  useEffect(() => {
    if (!menu) return
    const close = (e: MouseEvent) => !ref.current?.contains(e.target as Node) && setMenu(false)
    document.addEventListener('mousedown', close)
    return () => document.removeEventListener('mousedown', close)
  }, [menu])

  return (
    <div className="up-row">
      <div className={`up-date ${today ? 'up-date--today' : ''}`}>
        <span>{today ? 'TODAY' : WEEKDAY[d.getDay()].toUpperCase()}</span>
        <b>{d.getDate()}</b>
      </div>
      <Avatar src={u.avatar} bg={u.avatarBg} />
      <div className="up-info">
        <h3>{u.name}</h3>
        <p>
          <KindIcon kind={u.kind} size={13} />
          {fmtRange(u.start, u.start + u.minutes)} · {u.kind === 'video' ? 'Video' : 'Voice'} ·{' '}
          {u.minutes} min · {rupees(u.price)}
        </p>
      </div>
      {isNext && phase === 'scheduled' && (
        <span className="chip chip--plain chip--lg">
          <Clock size={12} color="#353241" /> Starts in 2h 15m
        </span>
      )}
      {isNext && phase === 'soon' && (
        <>
          <span className="chip chip--green">
            <Clock size={12} /> Starts in 8 min
          </span>
          <button type="button" className="btn btn--dark" onClick={onJoin}>
            <VideoCamera size={14} /> Join
          </button>
        </>
      )}
      {isNext && phase === 'live' && (
        <>
          <span className="chip chip--live">
            <i /> Live
          </span>
          <button type="button" className="btn btn--danger" onClick={onJoin}>
            <VideoCamera size={14} /> Join now
          </button>
        </>
      )}
      {!isNext && (
        <button type="button" className="btn btn--outline" onClick={onDetails}>
          Details
        </button>
      )}
      <div className="more-wrap" ref={ref}>
        <button
          type="button"
          className="more-btn"
          aria-label={`More actions for ${u.name}`}
          aria-expanded={menu}
          onClick={() => setMenu((m) => !m)}
        >
          ⋯
        </button>
        {menu && (
          <div className="more-menu" role="menu">
            <button
              type="button"
              role="menuitem"
              onClick={() => {
                setMenu(false)
                onCancelAll()
              }}
            >
              Cancel all upcoming calls
            </button>
          </div>
        )}
      </div>
    </div>
  )
}

/* ---------------- side panel (C23) ---------------- */
function RequestPanel({
  r,
  onClose,
  onAccept,
  onDecline,
}: {
  r: Request
  onClose: () => void
  onAccept: () => void
  onDecline: () => void
}) {
  useEffect(() => {
    const k = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', k)
    return () => window.removeEventListener('keydown', k)
  }, [onClose])

  return (
    <div className="panel-layer" role="dialog" aria-modal="true" aria-labelledby="panel-title">
      <div className="scrim scrim--light" onClick={onClose} />
      <aside className="panel">
        <div className="panel-head">
          <span className="avatar-letter avatar-letter--52">{r.name[0]}</span>
          <div className="panel-who">
            <h2 id="panel-title">{r.name}</h2>
            <p>
              {r.handle} · Fan since {r.fanSince}
            </p>
            <div className="panel-chips">
              <span className="chip chip--grey">{r.history}</span>
              <span className="chip chip--amber">
                <Clock size={11} color="#b06810" /> Respond in {r.respondIn}
              </span>
            </div>
          </div>
          <button type="button" className="icon-x" onClick={onClose} aria-label="Close">
            <X size={16} />
          </button>
        </div>
        <hr className="panel-divider" />
        <div className="panel-details">
          <div className="detail">
            <span className="detail-ic">
              <KindIcon kind={r.kind} size={15} />
            </span>
            <div>
              <p className="detail-label">Call</p>
              <p className="detail-value">
                {r.kind === 'video' ? 'Video' : 'Voice'} call · {r.minutes} min
              </p>
            </div>
          </div>
          <div className="detail">
            <span className="detail-ic">
              <Calendar size={15} color="#353241" />
            </span>
            <div>
              <p className="detail-label">When</p>
              <p className="detail-value">
                {fmtDay(r.date)} · {fmtRange(r.start, r.start + r.minutes)} IST
              </p>
              {r.conflict && (
                <p className="detail-note">{r.conflict} — the first one you accept gets the slot</p>
              )}
            </div>
          </div>
          <div className="detail">
            <span className="detail-ic">
              <Wallet size={15} color="#353241" />
            </span>
            <div>
              <p className="detail-label">Payment</p>
              <p className="detail-value">{rupees(r.price)} paid</p>
              <p className="detail-note">
                Held safely until you accept. Refunded to {firstName(r.name)} automatically if you decline.
              </p>
            </div>
          </div>
        </div>
        <div className="panel-message">
          <p className="panel-message__label">Message from {firstName(r.name)}</p>
          <p className="panel-message__text">{r.longMessage}</p>
        </div>
        <div className="panel-footer">
          <button type="button" className="btn btn--lg btn--danger-outline" onClick={onDecline}>
            Decline
          </button>
          <button type="button" className="btn btn--lg btn--dark" onClick={onAccept}>
            Accept
          </button>
        </div>
      </aside>
    </div>
  )
}

/* ---------------- decline modal (C36) ---------------- */
const REASONS = ['I’m not available then', 'Not something I offer', 'Fully booked this week', 'Other']

function DeclineModal({ r, onClose, onConfirm }: { r: Request; onClose: () => void; onConfirm: () => void }) {
  const [reason, setReason] = useState(REASONS[0])
  const [msg, setMsg] = useState('')
  const [sendLink, setSendLink] = useState(true)
  const fn = firstName(r.name)

  return (
    <Modal onClose={onClose} labelledBy="decline-title" className="modal--decline">
      <div className="modal-head">
        <div>
          <h2 id="decline-title" className="modal-title">
            Decline {fn}’s request?
          </h2>
          <p className="modal-sub">
            {fmtDay(r.date)} · {fmtTime(r.start)} · {r.kind === 'video' ? 'Video' : 'Voice'} · {r.minutes} min ·{' '}
            {rupees(r.price)}
          </p>
        </div>
        <button type="button" className="icon-x" onClick={onClose} aria-label="Close">
          <X size={15} />
        </button>
      </div>

      <div className="field-block">
        <p className="field-label">Reason</p>
        <div className="reason-chips" role="radiogroup" aria-label="Reason">
          {REASONS.map((x) => (
            <button
              key={x}
              type="button"
              role="radio"
              aria-checked={reason === x}
              className={`reason-chip ${reason === x ? 'is-on' : ''}`}
              onClick={() => setReason(x)}
            >
              {x}
            </button>
          ))}
        </div>
      </div>

      <div className="field-block field-block--6">
        <p className="field-label">
          Message for {fn} <span>(optional)</span>
        </p>
        <p className="field-help">{fn} will see this. A short note on why helps.</p>
        <div className="textarea">
          <textarea
            value={msg}
            maxLength={300}
            rows={2}
            placeholder={`e.g. “So sorry ${fn}, I’m travelling that day — would love to chat another time!”`}
            onChange={(e) => setMsg(e.target.value)}
            autoFocus
          />
          <span className="textarea-count">{msg.length} / 300</span>
        </div>
      </div>

      <label className="check-row">
        <input type="checkbox" checked={sendLink} onChange={(e) => setSendLink(e.target.checked)} />
        <span className="check-box" aria-hidden="true">
          <Check size={12} weight="bold" />
        </span>
        <span>
          <b>Send my booking link so {fn} can pick another time</b>
          <small>They’ll see your open times for the next 30 days.</small>
        </span>
      </label>

      <p className="info-note">
        <Wallet size={14} color="#353241" /> {fn} gets her {rupees(r.price)} back automatically. The slot opens up for
        others.
      </p>

      <div className="modal-footer">
        <button type="button" className="btn btn--lg btn--outline" onClick={onClose}>
          Cancel
        </button>
        <button type="button" className="btn btn--lg btn--danger" onClick={onConfirm}>
          Decline request
        </button>
      </div>
    </Modal>
  )
}

/* ---------------- page ---------------- */
export default function Calls() {
  const { state } = useStore()
  const { requests, setRequests, upcoming, setUpcoming, showToast } = useBookings()
  const navigate = useNavigate()
  const [panel, setPanel] = useState<Request | null>(null)
  const [declining, setDeclining] = useState<Request | null>(null)
  const phase = state.callPhase

  const sortedUpcoming = [...upcoming].sort((a, b) => a.date.localeCompare(b.date) || a.start - b.start)
  const next = sortedUpcoming[0]

  const accept = (r: Request) => {
    setPanel(null)
    setRequests((rs) => rs.filter((x) => x.id !== r.id))
    setUpcoming((us) => [
      ...us,
      { id: r.id, name: r.name, kind: r.kind, minutes: r.minutes, price: r.price, date: r.date, start: r.start, avatar: r.avatar, avatarBg: r.avatarBg },
    ])
    showToast(`Request accepted · ${firstName(r.name)} is added to Upcoming`, {
      label: 'Undo',
      run: () => {
        setUpcoming((us) => us.filter((x) => x.id !== r.id))
        setRequests((rs) => (rs.some((x) => x.id === r.id) ? rs : [...rs, r]))
        showToast('Accept undone')
      },
    })
  }

  const decline = (r: Request) => {
    setDeclining(null)
    setPanel(null)
    setRequests((rs) => rs.filter((x) => x.id !== r.id))
    showToast(`Request declined · ${firstName(r.name)} is refunded ${rupees(r.price)}`, {
      label: 'Undo',
      run: () => {
        setRequests((rs) => (rs.some((x) => x.id === r.id) ? rs : [...rs, r]))
        showToast('Decline undone')
      },
    })
  }

  const cancelAll = () => {
    const prev = upcoming
    setUpcoming(() => [])
    showToast(`${prev.length} upcoming calls cancelled · Everyone is refunded`, {
      label: 'Undo',
      run: () => {
        setUpcoming(() => prev)
        showToast('Calls restored')
      },
    })
  }

  const join = () => showToast(`Opening the lobby for your call with ${next ? firstName(next.name) : 'your fan'}…`)

  return (
    <main className="page page--calls">
      <header className="page-head">
        <div>
          <h1 className="page-title">Bookings</h1>
          <p className="page-sub">Manage 1:1 call requests from fans and brands, and your upcoming calls.</p>
        </div>
        <button type="button" className="btn btn--outline btn--xl" onClick={() => navigate('/app/bookings/availability')}>
          <Calendar size={16} color="#353241" /> Manage availability &amp; Pricing
        </button>
      </header>

      <section className="stats" aria-label="Stats">
        {STATS.map((s) => (
          <div className="stat" key={s}>
            <div className="stat-top">
              <span className="stat-ic">
                <Broadcast size={15} color="#613584" />
              </span>
              <div>
                <p className="stat-label">{s}</p>
                <p className="stat-value">1,000</p>
              </div>
            </div>
            <p className="stat-trend">
              <TrendUp size={17} color="#339933" /> +12 <span>from last week</span>
            </p>
          </div>
        ))}
      </section>
      <hr className="stats-divider" />

      <div className="calls-body">
        <div className="calls-left">
          <div className="past-row">
            <button type="button" className="link-btn link-btn--14" onClick={() => showToast('No past calls yet')}>
              Past calls <CaretRight size={12} />
            </button>
          </div>

          <section className="calls-section">
            <div className="section-head">
              <h2>NEEDS YOUR RESPONSE</h2>
              <span className="count">{requests.length}</span>
              <span className="spacer" />
              <span className="section-note">Unanswered requests expire after 48h, or 2h before the call</span>
            </div>
            {requests.length === 0 ? (
              <div className="empty">You’re all caught up — new requests will show up here.</div>
            ) : (
              requests.map((r) => (
                <RequestCard
                  key={r.id}
                  r={r}
                  onAccept={() => accept(r)}
                  onDecline={() => setDeclining(r)}
                  onDetails={() => setPanel(r)}
                />
              ))
            )}
          </section>

          <section className="calls-section">
            <div className="section-head">
              <h2>UPCOMING</h2>
              <span className="count">{upcoming.length}</span>
            </div>
            {sortedUpcoming.length === 0 ? (
              <div className="empty">No upcoming calls.</div>
            ) : (
              <div className="up-list">
                {sortedUpcoming.map((u) => (
                  <UpcomingRow
                    key={u.id}
                    u={u}
                    phase={phase}
                    isNext={u.id === next?.id && u.id === 'kabir'}
                    onDetails={() => showToast(`${u.name} · ${fmtDay(u.date)} at ${fmtTime(u.start)}`)}
                    onJoin={join}
                    onCancelAll={cancelAll}
                  />
                ))}
              </div>
            )}
          </section>
        </div>

        <aside className="calls-right">
          {next && next.id === 'kabir' && (
            <div className="next-card">
              <div className="next-top">
                <span className="chip chip--dark">{phase === 'live' ? 'Live now' : 'Next call'}</span>
                <span className="spacer" />
                <span className="next-eta">
                  {phase === 'scheduled' ? 'in 2h 15m' : phase === 'soon' ? 'in 8 min' : 'Started 2 min ago'}
                </span>
              </div>
              <div className="next-person">
                <span className="avatar-letter avatar-letter--40 avatar-letter--dark">K</span>
                <div>
                  <p className="next-name">{next.name}</p>
                  <p className="next-meta">Today · {fmtTime(next.start)} · Video · 30 min</p>
                </div>
              </div>
              {phase === 'scheduled' && (
                <button type="button" className="next-btn" disabled>
                  Opens at 3:50 PM
                </button>
              )}
              {phase === 'soon' && (
                <button type="button" className="next-btn next-btn--white" onClick={join}>
                  Join call
                </button>
              )}
              {phase === 'live' && (
                <button type="button" className="next-btn next-btn--red" onClick={join}>
                  Join now
                </button>
              )}
              <p className="next-hint">
                {phase === 'scheduled'
                  ? 'You can join 10 minutes before the call.'
                  : phase === 'soon'
                    ? 'Check your camera and mic in the lobby before Kabir joins.'
                    : 'Kabir is waiting for you.'}
              </p>
            </div>
          )}
          <div className="ai-banner">
            <Sparkle size={16} color="#18171d" />
            <p>Your AI agent spoke with 2 brands — Zomato and Lenskart</p>
            <button type="button" className="link-btn link-btn--strong" onClick={() => showToast('Brands & Work isn’t part of this assignment')}>
              View all <CaretRight size={12} />
            </button>
          </div>
        </aside>
      </div>

      {panel && (
        <RequestPanel
          r={panel}
          onClose={() => setPanel(null)}
          onAccept={() => accept(panel)}
          onDecline={() => setDeclining(panel)}
        />
      )}
      {declining && <DeclineModal r={declining} onClose={() => setDeclining(null)} onConfirm={() => decline(declining)} />}
    </main>
  )
}
