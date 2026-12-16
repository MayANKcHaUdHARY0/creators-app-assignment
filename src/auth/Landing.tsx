import { useState } from 'react'
import { Link } from 'react-router-dom'
import { List, X } from '@phosphor-icons/react'
import './landing.css'

/** "Landing Page — Lo-Fi (Dummy)" frame. Sits behind every auth card. */
const NAV = ['Features', 'How it works', 'Pricing', 'Creators']

export function LandingContent({ inert = false }: { inert?: boolean }) {
  const [menu, setMenu] = useState(false)
  return (
    <div className="lp" aria-hidden={inert || undefined} inert={inert}>
      <header className="lp-nav">
        <Link to="/" className="lp-brand" aria-label="Creators.app home">
          <span className="lp-brand-mark" />
          Creators.app
        </Link>
        <nav className="lp-links" aria-label="Main">
          {NAV.map((n) => (
            <a key={n} href={`#${n.toLowerCase().replace(/\s+/g, '-')}`}>
              {n}
            </a>
          ))}
        </nav>
        <div className="lp-actions">
          <Link to="/signin" className="lp-signin">
            Sign In
          </Link>
          <Link to="/signin" className="lp-join">
            Join as a Creator
          </Link>
          <button
            type="button"
            className="lp-burger"
            aria-label={menu ? 'Close menu' : 'Open menu'}
            aria-expanded={menu}
            onClick={() => setMenu((m) => !m)}
          >
            {menu ? <X size={20} /> : <List size={20} />}
          </button>
        </div>
        {menu && (
          <div className="lp-mobile-menu">
            {NAV.map((n) => (
              <a key={n} href={`#${n.toLowerCase().replace(/\s+/g, '-')}`} onClick={() => setMenu(false)}>
                {n}
              </a>
            ))}
            <Link to="/signin" className="lp-mobile-signin">
              Sign In
            </Link>
          </div>
        )}
      </header>
      <section className="lp-hero">
        <p className="lp-eyebrow">PLACEHOLDER EYEBROW TEXT</p>
        <h1 className="lp-title">Lo-Fi Dummy Headline Goes Here</h1>
        <p className="lp-copy">
          Placeholder supporting copy for the dummy landing page. This text stands in for real messaging until
          content is finalized.
        </p>
        <div className="lp-ctas">
          <Link to="/signin" className="lp-primary">
            Get Started
          </Link>
          <button className="lp-secondary" type="button">
            Learn More
          </button>
        </div>
        <div className="lp-image">IMAGE PLACEHOLDER</div>
      </section>
    </div>
  )
}

export default function Landing() {
  return <LandingContent />
}
