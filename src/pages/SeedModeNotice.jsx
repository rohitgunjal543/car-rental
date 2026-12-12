import { Link } from 'react-router-dom'
import { CarFront, ArrowLeft } from 'lucide-react'

export default function SeedModeNotice({ title = 'This demo area is turned off.' }) {
  return <main className="route-message">
    <Link to="/" className="route-message-back"><ArrowLeft size={15}/> Rental Drive home</Link>
    <span className="route-message-icon"><CarFront size={21}/></span>
    <span>RENTAL DRIVE</span>
    <h1>{title}</h1>
    <p>Enable <code>VITE_ENABLE_SEED_DATA=true</code> to use local sample experiences, or connect this page to a supported backend endpoint.</p>
    <Link className="button button-primary" to="/">Return home</Link>
  </main>
}
