import { useNavigate } from 'react-router-dom'
import { ArrowUpRight, Calendar, Handshake } from '@phosphor-icons/react'

/** C0 (alt) — Bookings: First-time intro (Hero + Get started) */
export default function Intro() {
  const navigate = useNavigate()
  const start = () => navigate('/app/bookings/availability')

  return (
    <main className="page page--intro">
      <header className="page-head">
        <div>
          <h1 className="page-title page-title--lg">Bookings</h1>
          <p className="page-sub">Get booked for 1:1 calls by fans and brands.</p>
        </div>
      </header>

      <section className="intro-hero">
        <div className="intro-copy">
          <p className="intro-eyebrow">BOOKINGS · 1:1 CALLS</p>
          <h2 className="intro-title">
            Get paid for your time,
            <br />
            and let brands come to you
          </h2>
          <p className="intro-text">
            Fans book paid video or voice calls with you. Brands book calls to talk collabs. You set the hours and
            prices — and approve every request.
          </p>
          <button type="button" className="intro-cta" onClick={start}>
            Set up bookings <ArrowUpRight size={16} />
          </button>
          <p className="intro-foot">Takes about 3 minutes. Nothing goes live until you share your link.</p>
        </div>

        <div className="intro-visual" aria-hidden="true">
          <span className="ring ring--1" />
          <span className="ring ring--2" />
          <span className="ring ring--3" />
          <div className="intro-request">
            <div className="intro-request__top">
              <span className="avatar-letter avatar-letter--25">P</span>
              <div className="intro-request__who">
                <b>Priya Sharma</b>
                <span>Video · 30 min · Thu 4:00 PM</span>
              </div>
              <b className="intro-request__price">₹1,500</b>
            </div>
            <div className="intro-request__btns">
              <span className="btn btn--outline">Decline</span>
              <span className="btn btn--dark">Accept</span>
            </div>
          </div>
          <div className="intro-tag">
            <Handshake size={12} /> Nike wants a collab call
          </div>
        </div>
      </section>

      <section className="steps-card">
        <div className="steps-head">
          <span className="steps-eyebrow">GET STARTED · 2 STEPS + 2 s OPTIONAL</span>
          <span className="steps-progress" aria-hidden="true">
            <i />
            <i />
          </span>
          <span className="steps-count">0 of 2 done</span>
        </div>
        <div className="steps">
          <div className="step">
            <span className="step-num">1</span>
            <h3 className="step-title">Set your hours &amp; prices</h3>
            <p className="step-text">Pick when people can book you and what each call costs — all on one page.</p>
            <button type="button" className="btn btn--dark step-btn" onClick={start}>
              <Calendar size={14} /> Set hours &amp; prices
            </button>
          </div>
          <div className="step">
            <span className="step-num">2</span>
            <h3 className="step-title">
              Let AI take brand calls <span className="chip chip--grey">Optional</span>
            </h3>
            <p className="step-text">
              Your AI agent talks in your voice, finds out budget and timeline, and sends you a summary.
            </p>
          </div>
        </div>
      </section>
    </main>
  )
}
