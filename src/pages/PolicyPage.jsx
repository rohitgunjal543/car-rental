import { Link, useParams } from 'react-router-dom'
import { ArrowLeft, ShieldCheck } from 'lucide-react'

const content = {
  terms: ['Terms and conditions', 'This portfolio page demonstrates a possible rental journey. No vehicle is reserved and no binding rental agreement is created. Actual eligibility, vehicle use, charges, and rental terms would need to be supplied by the operating business.'],
  privacy: ['Privacy notice', 'This demo stores its sample profile, favourites, bookings, and trip updates in browser local storage. Do not enter sensitive personal information. No real identity verification service is connected.'],
  cancellation: ['Cancellation policy', 'The demo cancellation control changes a local sample booking to Cancelled. It does not notify a rental provider or cancel a real reservation. A real cancellation policy must be supplied by the operator.'],
  refunds: ['Refund policy', 'No payment is accepted in this demonstration, so no refund can be issued. Any actual refund timing, eligibility, and method must be confirmed by the rental operator.'],
  'security-deposit': ['Security deposit information', 'Deposit amounts and statuses shown in the demo are illustrative only. No deposit is collected or refunded. Actual inspection conditions, deductions, and refund timelines must be supplied by the rental operator.'],
}

export default function PolicyPage() {
  const { policyId } = useParams()
  const [title, description] = content[policyId] || ['About Rental Drive', 'Rental Drive is a frontend portfolio demonstration of a vehicle rental experience. Contact details and live rental services are not configured.']
  return <main className="policy-page"><Link to="/" className="catalog-back"><ArrowLeft size={15}/> Rental Drive home</Link><article><span className="landing-eyebrow"><span/> RENTAL DRIVE · DEMO</span><div className="policy-icon"><ShieldCheck size={22}/></div><h1>{title}</h1><p>{description}</p><div className="policy-note">Demonstration information only · no live rental service is connected.</div><Link className="button button-primary" to="/cars">Explore sample vehicles</Link></article></main>
}
