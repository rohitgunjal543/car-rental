import { useEffect, useState } from 'react'
import { ArrowLeft, ArrowRight, CarFront, RefreshCw, ShieldCheck } from 'lucide-react'
import { Link, useParams } from 'react-router-dom'
import { getErrorMessage, getRecord, listRecords } from '../services/api'
import VehicleImage, { getVehicleCategory } from '../components/VehicleImage'

function ApiState({ error, retry }) {
  return <div className="api-catalog-state" role={error?'alert':'status'}>{error?<><b>Vehicle data could not be loaded.</b><span>{error}</span><button className="button button-secondary" onClick={retry}><RefreshCw size={14}/> Try again</button></>:<>Loading vehicles…</>}</div>
}

export function ApiVehicleCatalogPage() {
  const [vehicles,setVehicles]=useState([]),[loading,setLoading]=useState(true),[error,setError]=useState('')
  const load=()=>{setLoading(true);setError('');listRecords('vehicles',{page_size:100,ordering:'vehical_name'}).then(result=>setVehicles(result.records)).catch(e=>setError(getErrorMessage(e))).finally(()=>setLoading(false))}
  useEffect(()=>{load()},[])
  return <main className="catalog-page"><div className="catalog-topline"><Link to="/" className="catalog-back"><ArrowLeft size={15}/> Rental Drive home</Link><span className="api-data-label">LIVE API INVENTORY</span></div><section className="catalog-heading"><div className="landing-eyebrow"><span/> YOUR FLEET</div><h1>Find your next <em>drive.</em></h1><p>Vehicle names, availability, mileage and seating come from the connected rental API.</p></section>
    {loading||error?<ApiState error={error} retry={load}/>:vehicles.length?<section className="catalog-grid api-catalog-grid">{vehicles.map(vehicle=><article className="catalog-car-card" key={vehicle.chassis_number}><Link to={`/cars/${vehicle.chassis_number}`} className="catalog-photo-link"><VehicleImage vehicle={vehicle} className="catalog-car-photo"/><span className={`vehicle-status ${vehicle.availabity_status?'is-available':'is-unavailable'}`}>{vehicle.availabity_status?'Available':'Unavailable'}</span></Link><div className="catalog-car-body"><div className="catalog-car-kicker"><span>{getVehicleCategory(vehicle)}</span></div><h3>{vehicle.vehical_name||`Vehicle ${vehicle.chassis_number}`}</h3><div className="catalog-specs">{vehicle.seating_capacity!=null&&<span>{vehicle.seating_capacity} seats</span>}{vehicle.mileage!=null&&<span>{Number(vehicle.mileage).toLocaleString('en-IN')} km</span>}</div><div className="catalog-card-actions"><Link className="button button-secondary" to={`/cars/${vehicle.chassis_number}`}>Vehicle details <ArrowRight size={14}/></Link></div></div></article>)}</section>:<div className="api-catalog-state"><CarFront size={23}/><b>No vehicles are listed yet.</b><span>The connected API returned an empty fleet.</span></div>}
    <div className="catalog-disclaimer"><ShieldCheck size={16}/><p>Live inventory fields are provided by the API. Rental prices, fuel details and online booking are unavailable until the backend exposes those fields and operations.</p></div></main>
}

export function ApiVehicleDetailsPage() {
  const {vehicleId}=useParams(),[vehicle,setVehicle]=useState(null),[loading,setLoading]=useState(true),[error,setError]=useState('')
  const load=()=>{setLoading(true);setError('');getRecord('vehicles',vehicleId).then(setVehicle).catch(e=>setError(getErrorMessage(e))).finally(()=>setLoading(false))}
  useEffect(()=>{load()},[vehicleId])
  if(loading||error)return <main className="catalog-page"><Link to="/cars" className="catalog-back"><ArrowLeft size={15}/> Back to fleet</Link><ApiState error={error} retry={load}/></main>
  if(!vehicle)return <main className="catalog-page"><h1>Vehicle not found.</h1><Link to="/cars">Return to fleet</Link></main>
  return <main className="vehicle-detail-page api-vehicle-detail"><Link to="/cars" className="catalog-back"><ArrowLeft size={15}/> Back to fleet</Link><div className="api-detail-grid"><VehicleImage vehicle={vehicle} className="api-detail-photo"/><section className="detail-content"><div className="landing-eyebrow"><span/> {getVehicleCategory(vehicle)}</div><h1>{vehicle.vehical_name||`Vehicle ${vehicle.chassis_number}`}</h1><p className="detail-description">{vehicle.vehical_description||'No additional vehicle description is available.'}</p><dl className="api-detail-specs"><div><dt>Vehicle number</dt><dd>{vehicle.vehical_number||'Not listed'}</dd></div><div><dt>Availability</dt><dd>{vehicle.availabity_status?'Available':'Unavailable'}</dd></div><div><dt>Seating capacity</dt><dd>{vehicle.seating_capacity??'Not listed'}</dd></div><div><dt>Mileage</dt><dd>{vehicle.mileage!=null?`${Number(vehicle.mileage).toLocaleString('en-IN')} km`:'Not listed'}</dd></div></dl><p className="api-detail-note">The backend does not currently expose a rental rate or booking operation for this vehicle.</p></section></div></main>
}
