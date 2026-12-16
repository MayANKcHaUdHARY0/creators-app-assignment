import { useStore } from '../store'

/** C51 placeholder dashboard ("Main (placeholder dashboard)") */
export default function Home() {
  const { state } = useStore()
  const hour = new Date().getHours()
  const greeting = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening'
  return (
    <main className="page">
      <h1 className="page-title page-title--home">
        {greeting}, {state.profile.firstName || 'Aanya'}
      </h1>
      <p className="page-sub home-sub">Here’s what’s happening with your page today.</p>
      <div className="home-stats">
        {[0, 1, 2, 3].map((i) => (
          <div className="skel-card" key={i}>
            <i className="skel skel--90" />
            <i className="skel skel--60 skel--tall" />
          </div>
        ))}
      </div>
      <div className="home-panels">
        {[0, 1].map((i) => (
          <div className="skel-card skel-card--big" key={i}>
            <i className="skel skel--320 skel--dark" />
            <i className="skel skel--220" />
            <i className="skel skel--320" />
            <i className="skel skel--220" />
            <i className="skel skel--320" />
            <i className="skel skel--220" />
          </div>
        ))}
      </div>
    </main>
  )
}
