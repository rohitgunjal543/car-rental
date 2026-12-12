import { ArrowLeft, ArrowRight, Compass } from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'

export default function NotFoundPage() {
  const navigate = useNavigate()
  return <main className="not-found-page">
    <div className="not-found-route" aria-hidden="true"><span/><span/><span/><span/></div>
    <div className="not-found-content">
      <span className="not-found-mark"><Compass size={20}/></span>
      <span className="not-found-kicker">WRONG TURN, RIGHT BRAND</span>
      <div className="not-found-code">404</div>
      <h1>This road ends here.</h1>
      <p>The page you’re looking for may have moved or no longer exists. Let’s get you back on route.</p>
      <div className="not-found-actions">
        <Link to="/" className="button button-primary">Back to home <ArrowRight size={15}/></Link>
        <button type="button" className="button button-secondary" onClick={() => window.history.length > 1 ? navigate(-1) : navigate('/') }><ArrowLeft size={15}/> Go back</button>
      </div>
    </div>
    <span className="not-found-footer">RENTAL DRIVE · MAKE THE JOURNEY YOURS</span>
  </main>
}
