import { useCallback, useEffect, useState } from 'react'
import { Link, NavLink, Route, Routes, useLocation, useNavigate } from 'react-router-dom'
import { Activity, Bell, CalendarDays, CarFront, Check, ChevronDown, CircleDollarSign, Clock3, Command, CreditCard, Gauge, Menu, Moon, Plus, Search, Settings2, ShieldCheck, Sun, Trash2, Users, X, Eye, Pencil, ArrowUpDown, RefreshCw } from 'lucide-react'
import { Area, AreaChart, Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { createRecord, deleteRecord, getDashboard, getErrorMessage, getRecord, listRecords, resources, updateRecord } from './services/api'
import VehicleImage, { getVehicleCategory } from './components/VehicleImage.jsx'

const modules = [
  { key: 'vehicles', icon: CarFront }, { key: 'customers', icon: Users }, { key: 'bookings', icon: CalendarDays }, { key: 'payments', icon: CreditCard },
  { key: 'drivers', icon: Users }, { key: 'locations', icon: Gauge }, { key: 'employees', icon: Users }, { key: 'coupons', icon: CircleDollarSign }, { key: 'reviews', icon: Activity }, { key: 'fines', icon: CircleDollarSign }, { key: 'insurance', icon: ShieldCheck }, { key: 'maintenance', icon: Settings2 },
]
const money = value => value == null ? '—' : Number(value).toLocaleString('en-IN', { maximumFractionDigits: 2 })
const formatValue = (value, type) => value == null || value === '' ? '—' : type === 'boolean' ? (value ? 'Yes' : 'No') : value
const today = new Intl.DateTimeFormat('en', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' }).format(new Date())
const demoDashboard = {
  total_vehicles: 32,
  total_customers: 318,
  total_bookings: 142,
  revenue: '1254600.75',
  monthly: [
    { month: 'Jul', revenue: '142500.00', bookings: 16 },
    { month: 'Aug', revenue: '168200.00', bookings: 19 },
    { month: 'Sep', revenue: '191400.50', bookings: 21 },
    { month: 'Oct', revenue: '205800.00', bookings: 24 },
    { month: 'Nov', revenue: '238700.25', bookings: 28 },
    { month: 'Dec', revenue: '308000.00', bookings: 34 },
  ],
  recent_activities: [
    { type: 'booking', id: 142, label: 'Booking record created', detail: 'Booking #142 · Customer #318', date: '2026-12-10T10:30:00+05:30' },
    { type: 'payment', id: 93, label: 'Payment recorded', detail: 'Payment #93 · Booking #141', date: '2026-12-10T09:15:00+05:30' },
    { type: 'booking', id: 141, label: 'Booking record created', detail: 'Booking #141 · Customer #207', date: '2026-12-09T16:40:00+05:30' },
    { type: 'payment', id: 92, label: 'Payment recorded', detail: 'Payment #92 · Booking #139', date: '2026-12-09T12:05:00+05:30' },
  ],
  notifications: [
    { type: 'insurance', id: 8, label: 'Insurance expiry approaching', detail: 'Policy RD-INS-008 expires 2026-12-22' },
    { type: 'maintenance', id: 14, label: 'Maintenance due soon', detail: 'Routine service due 2026-12-18' },
  ],
}
const demoBookings = [
  { booking_id: 142, customer_id: 318, pickup_date: '2026-12-12 09:00', return_date: '2026-12-15 09:00', rental_days: 3, total_amount: '18450.00' },
  { booking_id: 141, customer_id: 207, pickup_date: '2026-12-11 14:00', return_date: '2026-12-13 14:00', rental_days: 2, total_amount: '12300.00' },
  { booking_id: 140, customer_id: 154, pickup_date: '2026-12-10 10:00', return_date: '2026-12-12 10:00', rental_days: 2, total_amount: '9800.00' },
  { booking_id: 139, customer_id: 86, pickup_date: '2026-12-09 08:30', return_date: '2026-12-10 08:30', rental_days: 1, total_amount: '5400.00' },
]
const demoVehicles = [
  { chassis_number: 11021, vehical_name: 'Toyota Camry', vehical_number: 'KA 03 MN 4821', mileage: '18500.00', availabity_status: true, seating_capacity: 5, preview_category: 'sedan' },
  { chassis_number: 11022, vehical_name: 'Honda CR-V', vehical_number: 'KA 05 PQ 7314', mileage: '22340.00', availabity_status: true, seating_capacity: 5, preview_category: 'suv' },
  { chassis_number: 11023, vehical_name: 'Mini Cooper', vehical_number: 'KA 01 AB 6052', mileage: '12680.00', availabity_status: false, seating_capacity: 4, preview_category: 'hatchback' },
  { chassis_number: 11024, vehical_name: 'Porsche Panamera', vehical_number: 'KA 04 XY 9110', mileage: '8420.00', availabity_status: true, seating_capacity: 4, preview_category: 'luxury' },
  { chassis_number: 11025, vehical_name: 'Chevrolet Camaro', vehical_number: 'KA 02 SP 2026', mileage: '9750.00', availabity_status: false, seating_capacity: 4, preview_category: 'sports' },
]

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
    <nav className={`nav-links ${mobile ? 'mobile-open' : ''}`} aria-label="Main navigation"><NavLink to="/" end className={({isActive})=>`nav-link ${isActive?'active':''}`} onClick={()=>setMobile(false)}>Dashboard</NavLink>{primary.map(m=><NavLink key={m.key} to={`/${m.key}`} className={({isActive})=>`nav-link ${isActive?'active':''}`} onClick={()=>setMobile(false)}>{resources[m.key].label}</NavLink>)}
      <div className="menu-wrap"><button className={`nav-link nav-more ${more?'active':''}`} onClick={()=>setMore(!more)}>More <ChevronDown size={14}/></button>{more&&<><button className="click-away" aria-label="Close menu" onClick={()=>setMore(false)}/><div className="dropdown more-dropdown">{extra.map(m=><NavLink key={m.key} to={`/${m.key}`} onClick={()=>{setMore(false);setMobile(false)}}><m.icon size={16}/>{resources[m.key].label}</NavLink>)}</div></>}</div>
    </nav>
    <div className="nav-tools"><button className="icon-btn search-launch" aria-label="Search" onClick={()=>document.querySelector('#global-search')?.focus()}><Search size={18}/></button><label className="global-search"><Search size={16}/><input id="global-search" value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search pages..." onKeyDown={e=>{if(e.key==='Escape'){e.currentTarget.blur();setSearch('')}if(e.key==='Enter'){const match=modules.find(m=>resources[m.key].label.toLowerCase().includes(search.trim().toLowerCase()));if(match&&search.trim())navigate(`/${match.key}`);else if(!search.trim())navigate('/');e.currentTarget.blur()}}}/><kbd>↵</kbd></label>
      <div className="menu-wrap"><button className="icon-btn notification" aria-label="Notifications" onClick={()=>setNoticeOpen(!noticeOpen)}><Bell size={18}/>{notifications.length>0&&<i/>}</button>{noticeOpen&&<><button className="click-away" aria-label="Close notifications" onClick={()=>setNoticeOpen(false)}/><div className="dropdown notifications-dropdown"><strong>Notifications</strong>{notifications.length?notifications.map((n,i)=><div className="notification-item" key={`${n.type}-${n.id}-${i}`}><b>{n.label}</b><span>{n.detail}</span></div>):<small>No notifications right now.</small>}</div></>}</div>
      <span className="nav-divider"/><button className="icon-btn" aria-label={`Switch to ${dark?'light':'dark'} theme`} onClick={toggle}>{dark?<Sun size={18}/>:<Moon size={18}/>}</button><div className="menu-wrap"><button className="profile-btn" onClick={()=>setProfile(!profile)}><span className="avatar">RD</span><span className="profile-name">Rental Admin</span><ChevronDown size={14}/></button>{profile&&<><button className="click-away" aria-label="Close profile menu" onClick={()=>setProfile(false)}/><div className="dropdown profile-dropdown"><strong>Rental Admin</strong><small>Workspace administrator</small></div></>}</div></div>
  </header>
}

function StatCard({ icon: Icon, title, value, note, tone }) { return <article className="stat-card"><div className={`stat-icon ${tone}`}><Icon size={19}/></div><div className="stat-label">{title}</div><div className="stat-value">{value}</div><div className="stat-note">{note}</div></article> }
function DataNotice({ children }) { return <div className="data-notice"><span className="notice-icon"><Command size={16}/></span><div><b>Connected to your rental data</b><p>{children}</p></div></div> }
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
    <div className="dashboard-controls"><button className={`button ${demo?'button-demo-active':'button-secondary'}`} onClick={()=>setDemo(value=>!value)}>{demo?'Exit sample preview':'Preview sample data'}</button></div>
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

function App() {
  const [dark,toggle]=useTheme(), location=useLocation(), [dashboard,setDashboard]=useState(null), [dashboardLoading,setDashboardLoading]=useState(true), [dashboardError,setDashboardError]=useState(''), [toast,setToast]=useState(''), [demo,setDemo]=useState(()=>new URLSearchParams(window.location.search).get('preview')==='sample')
  const reloadDashboard=useCallback(()=>{setDashboardLoading(true);setDashboardError('');getDashboard().then(setDashboard).catch(e=>setDashboardError(getErrorMessage(e))).finally(()=>setDashboardLoading(false))},[])
  useEffect(()=>{reloadDashboard()},[reloadDashboard])
  useEffect(()=>{window.scrollTo(0,0)},[location.pathname])
  const notify=message=>{setToast(message);window.setTimeout(()=>setToast(''),3500)}
  return <div className="app-shell"><Navbar dark={dark} toggle={toggle} notifications={demo?demoDashboard.notifications:dashboard?.notifications||[]}/><Routes><Route path="/" element={<Dashboard data={dashboard} loading={dashboardLoading} error={dashboardError} reload={reloadDashboard} demo={demo} setDemo={setDemo}/>}/>{modules.map(m=><Route key={m.key} path={`/${m.key}`} element={<ModulePage moduleKey={m.key} notify={notify}/>}/>)}</Routes><footer className="footer"><span>© {new Date().getFullYear()} Rental Drive</span><span>Premium fleet management</span><span className={`footer-status ${dashboardError?'disconnected':''}`}><i/>{dashboardError?'API unavailable':dashboard?'API connected':'Connecting to API'}</span></footer>{toast&&<div className="toast"><Check size={16}/>{toast}</div>}</div>
}

export default App
