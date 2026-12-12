import { useCallback, useEffect, useRef, useState } from 'react'
import { Link, Navigate, NavLink, Route, Routes, useLocation, useNavigate } from 'react-router-dom'
import { Activity, ArrowRight, ArrowLeft, Bell, CalendarDays, CarFront, Check, ChevronDown, CircleDollarSign, Clock3, Command, CreditCard, Gauge, Menu, Moon, Plus, Search, Settings2, ShieldCheck, Sun, Trash2, Users, X, Eye, EyeOff, Pencil, ArrowUpDown, RefreshCw, Sparkles, ArrowDown, MapPin, LoaderCircle, LogOut, UserRound } from 'lucide-react'
import { Area, AreaChart, Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { adminLogin, createRecord, customerGoogleLogin, deleteRecord, getCurrentCustomer, getDashboard, getErrorMessage, getRecord, listRecords, resources, updateRecord } from './services/api'
import { clearSession, getSession, saveSession } from './services/auth'
import VehicleImage, { getVehicleCategory } from './components/VehicleImage.jsx'
import LandingPage from './pages/LandingPage.jsx'
import { RoleChoicePage, CustomerLoginPage, CustomerRegistrationPage, DriverLoginPage } from './pages/DemoAuthPages.jsx'
import { CustomerDemoApp, DriverDemoApp } from './pages/DemoPortals.jsx'
import { VehicleCatalogPage, VehicleDetailsPage, BookingPage, BookingConfirmationPage } from './pages/VehiclePages.jsx'
import { useDemoData } from './context/DemoDataContext.jsx'
import PolicyPage from './pages/PolicyPage.jsx'
import ScrollWheelIndicator from './components/ScrollWheelIndicator.jsx'
import AppErrorBoundary from './components/AppErrorBoundary.jsx'
import NotFoundPage from './pages/NotFoundPage.jsx'
import SeedModeNotice from './pages/SeedModeNotice.jsx'
import { seedDataEnabled } from './config/appConfig'
import { ApiVehicleCatalogPage, ApiVehicleDetailsPage } from './pages/ApiVehiclePages.jsx'
import { demoBookings, demoDashboard, demoVehicles } from './data/demoDashboard.js'

const modules = [
  { key: 'vehicles', icon: CarFront }, { key: 'customers', icon: Users }, { key: 'bookings', icon: CalendarDays }, { key: 'payments', icon: CreditCard },
  { key: 'drivers', icon: Users }, { key: 'locations', icon: Gauge }, { key: 'employees', icon: Users }, { key: 'coupons', icon: CircleDollarSign }, { key: 'reviews', icon: Activity }, { key: 'fines', icon: CircleDollarSign }, { key: 'insurance', icon: ShieldCheck }, { key: 'maintenance', icon: Settings2 },
]
const money = value => value == null ? '—' : Number(value).toLocaleString('en-IN', { maximumFractionDigits: 2 })
const formatValue = (value, type) => value == null || value === '' ? '—' : type === 'boolean' ? (value ? 'Yes' : 'No') : value
const today = new Intl.DateTimeFormat('en', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' }).format(new Date())
function useTheme() {
  const [dark, setDark] = useState(() => localStorage.getItem('rd-theme') === 'dark')
  useEffect(() => { document.documentElement.dataset.theme = dark ? 'dark' : 'light'; localStorage.setItem('rd-theme', dark ? 'dark' : 'light') }, [dark])
  return [dark, () => setDark(value => !value)]
}

function Navbar({ dark, toggle, notifications = [] }) {
  const [mobile, setMobile] = useState(false), [more, setMore] = useState(false), [profile, setProfile] = useState(false), [noticeOpen, setNoticeOpen] = useState(false), [search, setSearch] = useState('')
  const navigate = useNavigate(), primary = modules.slice(0, 4), extra = modules.slice(4)
  return <header className="topbar"><Link to="/" className="brand"><span className="brand-mark"><CarFront size={19}/></span><span>RENTAL <b>DRIVE</b></span></Link>
    <button className="mobile-toggle icon-btn" aria-label="Toggle navigation" onClick={() => setMobile(!mobile)}>{mobile ? <X/> : <Menu/>}</button>
    <nav className={`nav-links ${mobile ? 'mobile-open' : ''}`} aria-label="Main navigation"><NavLink to="/admin/dashboard" className={({isActive})=>`nav-link ${isActive?'active':''}`} onClick={()=>setMobile(false)}>Dashboard</NavLink>{primary.map(m=><NavLink key={m.key} to={`/admin/${m.key}`} className={({isActive})=>`nav-link ${isActive?'active':''}`} onClick={()=>setMobile(false)}>{resources[m.key].label}</NavLink>)}
      <div className="menu-wrap"><button className={`nav-link nav-more ${more?'active':''}`} onClick={()=>setMore(!more)}>More <ChevronDown size={14}/></button>{more&&<><button className="click-away" aria-label="Close menu" onClick={()=>setMore(false)}/><div className="dropdown more-dropdown">{extra.map(m=><NavLink key={m.key} to={`/admin/${m.key}`} onClick={()=>{setMore(false);setMobile(false)}}><m.icon size={16}/>{resources[m.key].label}</NavLink>)}</div></>}</div>
    </nav>
    <div className="nav-tools"><button className="icon-btn search-launch" aria-label="Search" onClick={()=>document.querySelector('#global-search')?.focus()}><Search size={18}/></button><label className="global-search"><Search size={16}/><input id="global-search" value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search pages..." onKeyDown={e=>{if(e.key==='Escape'){e.currentTarget.blur();setSearch('')}if(e.key==='Enter'){const match=modules.find(m=>resources[m.key].label.toLowerCase().includes(search.trim().toLowerCase()));if(match&&search.trim())navigate(`/${match.key}`);else if(!search.trim())navigate('/');e.currentTarget.blur()}}}/><kbd>↵</kbd></label>
      <div className="menu-wrap"><button className="icon-btn notification" aria-label="Notifications" onClick={()=>setNoticeOpen(!noticeOpen)}><Bell size={18}/>{notifications.length>0&&<i/>}</button>{noticeOpen&&<><button className="click-away" aria-label="Close notifications" onClick={()=>setNoticeOpen(false)}/><div className="dropdown notifications-dropdown"><strong>Notifications</strong>{notifications.length?notifications.map((n,i)=><div className="notification-item" key={`${n.type}-${n.id}-${i}`}><b>{n.label}</b><span>{n.detail}</span></div>):<small>No notifications right now.</small>}</div></>}</div>
      <span className="nav-divider"/><button className="icon-btn" aria-label={`Switch to ${dark?'light':'dark'} theme`} onClick={toggle}>{dark?<Sun size={18}/>:<Moon size={18}/>}</button><div className="menu-wrap"><button className="profile-btn" onClick={()=>setProfile(!profile)}><span className="avatar">RD</span><span className="profile-name">Rental Admin</span><ChevronDown size={14}/></button>{profile&&<><button className="click-away" aria-label="Close profile menu" onClick={()=>setProfile(false)}/><div className="dropdown profile-dropdown"><strong>Rental Admin</strong><small>Workspace administrator</small></div></>}</div></div>
  </header>
}

function StatCard({ icon: Icon, title, value, note, tone }) { return <article className="stat-card"><div className={`stat-icon ${tone}`}><Icon size={19}/></div><div className="stat-label">{title}</div><div className="stat-value">{value}</div><div className="stat-note">{note}</div></article> }
function DataNotice({ children }) { return <div className="data-notice"><span className="notice-icon"><Command size={16}/></span><div><b>Connected to your rental data</b><p>{children}</p></div></div> }

function LegacyLandingPage({ dark, toggle }) {
  const [fleet,setFleet]=useState([]), [loading,setLoading]=useState(true), [error,setError]=useState('')
  const loadFleet=useCallback(()=>{setLoading(true);setError('');listRecords('vehicles',{page_size:6,ordering:'vehical_name'}).then(result=>setFleet(result.records)).catch(e=>setError(getErrorMessage(e))).finally(()=>setLoading(false))},[])
  useEffect(()=>{loadFleet()},[loadFleet])
  const categories=[['sedan','Sedans','Comfort for every day'],['suv','SUVs','Room for the whole crew'],['hatchback','City cars','Made for the city'],['luxury','Luxury','A little more occasion'],['sports','Performance','Take the scenic route']]
  return <main className="landing-page">
    <header className="landing-nav"><Link to="/" className="brand"><span className="brand-mark"><CarFront size={19}/></span><span>RENTAL <b>DRIVE</b></span></Link><nav className="landing-nav-links"><a href="#fleet">Explore fleet</a><a href="#categories">Vehicle classes</a></nav><div className="landing-nav-actions"><button className="icon-btn" aria-label={`Switch to ${dark?'light':'dark'} theme`} onClick={toggle}>{dark?<Sun size={18}/>:<Moon size={18}/>}</button><Link to="/customer/login" className="button button-secondary admin-nav-link">Customer Login</Link><Link to="/admin/login" className="button button-primary admin-nav-link">Admin Login <ArrowRight size={14}/></Link></div></header>
    <div className="landing-wrap"><section className="landing-hero"><div className="landing-hero-copy"><div className="landing-eyebrow"><span/> THE DRIVE IS YOURS</div><h1>Make room for<br/>the <em>good</em> miles.</h1><p>Find the right car for the road ahead. Browse a considered fleet, then make the journey your own.</p><div className="landing-hero-actions"><a className="button button-primary" href="#fleet">Explore the fleet <ArrowDown size={15}/></a><Link className="landing-secondary-link" to="/admin/login">Manage your fleet <ArrowRight size={15}/></Link></div><div className="landing-proof"><span><Sparkles size={15}/> Thoughtfully selected vehicles</span><i/><span><MapPin size={15}/> Easy pickup planning</span></div></div><div className="landing-hero-visual"><img src="/vehicles/luxury.jpg" alt="Premium sedan on the open road"/><div className="hero-image-shade"/><div className="hero-image-caption"><span>THE RENTAL DRIVE COLLECTION</span><b>Find your kind of drive.</b></div><div className="hero-image-index"><span>01</span><i/><span>05</span></div></div></section>
      <section className="landing-categories" id="categories"><div className="landing-section-head"><div><div className="landing-eyebrow"><span/> FIND YOUR FIT</div><h2>Made for the way you move.</h2></div><a href="#fleet" className="text-link">Browse available vehicles <ArrowRight size={14}/></a></div><div className="category-grid">{categories.map(([key,label,note],index)=><a className="category-tile" href="#fleet" key={key}><VehicleImage vehicle={{preview_category:key}} className="category-photo"/><span className="category-number">0{index+1}</span><div className="category-copy"><b>{label}</b><span>{note}</span></div></a>)}</div></section>
      <section className="landing-fleet" id="fleet"><div className="landing-section-head"><div><div className="landing-eyebrow"><span/> THE CURRENT LINEUP</div><h2>See what’s ready to go.</h2><p>Browse vehicles currently listed in the Rental Drive fleet.</p></div><span className="fleet-readonly-label">Live fleet · read only</span></div>
        {loading?<div className="landing-fleet-grid">{[1,2,3].map(n=><div className="landing-car-skeleton" key={n}><span/><i/><i/></div>)}</div>:error?<div className="landing-fleet-state fleet-error"><div><b>Fleet listings are temporarily unavailable.</b><span>{error}</span></div><button className="button button-secondary" onClick={loadFleet}><RefreshCw size={14}/> Retry</button></div>:fleet.length===0?<div className="landing-fleet-state"><CarFront size={22}/><b>No vehicles are listed yet.</b></div>:<div className="landing-fleet-grid">{fleet.map(vehicle=><article className="landing-car-card" key={vehicle.chassis_number}><VehicleImage vehicle={vehicle} className="landing-car-photo"/><div className="landing-car-content"><div className="landing-car-top"><div><span>{getVehicleCategory(vehicle)}</span><h3>{vehicle.vehical_name||`Vehicle ${vehicle.chassis_number}`}</h3></div><span className={`vehicle-status ${vehicle.availabity_status===true?'is-available':vehicle.availabity_status===false?'is-unavailable':'is-unknown'}`}>{vehicle.availabity_status===true?'Available':vehicle.availabity_status===false?'Unavailable':'Status not listed'}</span></div><div className="landing-car-meta">{vehicle.vehical_number&&<span>{vehicle.vehical_number}</span>}{vehicle.seating_capacity!=null&&<span>{vehicle.seating_capacity} seats</span>}</div></div></article>)}</div>}
      </section>
      <section className="landing-roles"><article className="landing-role-card customer-role"><div className="role-icon"><CarFront size={20}/></div><div><h2>Customer access</h2><p>Explore the available vehicles and find the right car for your next trip.</p><Link className="button button-secondary" to="/customer/login">Customer Login <ArrowRight size={14}/></Link></div></article><article className="landing-role-card admin-role"><div className="role-icon"><Gauge size={20}/></div><div><h2>Admin access</h2><p>Manage vehicles, customers, bookings, payments, and your day-to-day fleet activity.</p><Link className="button button-primary" to="/admin/login">Admin Login <ArrowRight size={14}/></Link></div></article></section>
    </div><footer className="landing-footer"><Link to="/" className="brand"><span className="brand-mark"><CarFront size={17}/></span><span>RENTAL <b>DRIVE</b></span></Link><span>Make the journey yours.</span><span>© {new Date().getFullYear()} Rental Drive</span></footer>
  </main>
}

function Dashboard({ data, loading, error, reload, demo, setDemo }) {
  const [vehicles, setVehicles] = useState(null), [bookings, setBookings] = useState(null), [extraError, setExtraError] = useState('')
  useEffect(() => { let alive=true; Promise.all([listRecords('vehicles',{page_size:100}),listRecords('bookings',{page_size:4,ordering:'-booking_date'})]).then(([v,b])=>{if(alive){setVehicles(v);setBookings(b);setExtraError('')}}).catch(e=>alive&&setExtraError(getErrorMessage(e)));return()=>{alive=false} }, [])
  const shownData = demo ? demoDashboard : data
  const shownBookings = demo ? { records: demoBookings, count: demoDashboard.total_bookings } : bookings
  const shownVehicles = demo ? { count: 32, records: Array.from({length:32},(_,i)=>({availabity_status:i<24})) } : vehicles
  const metrics = shownData ? [shownData.total_vehicles,shownData.total_customers,shownData.total_bookings,money(shownData.revenue)] : ['—','—','—','—']
  const stats = [{title:'Total vehicles',icon:CarFront,tone:'bronze',note:'In your fleet'},{title:'Total customers',icon:Users,tone:'blue',note:'Registered customers'},{title:'Total bookings',icon:CalendarDays,tone:'green',note:'All time bookings'},{title:'Total revenue',icon:CircleDollarSign,tone:'violet',note:'Recorded payment amount'}]
  const available = shownVehicles && shownVehicles.count <= shownVehicles.records.length ? shownVehicles.records.reduce((n,v)=>n+(v.availabity_status?1:0),0) : null
  const unavailable = shownVehicles && shownVehicles.count <= shownVehicles.records.length ? shownVehicles.records.length-(available||0) : null
  return <main className="page-content"><section className="welcome-row"><div><div className="eyebrow">OVERVIEW <span/></div><h1>Welcome back<span className="period">.</span></h1><p className="welcome-sub">Here’s what’s happening with your rental business today.</p></div><div className="welcome-actions"><span className="date-label"><CalendarDays size={16}/>{today}</span><Link className="button button-secondary" to="/bookings">View bookings</Link><Link className="button button-primary" to="/vehicles"><Plus size={17}/> Add vehicle</Link></div></section>
    {seedDataEnabled&&<div className="dashboard-controls"><button className={`button ${demo?'button-demo-active':'button-secondary'}`} onClick={()=>setDemo(value=>!value)}>{demo?'Exit sample preview':'Preview sample data'}</button></div>}
    {demo&&<div className="demo-banner"><b>Sample preview</b><span>These example records are for layout testing only. They are not saved to or sent to Django.</span></div>}
    {!demo&&error&&<div className="inline-error"><span>{error}</span><button onClick={reload}><RefreshCw size={14}/> Retry</button></div>}
    <section className="stats-grid">{stats.map((s,i)=><StatCard key={s.title} {...s} value={loading&&!demo?<span className="skeleton-value"/>:metrics[i]}/>)}</section>
    {!demo&&!loading&&data&&<DataNotice>Live figures from the Django dashboard endpoint. Amounts use the backend’s stored value; no currency is specified by the API.</DataNotice>}
    <section className="analytics-grid"><article className="panel chart-panel"><div className="panel-head"><div><h2>Business trends</h2><p>Monthly totals · last 6 months</p></div></div>{loading&&!demo?<div className="chart-loading">Loading charts…</div>:shownData?.monthly?.length?<div className="chart-pair"><div className="chart-mini"><h3>Revenue</h3><ResponsiveContainer width="100%" height="100%"><AreaChart data={shownData.monthly} margin={{top:8,right:5,left:0,bottom:0}}><defs><linearGradient id="revenueFill" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#b58a52" stopOpacity={.22}/><stop offset="95%" stopColor="#b58a52" stopOpacity={0}/></linearGradient></defs><CartesianGrid strokeDasharray="3 4" vertical={false} stroke="var(--border)"/><XAxis dataKey="month" tickLine={false} axisLine={false} tick={{fontSize:9,fill:'var(--muted)'}}/><YAxis tickLine={false} axisLine={false} width={36} tick={{fontSize:8,fill:'var(--muted)'}} tickFormatter={v=>`${Math.round(Number(v)/1000)}k`}/><Tooltip formatter={v=>[money(v),'Amount']} contentStyle={{background:'var(--card)',borderColor:'var(--border)',borderRadius:7,fontSize:10}}/><Area type="monotone" dataKey="revenue" stroke="#a77d49" strokeWidth={2} fill="url(#revenueFill)"/></AreaChart></ResponsiveContainer></div><div className="chart-mini"><h3>Bookings</h3><ResponsiveContainer width="100%" height="100%"><BarChart data={shownData.monthly} margin={{top:8,right:5,left:0,bottom:0}}><CartesianGrid strokeDasharray="3 4" vertical={false} stroke="var(--border)"/><XAxis dataKey="month" tickLine={false} axisLine={false} tick={{fontSize:9,fill:'var(--muted)'}}/><YAxis allowDecimals={false} tickLine={false} axisLine={false} width={26} tick={{fontSize:8,fill:'var(--muted)'}}/><Tooltip formatter={v=>[v,'Bookings']} contentStyle={{background:'var(--card)',borderColor:'var(--border)',borderRadius:7,fontSize:10}}/><Bar dataKey="bookings" fill="#718d79" radius={[3,3,0,0]}/></BarChart></ResponsiveContainer></div></div>:<div className="chart-loading">Trend data is unavailable.</div>}</article>
      <article className="panel availability-panel"><div className="panel-head"><div><h2>Fleet availability</h2><p>Vehicle availability status</p></div></div><div className="availability-content"><div className="donut"><div><b>{available??'—'}</b><span>available</span></div></div><div className="legend"><div><i className="dot available"/><span>Available</span><b>{available??'—'}</b></div><div><i className="dot rented"/><span>Unavailable</span><b>{unavailable??'—'}</b></div></div></div><div className="availability-foot"><span>{shownVehicles&&shownVehicles.count>shownVehicles.records.length?'More than 100 vehicles; summary omitted':'Fleet summary'}</span><Link to="/vehicles">View vehicles <span>→</span></Link></div></article>
    </section>
    {demo&&<section className="sample-fleet"><div className="sample-fleet-heading"><div><h2>Fleet preview</h2><p>Five sample vehicles across the available image categories</p></div><Link className="text-link" to="/vehicles">View fleet <span>→</span></Link></div><div className="sample-fleet-grid">{demoVehicles.map(vehicle=><article className="sample-vehicle-card" key={vehicle.chassis_number}><VehicleImage vehicle={vehicle} className="sample-vehicle-photo"/><div className="sample-vehicle-info"><div className="sample-vehicle-title"><div><span>{getVehicleCategory(vehicle)}</span><h3>{vehicle.vehical_name}</h3></div><span className={`vehicle-status ${vehicle.availabity_status?'is-available':'is-unavailable'}`}>{vehicle.availabity_status?'Available':'Unavailable'}</span></div><div className="sample-vehicle-meta"><span>{vehicle.vehical_number}</span><span>{vehicle.seating_capacity} seats</span></div></div></article>)}</div></section>}
    <section className="lower-grid"><article className="panel bookings-panel"><div className="panel-head"><div><h2>Recent bookings</h2><p>Latest rental activity</p></div><Link className="text-link" to="/bookings">View all <span>→</span></Link></div>{!demo&&extraError?<div className="table-empty">{extraError}</div>:!shownBookings?<div className="table-empty">Loading bookings…</div>:<div className="table-wrap"><table><thead><tr><th>BOOKING</th><th>CUSTOMER ID</th><th>RENTAL DATES</th><th>RENTAL DAYS</th><th>TOTAL</th></tr></thead><tbody>{shownBookings.records.length?shownBookings.records.map(b=><tr key={b.booking_id}><td>#{b.booking_id}</td><td>#{b.customer_id}</td><td>{b.pickup_date||'—'} – {b.return_date||'—'}</td><td>{b.rental_days??'—'}</td><td>{money(b.total_amount)}</td></tr>):<tr><td colSpan="5"><div className="table-empty"><CalendarDays size={20}/><b>No bookings yet</b><span>Booking records will appear here.</span></div></td></tr>}</tbody></table></div>}</article>
      <article className="panel activity-panel"><div className="panel-head"><div><h2>Recent activity</h2><p>Latest updates across your fleet</p></div></div>{loading&&!demo?<div className="activity-empty">Loading activity…</div>:shownData?.recent_activities?.length?<div className="activity-list">{shownData.recent_activities.slice(0,5).map((a,i)=><div className="activity-row" key={`${a.type}-${a.id}-${i}`}><span className="activity-dot"><Activity size={14}/></span><div><b>{a.label}</b><span>{a.detail}</span><small>{a.date?new Date(a.date).toLocaleString():''}</small></div></div>)}</div>:<div className="activity-empty"><span className="activity-empty-icon"><Clock3 size={19}/></span><b>No recent activity</b><span>Activity will appear here as records are added.</span></div>}</article></section>
  </main>
}

function FieldInput({ field, value, onChange, disabled=false }) {
  const shown=field.type==='datetime'&&value?String(value).slice(0,16):value??''
  const common={id:field.name,name:field.name,required:field.required,disabled,onChange:e=>onChange(field.name,e.target.type==='checkbox'?e.target.checked:e.target.value)}
  if(field.type==='boolean')return <label className="check-field"><input type="checkbox" checked={Boolean(value)} {...common}/><span>{field.label}</span></label>
  if(field.type==='textarea')return <label className="form-field"><span>{field.label}{field.required&&' *'}</span><textarea value={shown} {...common} rows="3"/></label>
  return <label className="form-field"><span>{field.label}{field.required&&' *'}</span><input type={field.type==='datetime'?'datetime-local':field.type==='decimal'?'number':field.type} step={field.type==='number'?'1':field.type==='decimal'?'0.01':undefined} value={shown} {...common}/></label>
}
function RecordModal({ config, item, mode, onClose, onSaved, onDeleted, notify }) {
  const [form,setForm]=useState(()=>Object.fromEntries(config.fields.map(f=>[f.name,item?.[f.name]??(f.type==='boolean'?undefined:'')]))), [saving,setSaving]=useState(false), [error,setError]=useState(''), [confirm,setConfirm]=useState(false)
  const editableFields=config.fields.filter(f=>!f.readOnly&&(mode==='create'||f.name!==config.pk))
  const save=async e=>{e.preventDefault();setSaving(true);setError('');const body={};for(const f of editableFields){const v=form[f.name];if(f.type==='boolean'){if(v!==undefined)body[f.name]=Boolean(v)}else if(v!==''&&v!=null)body[f.name]=f.type==='number'?Number(v):v;else if(f.required)body[f.name]=v}
    try{const result=mode==='create'?await createRecord(config.key,body):await updateRecord(config.key,item[config.pk],body);notify(`${config.label.slice(0,-1)} ${mode==='create'?'created':'updated'} successfully.`);onSaved(result)}catch(err){setError(getErrorMessage(err))}finally{setSaving(false)}}
  const remove=async()=>{setSaving(true);setError('');try{await deleteRecord(config.key,item[config.pk]);notify(`${config.label.slice(0,-1)} deleted successfully.`);onDeleted()}catch(err){setError(getErrorMessage(err));setConfirm(false)}finally{setSaving(false)}}
  return <div className="modal-backdrop" role="presentation" onMouseDown={e=>e.target===e.currentTarget&&onClose()}><section className="record-modal" role="dialog" aria-modal="true" aria-labelledby="record-modal-title"><div className="modal-head"><div><h2 id="record-modal-title">{mode==='detail'?'Record details':mode==='create'?`Add ${config.label.slice(0,-1)}`:`Edit ${config.label.slice(0,-1)}`}</h2><p>{mode==='detail'?'Fields returned by the API':`Fields match the Django serializer`}</p></div><button className="icon-btn" aria-label="Close dialog" onClick={onClose}><X size={18}/></button></div>
    {error&&<div className="inline-error modal-error">{error}</div>}
    {mode==='detail'?<>{config.key==='vehicles'&&<VehicleImage vehicle={item} className="detail-vehicle-photo"/>}<div className="detail-grid">{config.fields.map(f=><div className="detail-field" key={f.name}><span>{f.label}</span><b>{String(formatValue(detail?.[f.name],f.type))}</b></div>)}</div></>:<form onSubmit={save}><div className="form-grid">{editableFields.map(f=><FieldInput key={f.name} field={f} value={form[f.name]} onChange={(name,value)=>setForm(prev=>({...prev,[name]:value}))}/>)}</div><div className="modal-actions">{mode==='edit'&&<button type="button" className="button button-danger" onClick={()=>setConfirm(true)}><Trash2 size={15}/> Delete</button>}<span/ ><button type="button" className="button button-secondary" onClick={onClose}>Cancel</button><button className="button button-primary" disabled={saving}>{saving?'Saving…':mode==='create'?'Create record':'Save changes'}</button></div></form>}
    {mode==='detail'&&<div className="modal-actions"><span/><button className="button button-secondary" onClick={onClose}>Close</button></div>}
    {confirm&&<div className="confirm-overlay"><div className="confirm-box"><h3>Delete this record?</h3><p>This action cannot be undone.</p>{error&&<div className="inline-error">{error}</div>}<div className="modal-actions"><span/><button className="button button-secondary" onClick={()=>setConfirm(false)}>Cancel</button><button className="button button-danger" disabled={saving} onClick={remove}>{saving?'Deleting…':'Delete record'}</button></div></div></div>}
  </section></div>
}

function ModulePage({ moduleKey, notify }) {
  const config={...resources[moduleKey],key:moduleKey}, [state,setState]=useState({records:[],count:0,next:null,previous:null}), [loading,setLoading]=useState(true), [error,setError]=useState(''), [query,setQuery]=useState(''), [search,setSearch]=useState(''), [page,setPage]=useState(1), [ordering,setOrdering]=useState(''), [filters,setFilters]=useState({}), [modal,setModal]=useState(null), [reload,setReload]=useState(0)
  useEffect(()=>{const timer=setTimeout(()=>setSearch(query),250);return()=>clearTimeout(timer)},[query])
  useEffect(()=>{let alive=true;setLoading(true);setError('');const params={page};if(search&&config.search)params.search=search;if(ordering)params.ordering=ordering;Object.entries(filters).forEach(([k,v])=>{if(v!=='')params[k]=v});listRecords(moduleKey,params).then(d=>{if(alive)setState(d)}).catch(e=>alive&&setError(getErrorMessage(e))).finally(()=>alive&&setLoading(false));return()=>{alive=false}},[moduleKey,page,search,ordering,filters,reload])
  const refresh=()=>setReload(n=>n+1)
  const closeAndReload=()=>{setModal(null);refresh()}
  const fields=config.fields.filter(f=>f.name!==config.pk).slice(0,5)
  return <main className="page-content module-page"><div className="eyebrow">MANAGEMENT <span/></div><div className="module-title-row"><div><h1>{config.label}<span className="period">.</span></h1><p className="welcome-sub">Browse and manage {config.label.toLowerCase()} records from the connected database.</p></div><button className="button button-primary" onClick={()=>setModal({mode:'create'})}><Plus size={17}/> Add {config.label.endsWith('s')?config.label.slice(0,-1):config.label}</button></div>
    <section className="panel module-panel"><div className="module-toolbar"><label className="module-search"><Search size={16}/><input value={query} onChange={e=>{setQuery(e.target.value);setPage(1)}} placeholder={`Search ${config.label.toLowerCase()}...`} aria-label={`Search ${config.label}`}/></label>{config.filters.map(filter=><label className="filter-control" key={filter.name}><span>{filter.label}</span>{filter.options?<select value={filters[filter.name]||''} onChange={e=>{setFilters(v=>({...v,[filter.name]:e.target.value}));setPage(1)}}><option value="">All</option>{filter.options.map(([v,l])=><option key={v} value={v}>{l}</option>)}</select>:<input value={filters[filter.name]||''} onChange={e=>{setFilters(v=>({...v,[filter.name]:e.target.value}));setPage(1)}} placeholder="Any"/>}</label>)}<label className="sort-control"><ArrowUpDown size={14}/><select aria-label="Sort records" value={ordering} onChange={e=>{setOrdering(e.target.value);setPage(1)}}><option value="">Default order</option>{config.ordering.map(field=><option key={field} value={field}>{field.replaceAll('_',' ')}</option>)}{config.ordering.map(field=><option key={`-${field}`} value={`-${field}`}>{field.replaceAll('_',' ')} descending</option>)}</select></label></div>
      {error?<div className="module-state error-state"><div>{error}<button className="retry-button" onClick={refresh}><RefreshCw size={14}/> Retry</button></div></div>:loading?<div className="module-state"><div className="loading-state"><span className="spinner"/>Loading {config.label.toLowerCase()}…</div></div>:state.records.length===0?<div className="module-state"><div className="empty-state"><span className="empty-chart-icon"><Search size={18}/></span><b>{query?'No matching records':'No records yet'}</b><span>{query?'Try a different search.':'Add a record to get started.'}</span></div></div>:<><div className="table-wrap records-table"><table><thead><tr>{moduleKey==='vehicles'&&<th className="vehicle-image-head">PHOTO</th>}{config.fields.filter(f=>f.name===config.pk||fields.includes(f)).map(f=><th key={f.name}>{f.label.toUpperCase()}</th>)}<th className="actions-cell">ACTIONS</th></tr></thead><tbody>{state.records.map(item=><tr key={item[config.pk]}>{moduleKey==='vehicles'&&<td className="vehicle-image-cell"><VehicleImage vehicle={item} className="table-vehicle-photo"/></td>}{config.fields.filter(f=>f.name===config.pk||fields.includes(f)).map(f=><td key={f.name}>{f.type==='boolean'?<span className={`status-badge ${item[f.name]?'good':'neutral'}`}>{formatValue(item[f.name],f.type)}</span>:formatValue(item[f.name],f.type)}</td>)}<td className="row-actions"><button aria-label="View details" title="View details" onClick={()=>setModal({mode:'detail',item})}><Eye size={15}/></button><button aria-label="Edit record" title="Edit record" onClick={()=>setModal({mode:'edit',item})}><Pencil size={15}/></button></td></tr>)}</tbody></table></div><div className="table-pagination"><span>{state.count.toLocaleString()} records</span><div><button className="button button-secondary" disabled={!state.previous||loading} onClick={()=>setPage(p=>Math.max(1,p-1))}>Previous</button><span>Page {page}</span><button className="button button-secondary" disabled={!state.next||loading} onClick={()=>setPage(p=>p+1)}>Next</button></div></div></>}</section>
    {modal&&<RecordModal config={config} mode={modal.mode} item={modal.item} onClose={()=>setModal(null)} onSaved={closeAndReload} onDeleted={closeAndReload} notify={notify}/>}
  </main>
}

function GoogleMark() {
  return <svg aria-hidden="true" viewBox="0 0 48 48" width="19" height="19"><path fill="#4285F4" d="M43.6 24.5c0-1.4-.1-2.8-.4-4.1H24v7.8h11a9.4 9.4 0 0 1-4.1 6.2v5.1h6.7c3.9-3.6 6-8.8 6-15Z"/><path fill="#34A853" d="M24 44c5.5 0 10.1-1.8 13.5-4.8l-6.7-5.1c-1.8 1.2-4.1 2-6.8 2-5.2 0-9.6-3.5-11.2-8.2H5.9v5.2A20 20 0 0 0 24 44Z"/><path fill="#FBBC05" d="M12.8 27.9a12 12 0 0 1 0-7.8v-5.2H5.9a20 20 0 0 0 0 18.2l6.9-5.2Z"/><path fill="#EA4335" d="M24 11.9c3 0 5.7 1 7.8 3.1l5.8-5.8C34.1 5.9 29.5 4 24 4A20 20 0 0 0 5.9 14.9l6.9 5.2C14.4 15.4 18.8 11.9 24 11.9Z"/></svg>
}

function AuthPage({ role }) {
  const isCustomer = role === 'customer'
  const navigate = useNavigate(), location = useLocation(), googleMount = useRef(null)
  const [email,setEmail]=useState(''), [password,setPassword]=useState(''), [showPassword,setShowPassword]=useState(false)
  const [loading,setLoading]=useState(false), [error,setError]=useState(''), [success,setSuccess]=useState(''), [fieldError,setFieldError]=useState({}), [googleState,setGoogleState]=useState('loading')
  const clientId=(import.meta.env.VITE_GOOGLE_CLIENT_ID||'').trim()

  const finishGoogleLogin = useCallback(async credential => {
    setLoading(true);setError('');setSuccess('')
    try {
      const response=await customerGoogleLogin(credential)
      if(response.role!=='customer') throw new Error('This account is not authorized for customer access.')
      saveSession('customer',response)
      setSuccess('Signed in. Opening your customer portal…')
      window.setTimeout(()=>navigate('/customer/portal',{replace:true}),350)
    } catch (e) { setError(getErrorMessage(e)) }
    finally { setLoading(false) }
  },[navigate])

  useEffect(()=>{
    if(!isCustomer)return
    if(!clientId){setGoogleState('unconfigured');return}
    let active=true
    const mountButton=()=>{
      if(!active||!window.google?.accounts?.id||!googleMount.current)return
      window.google.accounts.id.initialize({client_id:clientId,callback:result=>{if(result.credential)finishGoogleLogin(result.credential);else setError('Google did not return an identity token. Please try again.')},auto_select:false})
      googleMount.current.innerHTML=''
      window.google.accounts.id.renderButton(googleMount.current,{type:'standard',theme:'outline',size:'large',text:'continue_with',shape:'rectangular',width:360,logo_alignment:'left'})
      setGoogleState('ready')
    }
    if(window.google?.accounts?.id){mountButton();return()=>{active=false}}
    let script=document.querySelector('script[data-google-identity]')
    if(!script){script=document.createElement('script');script.src='https://accounts.google.com/gsi/client';script.async=true;script.defer=true;script.dataset.googleIdentity='true';document.head.appendChild(script)}
    const onLoad=()=>{script.dataset.loaded='true';mountButton()}, onError=()=>active&&setGoogleState('error')
    script.addEventListener('load',onLoad);script.addEventListener('error',onError)
    if(script.dataset.loaded==='true')mountButton()
    return()=>{active=false;script.removeEventListener('load',onLoad);script.removeEventListener('error',onError)}
  },[clientId,finishGoogleLogin,isCustomer])

  const submitAdmin = async event => {
    event.preventDefault();setError('');setSuccess('')
    const errors={}
    if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()))errors.email='Enter a valid email address.'
    if(!password)errors.password='Enter your password.'
    setFieldError(errors)
    if(Object.keys(errors).length)return
    setLoading(true)
    try {
      const response=await adminLogin(email.trim(),password)
      if(response.role!=='admin')throw new Error('This account is not authorized for admin access.')
      saveSession('admin',response)
      setSuccess('Authenticated. Opening the admin dashboard…')
      const next=location.state?.from?.pathname||'/admin/dashboard'
      window.setTimeout(()=>navigate(next,{replace:true}),350)
    } catch(e) { setError(getErrorMessage(e)) }
    finally { setLoading(false) }
  }

  return <main className="auth-shell">
    <aside className="auth-visual"><Link to="/" className="auth-brand"><span className="brand-mark"><CarFront size={19}/></span><span>RENTAL <b>DRIVE</b></span></Link><img src="/vehicles/luxury.jpg" alt="Rental Drive premium vehicle collection"/><div className="auth-visual-shade"/><div className="auth-visual-copy"><span>THE DRIVE IS YOURS</span><h2>{isCustomer?'Every journey starts somewhere.':'A considered fleet. One clear view.'}</h2><p>{isCustomer?'Sign in to see your Rental Drive account and booking details.':'Sign in securely to manage your Rental Drive operation.'}</p></div><span className="auth-visual-index">RENTAL DRIVE · EST. 2024</span></aside>
    <section className="auth-main"><Link className="auth-back" to="/"><ArrowLeft size={15}/> Back to Rental Drive</Link><div className="auth-card">
      <div className="auth-mobile-brand"><span className="brand-mark"><CarFront size={19}/></span><span>RENTAL <b>DRIVE</b></span></div>
      <div className="auth-kicker"><i/>{isCustomer?'CUSTOMER ACCOUNT':'SECURE ADMIN ACCESS'}</div><h1>{isCustomer?'Welcome back.':'Admin sign in.'}</h1><p className="auth-intro">{isCustomer?'Continue with the Google account linked to your Rental Drive customer profile.':'Use your administrator credentials to access fleet management.'}</p>
      {error&&<div className="auth-alert auth-alert-error" role="alert"><span>!</span><p>{error}</p></div>}{success&&<div className="auth-alert auth-alert-success" role="status"><Check size={15}/><p>{success}</p></div>}
      {isCustomer?<div className="google-auth-area">{clientId?<><div ref={googleMount} className={`google-button-mount ${googleState==='ready'?'':'is-loading'}`}/>{googleState==='loading'&&<div className="google-loading"><span className="spinner"/> Preparing secure Google sign-in…</div>}{googleState==='error'&&<div className="auth-alert auth-alert-error" role="alert"><span>!</span><p>Google sign-in could not load. Check your connection and retry.</p><button className="auth-text-button" onClick={()=>window.location.reload()}>Retry</button></div>}</>:<button className="google-auth-button" disabled><GoogleMark/> Continue with Google</button>}{googleState==='unconfigured'&&<p className="auth-config-note">Google sign-in is not configured yet. Set <code>VITE_GOOGLE_CLIENT_ID</code> in the frontend environment and the matching <code>GOOGLE_OAUTH_CLIENT_ID</code> on Django.</p>}<p className="auth-legal">Google verifies your identity. Rental Drive then matches your verified email to an active customer profile.</p></div>:<form className="auth-form" onSubmit={submitAdmin} noValidate>
        <label className="auth-field"><span>Email address</span><div className={`auth-input-wrap ${fieldError.email?'has-error':''}`}><UserRound size={17}/><input type="email" autoComplete="username" value={email} onChange={e=>{setEmail(e.target.value);setFieldError(v=>({...v,email:''}))}} placeholder="you@company.com" aria-invalid={Boolean(fieldError.email)}/></div>{fieldError.email&&<small>{fieldError.email}</small>}</label>
        <label className="auth-field"><span>Password</span><div className={`auth-input-wrap ${fieldError.password?'has-error':''}`}><span className="auth-lock">•</span><input type={showPassword?'text':'password'} autoComplete="current-password" value={password} onChange={e=>{setPassword(e.target.value);setFieldError(v=>({...v,password:''}))}} placeholder="Enter your password" aria-invalid={Boolean(fieldError.password)}/><button type="button" className="password-toggle" aria-label={showPassword?'Hide password':'Show password'} onClick={()=>setShowPassword(v=>!v)}>{showPassword?<EyeOff size={17}/>:<Eye size={17}/>}</button></div>{fieldError.password&&<small>{fieldError.password}</small>}</label>
        <button className="auth-submit" type="submit" disabled={loading}>{loading?<><LoaderCircle size={17} className="auth-spin"/> Verifying credentials…</>:<>Sign in securely <ArrowRight size={16}/></>}</button>
      </form>}
      <div className="auth-divider"><span/><b>{isCustomer?'OR':'ACCESS'}</b><span/></div><p className="auth-switch">{isCustomer?'Managing the fleet?':'Renting a vehicle?'} <Link to={isCustomer?'/admin/login':'/customer/login'}>{isCustomer?'Admin login':'Customer login'} <ArrowRight size={13}/></Link></p>
    </div><footer className="auth-footer"><span>© {new Date().getFullYear()} Rental Drive</span><span>Secure account access</span></footer></section>
  </main>
}

function RoleGuard({ role, children }) {
  const location=useLocation()
  return getSession(role)?children:<Navigate to={`/${role}/login`} replace state={{from:location}}/>
}

function DemoRoleGuard({ role, children }) {
  const { data } = useDemoData()
  const location = useLocation()
  const session = role === 'driver' ? data.driverSession : data.customerSession
  return session?.role === role ? children : <Navigate to={role === 'driver' ? '/driver/login' : '/customer/login'} replace state={{ from: location }} />
}

function AdminArea({ dashboardProps, notify }) {
  const location=useLocation(), section=location.pathname.replace(/^\/admin\/?/,'')
  if(!section||section==='dashboard')return <Dashboard {...dashboardProps}/>
  if(modules.some(module=>module.key===section))return <ModulePage moduleKey={section} notify={notify}/>
  return <Navigate to="/admin/dashboard" replace/>
}

function CustomerPortal() {
  const navigate=useNavigate(), [profile,setProfile]=useState(null), [bookings,setBookings]=useState([]), [loading,setLoading]=useState(true), [error,setError]=useState('')
  const load=useCallback(()=>{setLoading(true);setError('');Promise.all([getCurrentCustomer(),listRecords('bookings',{ordering:'-booking_date'})]).then(([user,data])=>{setProfile(user.user||user);setBookings(data.records)}).catch(e=>setError(getErrorMessage(e))).finally(()=>setLoading(false))},[])
  useEffect(()=>{load()},[load])
  const signOut=()=>{clearSession('customer');navigate('/customer/login',{replace:true})}
  return <main className="customer-portal"><header className="portal-header"><Link to="/" className="brand"><span className="brand-mark"><CarFront size={19}/></span><span>RENTAL <b>DRIVE</b></span></Link><button className="portal-signout" onClick={signOut}><LogOut size={16}/> Sign out</button></header><section className="portal-content"><div className="portal-welcome"><div><div className="auth-kicker"><i/> CUSTOMER PORTAL</div><h1>Hello{profile?.first_name?`, ${profile.first_name}`:''}.</h1><p>Your account and upcoming Rental Drive bookings.</p></div><Link className="button button-primary" to="/">Explore vehicles <ArrowRight size={15}/></Link></div>
    {error&&<div className="auth-alert auth-alert-error" role="alert"><span>!</span><p>{error}</p><button className="auth-text-button" onClick={load}>Retry</button></div>}{loading?<div className="portal-state"><span className="spinner"/> Loading your account…</div>:<><div className="portal-profile panel"><div className="portal-avatar"><UserRound size={22}/></div><div><span>Signed in as</span><b>{profile?.email||'Customer account'}</b><small>{[profile?.first_name,profile?.last_name].filter(Boolean).join(' ')}</small></div><span className="portal-verified"><Check size={13}/> Verified</span></div><section className="panel portal-bookings"><div className="panel-head"><div><h2>Your bookings</h2><p>Bookings associated with your customer profile</p></div></div>{bookings.length?<div className="table-wrap"><table><thead><tr><th>BOOKING</th><th>BOOKED</th><th>PICKUP</th><th>RETURN</th><th>DAYS</th><th>TOTAL</th></tr></thead><tbody>{bookings.map(item=><tr key={item.booking_id}><td>#{item.booking_id}</td><td>{item.booking_date||'—'}</td><td>{item.pickup_date||'—'}</td><td>{item.return_date||'—'}</td><td>{item.rental_days??'—'}</td><td>{money(item.total_amount)}</td></tr>)}</tbody></table></div>:<div className="portal-empty"><CarFront size={23}/><b>No bookings yet</b><span>Your bookings will appear here once they are added to your customer profile.</span><Link to="/">Browse the fleet <ArrowRight size={14}/></Link></div>}</section></>}</section></main>
}

function App() {
  const [dark,toggle]=useTheme(), location=useLocation(), [dashboard,setDashboard]=useState(null), [dashboardLoading,setDashboardLoading]=useState(true), [dashboardError,setDashboardError]=useState(''), [dashboardRequested,setDashboardRequested]=useState(false), [toast,setToast]=useState(''), [demo,setDemo]=useState(()=>seedDataEnabled&&new URLSearchParams(window.location.search).get('preview')==='sample')
  const reloadDashboard=useCallback(()=>{setDashboardLoading(true);setDashboardError('');getDashboard().then(setDashboard).catch(e=>setDashboardError(getErrorMessage(e))).finally(()=>setDashboardLoading(false))},[])
  const isAdminContent=location.pathname==='/dashboard'||location.pathname==='/admin/dashboard'||modules.some(module=>location.pathname===`/${module.key}`||location.pathname===`/admin/${module.key}`)
  useEffect(()=>{if(isAdminContent&&getSession('admin')&&!dashboardRequested){setDashboardRequested(true);reloadDashboard()}},[reloadDashboard,isAdminContent,dashboardRequested])
  useEffect(()=>{window.scrollTo(0,0)},[location.pathname])
  const notify=message=>{setToast(message);window.setTimeout(()=>setToast(''),3500)}
  const isLanding=location.pathname==='/'
  const isAuthPage=location.pathname.endsWith('/login')||location.pathname==='/login'||location.pathname==='/customer/register'
  const isDemoPortal=location.pathname.startsWith('/customer/')||location.pathname.startsWith('/driver/')
  const isShowcaseRoute=isLanding||location.pathname==='/login'||location.pathname.startsWith('/customer/')||location.pathname.startsWith('/driver/')||location.pathname.startsWith('/cars')||location.pathname.startsWith('/policies/')
  const isNotFound=!isLanding&&!isShowcaseRoute&&!location.pathname.startsWith('/admin/')&&!['/dashboard',...modules.map(module=>`/${module.key}`),'/login','/customer/register','/admin/login','/driver/login'].includes(location.pathname)
  const dashboardProps={data:dashboard,loading:dashboardLoading,error:dashboardError,reload:reloadDashboard,demo,setDemo}
  return <div className={`app-shell ${isLanding||isShowcaseRoute?'landing-shell':''}`}>{!isShowcaseRoute&&!isAuthPage&&!isNotFound&&<Navbar dark={dark} toggle={toggle} notifications={demo?demoDashboard.notifications:dashboard?.notifications||[]}/>}<Routes>
    <Route path="/" element={<LandingPage dark={dark} toggle={toggle}/>}/>
    <Route path="/login" element={<RoleChoicePage/>}/>
    <Route path="/customer/login" element={seedDataEnabled?<CustomerLoginPage/>:<AuthPage role="customer"/>}/><Route path="/customer/register" element={seedDataEnabled?<CustomerRegistrationPage/>:<SeedModeNotice title="Customer registration is not available."/>}/>
    <Route path="/driver/login" element={seedDataEnabled?<DriverLoginPage/>:<SeedModeNotice title="Driver access requires a connected dispatch service."/>}/>
    <Route path="/admin/login" element={<AuthPage role="admin"/>}/>
    <Route path="/cars" element={seedDataEnabled?<VehicleCatalogPage/>:<ApiVehicleCatalogPage/>}/><Route path="/cars/:vehicleId" element={seedDataEnabled?<VehicleDetailsPage/>:<ApiVehicleDetailsPage/>}/>
    <Route path="/policies/:policyId" element={<PolicyPage/>}/>
    <Route path="/customer/book/:vehicleId" element={seedDataEnabled?<DemoRoleGuard role="customer"><BookingPage/></DemoRoleGuard>:<SeedModeNotice title="Online booking is not supported by the connected API."/>}/>
    <Route path="/customer/confirmation/:bookingId" element={seedDataEnabled?<DemoRoleGuard role="customer"><BookingConfirmationPage/></DemoRoleGuard>:<SeedModeNotice title="Booking confirmation is not available."/>}/>
    <Route path="/customer/*" element={seedDataEnabled?<DemoRoleGuard role="customer"><CustomerDemoApp/></DemoRoleGuard>:<RoleGuard role="customer"><CustomerPortal/></RoleGuard>}/>
    <Route path="/driver/*" element={seedDataEnabled?<DemoRoleGuard role="driver"><DriverDemoApp/></DemoRoleGuard>:<SeedModeNotice title="Driver access requires a connected dispatch service."/>}/>
    <Route path="/admin/*" element={<RoleGuard role="admin"><AdminArea dashboardProps={dashboardProps} notify={notify}/></RoleGuard>}/>
    <Route path="/dashboard" element={<RoleGuard role="admin"><Dashboard {...dashboardProps}/></RoleGuard>}/>
    {modules.map(m=><Route key={m.key} path={`/${m.key}`} element={<RoleGuard role="admin"><ModulePage moduleKey={m.key} notify={notify}/></RoleGuard>}/>)}
    <Route path="*" element={<NotFoundPage/>}/>
  </Routes>{!isNotFound&&<ScrollWheelIndicator/>}{!isShowcaseRoute&&!isAuthPage&&!isDemoPortal&&!isNotFound&&<footer className="footer"><span>© {new Date().getFullYear()} Rental Drive</span><span>Premium fleet management</span><span className={`footer-status ${dashboardError?'disconnected':''}`}><i/>{dashboardError?'API unavailable':dashboard?'API connected':'Connecting to API'}</span></footer>}{toast&&<div className="toast"><Check size={16}/>{toast}</div>}</div>
}

export default function AppWithErrorBoundary() { return <AppErrorBoundary><App/></AppErrorBoundary> }
