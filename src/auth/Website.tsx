import type { CSSProperties } from 'react'
import { Navigate, useNavigate } from 'react-router-dom'
import {
  CaretDown,
  CreditCard,
  Image as ImageIcon,
  InstagramLogo,
  Lightning,
  LinkSimple,
  Lock,
  PaperPlaneTilt,
  Play,
  PushPin,
  SealCheck,
  Sparkle,
  VideoCamera,
  XLogo,
  YoutubeLogo,
} from '@phosphor-icons/react'
import { useStore } from '../store'
import heroYoga from '../assets/hero-yoga.jpg'
import mayaAvatar from '../assets/maya-avatar.jpg'
import brandMark from '../assets/brand-mark.png'
import './website.css'

export const SITE_COLORS = [
  { id: 'purple', label: 'Purple', value: '#592eff' },
  { id: 'charcoal', label: 'Charcoal', value: '#000100' },
  { id: 'orange', label: 'Orange', value: '#ff4d00' },
  { id: 'red', label: 'Red', value: '#e9281f' },
]

const SITE_FONTS = [
  { id: 'Geist', family: "'Geist', sans-serif" },
  { id: 'Figtree', family: "'Figtree', sans-serif" },
  { id: 'DM Sans', family: "'DM Sans', sans-serif" },
  { id: 'Urbanist', family: "'Urbanist', sans-serif" },
]

const HIGHLIGHTS = ['Yoga', 'Recipes', 'Studio', 'Q&A', 'Travel', 'Tips']

function Grid({ variant }: { variant: 7 | 3 }) {
  return variant === 7 ? (
    <div className="ms-grid ms-grid--7">
      <span className="big">
        <ImageIcon size={13} />
      </span>
      <span>
        <ImageIcon size={11} />
      </span>
      <span>
        <ImageIcon size={11} />
      </span>
      <span>
        <ImageIcon size={11} />
      </span>
      <span className="more">+3</span>
    </div>
  ) : (
    <div className="ms-grid ms-grid--3">
      <span className="big">
        <ImageIcon size={13} />
      </span>
      <span>
        <ImageIcon size={13} />
      </span>
      <span>
        <ImageIcon size={13} />
      </span>
    </div>
  )
}

/** The creator's website, rendered at the preview's 0.55 scale. */
function MiniSite({ name, avatar }: { name: string; avatar: string }) {
  return (
    <div className="ms">
      <header className="ms-header">
        <nav>
          <span className="active">Home</span>
          <span>Exclusive</span>
        </nav>
        <div className="ms-header__right">
          <span className="ms-login">Log In</span>
          <span className="ms-btn">Join</span>
          <span className="ms-share">
            <PaperPlaneTilt size={9} />
          </span>
        </div>
      </header>

      <div className="ms-body">
        <aside className="ms-col1">
          <div className="ms-profile">
            <img className="ms-hero" src={heroYoga} alt="" />
            <div className="ms-profile__info">
              <span className="ms-avatar">
                <img src={avatar} alt="" />
              </span>
              <p className="ms-name">
                {name} <SealCheck size={10} />
              </p>
              <p className="ms-bio">
                Yoga teacher &amp; wellness coach · slow living advocate. Sharing what’s helping me build a life that
                feels good, one mindful step at a time <b>see more</b>
              </p>
              <div className="ms-cta">
                <span className="ms-btn ms-btn--wide">Send Enquiry</span>
                <span className="ms-connect">
                  Connect <CaretDown size={8} />
                </span>
              </div>
            </div>
          </div>
          <div className="ms-highlights">
            <p>Highlights</p>
            <div className="ms-highlights__row">
              {HIGHLIGHTS.map((h) => (
                <div key={h}>
                  <img src={brandMark} alt="" />
                  <span>{h}</span>
                </div>
              ))}
            </div>
          </div>
        </aside>

        <main className="ms-col2">
          <div className="ms-filters">
            <span className="on">All</span>
            <span>Members Only</span>
            <span>Public</span>
          </div>
          <p className="ms-section">Recent</p>
          <article className="ms-post">
            <p className="ms-meta">
              <span className="ms-pinned">
                <PushPin size={7} /> Pinned
              </span>
              1h ago
            </p>
            <Grid variant={7} />
            <p className="ms-caption">Sunday market haul + what’s in my studio bag this week</p>
          </article>
          <article className="ms-post">
            <p className="ms-meta">2h ago</p>
            <p className="ms-caption">
              Three things I wish someone told me before my first year of teaching yoga: your body will not look like
              your students’ bodies, rest is a practice not a reward, and the…
            </p>
            <b className="ms-more">see more</b>
          </article>
          <article className="ms-post">
            <p className="ms-meta">5h ago</p>
            <Grid variant={3} />
            <p className="ms-caption">Studio shoot</p>
          </article>
          <article className="ms-post">
            <p className="ms-meta">18h ago</p>
            <div className="ms-reel">
              <span className="ms-play">
                <Play size={10} weight="fill" />
              </span>
              <span className="ms-dur">0:48</span>
            </div>
            <p className="ms-caption">Quick tip: reset your breath before a hard set</p>
          </article>
          <article className="ms-post">
            <p className="ms-meta ms-meta--split">
              20h ago <span className="ms-tag ms-tag--new">New Post</span>
            </p>
            <p className="ms-caption">“Zone 2 cardio this week — who’s in?”</p>
          </article>
          <article className="ms-post">
            <p className="ms-meta ms-meta--split">
              2 days ago
              <span className="ms-tag ms-tag--ppv">
                <Lock size={6} weight="bold" /> PPV
              </span>
            </p>
            <div className="ms-video">
              <VideoCamera size={16} />
            </div>
            <p className="ms-caption">Morning flow — full 20 minute class</p>
          </article>
        </main>

        <aside className="ms-col3">
          <div className="ms-event">
            <span className="ms-event__chip">
              <i /> UPCOMING EVENT
            </span>
            <p className="ms-event__title">
              Live Q&amp;A: Building a<br />
              Slow Morning Routine
            </p>
            <p className="ms-event__date">Sun, Aug 24 · 7:00 PM</p>
            <span className="ms-event__btn">Set Reminder</span>
          </div>
          <div className="ms-dots">
            <i className="on" />
            <i />
            <i />
          </div>
          <div className="ms-subs__head">
            <span>Subscriptions</span>
            <b>View all ›</b>
          </div>
          <div className="ms-plan">
            <p className="ms-plan__name">Community</p>
            <p className="ms-plan__price">
              ₹199 <small>/mo</small>
            </p>
            <p className="ms-plan__desc">Community posts &amp; Lives</p>
            <span className="ms-btn ms-btn--block">Subscribe</span>
          </div>
          <div className="ms-plan">
            <p className="ms-plan__name">Inner Circle</p>
            <p className="ms-plan__price">
              ₹599 <small>/mo</small>
            </p>
            <p className="ms-plan__desc">Everything + 1:1 access</p>
            <span className="ms-btn ms-btn--block">Subscribe</span>
          </div>
        </aside>
      </div>

      <footer className="ms-footer">
        <div className="ms-footer__row">
          <span>
            <Lightning size={9} weight="fill" /> Powered by Creator-O
          </span>
          <span className="ms-footer__social">
            <InstagramLogo size={11} />
            <YoutubeLogo size={11} />
            <XLogo size={11} />
            <b>2.4K Subscribers</b>
          </span>
        </div>
        <div className="ms-footer__row">
          <span className="ms-copy">© 2026 {name} · creators.app/mayachen</span>
          <span className="ms-own">Create your own website</span>
        </div>
      </footer>
      <span className="ms-sticky">
        <Sparkle size={8} weight="fill" /> Create your own website
      </span>
    </div>
  )
}

/** 3g — Your Website (Preview + Customize) */
export default function Website() {
  const { state, set } = useStore()
  const navigate = useNavigate()

  if (!state.signedIn) return <Navigate to="/signin" replace />

  const color = SITE_COLORS.find((c) => c.id === state.siteColor) ?? SITE_COLORS[0]
  const font = SITE_FONTS.find((f) => f.id === state.siteFont) ?? SITE_FONTS[0]
  const username = state.profile.username || 'aanya'
  const name = [state.profile.firstName, state.profile.lastName].filter(Boolean).join(' ') || 'Maya Chen'
  const avatar = state.profile.photo || mayaAvatar

  return (
    <div className="ws">
      <h1 className="ws-title">Here's your website</h1>
      <p className="ws-sub">Preview and customize the look — you can always change this later.</p>

      <div className="ws-grid">
        <section className="ws-browser" aria-label="Website preview">
          <div className="ws-chrome">
            <i />
            <i />
            <i />
            <span className="ws-url">creators.app/{username}</span>
          </div>
          <div
            className="ws-site"
            style={{ ['--accent' as string]: color.value, ['--site-font' as string]: font.family } as CSSProperties}
          >
            <MiniSite name={name} avatar={avatar} />
          </div>
        </section>

        <div className="ws-side">
          <section className="ws-panel">
            <h2>Make it yours</h2>
            <p className="ws-panel__sub">Pick a look for your site. You can change this anytime.</p>
            <p className="ws-label">Color</p>
            <div className="ws-swatches" role="radiogroup" aria-label="Color">
              {SITE_COLORS.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  role="radio"
                  aria-checked={c.id === color.id}
                  className={`ws-swatch ${c.id === color.id ? 'is-on' : ''}`}
                  onClick={() => set({ siteColor: c.id })}
                >
                  <span className="ws-swatch__ring">
                    <span style={{ background: c.value }} />
                  </span>
                  {c.label}
                </button>
              ))}
            </div>
            <p className="ws-label">Font</p>
            <div className="ws-fonts" role="radiogroup" aria-label="Font">
              {SITE_FONTS.map((f) => (
                <button
                  key={f.id}
                  type="button"
                  role="radio"
                  aria-checked={f.id === font.id}
                  className={`ws-font ${f.id === font.id ? 'is-on' : ''}`}
                  onClick={() => set({ siteFont: f.id })}
                >
                  <span className="ws-font__aa" style={{ fontFamily: f.family }}>
                    Aa
                  </span>
                  {f.id}
                </button>
              ))}
            </div>
          </section>

          <section className="ws-perks">
            <p>
              <ImageIcon size={19} /> Post exclusive content for your subscribers
            </p>
            <p>
              <CreditCard size={19} /> Sell memberships &amp; one-off unlocks
            </p>
            <p>
              <LinkSimple size={19} /> Replace every other bio link with this one
            </p>
          </section>
        </div>
      </div>

      <div className="ws-actions">
        <button type="button" className="ws-primary" onClick={() => navigate('/app/bookings')}>
          Complete Building the Website
        </button>
        <button type="button" className="ws-secondary" onClick={() => navigate('/app/bookings')}>
          Skip to Dashboard
        </button>
      </div>
    </div>
  )
}
