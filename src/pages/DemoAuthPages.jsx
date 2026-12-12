import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { ArrowLeft, ArrowRight, CarFront, Check, Eye, EyeOff, LockKeyhole, ShieldCheck, UserRound, UsersRound } from 'lucide-react'
import { useDemoData } from '../context/DemoDataContext.jsx'

function DemoAuthFrame({eyebrow,title,description,children,backTo='/',backLabel='Back to Rental Drive',variant=''}) {
  return <main className={`demo-auth-page ${variant}`}><aside className="demo-auth-image"><Link to="/" className="drive-brand"><span className="brand-mark"><CarFront size={18}/></span><span>RENTAL <b>DRIVE</b></span></Link><img src="/vehicles/luxury.jpg" alt="Representative premium vehicle image"/><div className="demo-auth-image-shade"/><div className="demo-auth-image-copy"><span>PORTFOLIO DEMONSTRATION</span><h2>Make the journey<br/>feel like <em>yours.</em></h2><p>Demo sessions and bookings stay in this browser only.</p></div></aside><section className="demo-auth-main"><Link to={backTo} className="demo-auth-back"><ArrowLeft size={15}/>{backLabel}</Link><div className="demo-auth-card"><div className="demo-auth-brand"><span className="brand-mark"><CarFront size={18}/></span><span>RENTAL <b>DRIVE</b></span></div><div className="landing-eyebrow"><span/>{eyebrow}</div><h1>{title}</h1><p className="demo-auth-description">{description}</p>{children}<div className="demo-auth-footnote"><ShieldCheck size={14}/><span>Demonstration authentication only. No password is saved.</span></div></div><footer className="demo-auth-footer">© {new Date().getFullYear()} Rental Drive · Demo experience</footer></section></main>
}

export function RoleChoicePage() {
  return <DemoAuthFrame eyebrow="CHOOSE YOUR ACCESS" title="Welcome to Rental Drive." description="Choose a customer or administrator sign-in. Drivers use a separate demo entry." backLabel="Back to home" variant="role-choice-page"><div className="role-choice-list"><Link className="role-choice-card" to="/customer/login"><span className="role-choice-icon"><CarFront size={20}/></span><span><b>Continue as Customer</b><small>Browse cars, save favourites, and try a demo booking.</small></span><ArrowRight size={17}/></Link><Link className="role-choice-card role-choice-admin" to="/admin/login"><span className="role-choice-icon"><LockKeyhole size={19}/></span><span><b>Continue as admin</b><small>Open the existing, backend-authenticated admin sign-in.</small></span><ArrowRight size={17}/></Link></div><div className="auth-separator"><span/>SEPARATE DRIVER ACCESS<span/></div><Link className="driver-entry-link" to="/driver/login"><UsersRound size={16}/> Continue to Driver Demo <ArrowRight size={14}/></Link></DemoAuthFrame>
}

function validEmail(value) { return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim()) }
function validPhone(value) { return /^\+?[0-9][0-9\s()-]{7,16}$/.test(value.trim()) }
function createUserId(value) { return `customer-demo-${value.toLowerCase().replace(/[^a-z0-9]/g,'').slice(-18)||Date.now()}` }

export function CustomerLoginPage() {
  const navigate=useNavigate(),location=useLocation(),{data,setValue,notify}=useDemoData()
  const [identity,setIdentity]=useState(''),[password,setPassword]=useState(''),[remember,setRemember]=useState(true),[visible,setVisible]=useState(false),[loading,setLoading]=useState(false),[error,setError]=useState(''),[info,setInfo]=useState('')
  const signIn=event=>{
    event.preventDefault();setError('');setInfo('')
    if(!identity.trim()){setError('Enter the email address or phone number for this demo account.');return}
    if(!validEmail(identity)&&!validPhone(identity)){setError('Enter a valid email address or phone number.');return}
    if(password.length<8){setError('Use at least 8 characters for this demo password.');return}
    setLoading(true)
    window.setTimeout(()=>{
      const previous=data.customerProfile
      const matches=previous&&[previous.email,previous.phone].some(value=>value&&value.toLowerCase()===identity.trim().toLowerCase())
      const userId=matches?previous.id:createUserId(identity.trim())
      const profile=matches?previous:{id:userId,fullName:validEmail(identity)?identity.split('@')[0].replace(/[._-]/g,' ').replace(/\b\w/g,c=>c.toUpperCase()):'Rental Drive Customer',email:validEmail(identity)?identity.trim():'',phone:validPhone(identity)?identity.trim():'',licenceNumber:'',createdAt:new Date().toISOString(),licenceVerified:false}
      const ok=setValue('customerProfile',profile)&&setValue('customerSession',{role:'customer',userId,displayName:profile.fullName,signedInAt:new Date().toISOString(),remember})
      setLoading(false)
      if(!ok){setError('Browser storage is unavailable. Allow local storage and try again.');return}
      notify('Customer demo session started. No credentials were stored.')
      navigate(location.state?.from?.pathname||'/customer/dashboard',{replace:true})
    },320)
  }
  return <DemoAuthFrame eyebrow="CUSTOMER DEMO ACCESS" title="Welcome back." description="Sign in to try the customer portal. This demo accepts a valid email or phone and an 8-character password; it does not verify an identity." backTo="/login" backLabel="Choose another access" variant="customer-login-page">
    {error&&<div className="auth-alert auth-alert-error" role="alert"><span>!</span><p>{error}</p></div>}{info&&<div className="auth-alert auth-alert-info" role="status"><span>i</span><p>{info}</p></div>}
    <form className="auth-form demo-auth-form" onSubmit={signIn} noValidate><label className="auth-field"><span>Email or phone number</span><div className="auth-input-wrap"><UserRound size={17}/><input autoComplete="username" value={identity} onChange={e=>setIdentity(e.target.value)} placeholder="you@example.com or +91 98765 43210"/></div></label><label className="auth-field"><span>Password</span><div className="auth-input-wrap"><span className="auth-lock">•</span><input autoComplete="current-password" type={visible?'text':'password'} value={password} onChange={e=>setPassword(e.target.value)} placeholder="At least 8 characters"/><button className="password-toggle" type="button" aria-label={visible?'Hide password':'Show password'} onClick={()=>setVisible(value=>!value)}>{visible?<EyeOff size={17}/>:<Eye size={17}/>}</button></div></label><div className="demo-auth-options"><label><input type="checkbox" checked={remember} onChange={e=>setRemember(e.target.checked)}/> Remember me on this device</label><button type="button" onClick={()=>{setInfo('Demo password recovery does not send email or SMS. Create a local demo account or use any email/phone with an 8-character password.');setError('')}}>Forgot password?</button></div><button className="auth-submit" disabled={loading}>{loading?<><span className="spinner"/> Starting demo session…</>:<>Sign in to demo <ArrowRight size={16}/></>}</button></form>
    <div className="auth-divider"><span/><b>NEW TO THE DEMO?</b><span/></div><Link className="driver-entry-link register-entry" to="/customer/register">Create a demo account <ArrowRight size={14}/></Link>
  </DemoAuthFrame>
}

export function CustomerRegistrationPage() {
  const navigate=useNavigate(),{setValue,notify}=useDemoData()
  const [fields,setFields]=useState({fullName:'',email:'',phone:'',password:'',confirmPassword:'',licenceNumber:''}),[visible,setVisible]=useState(false),[error,setError]=useState(''),[loading,setLoading]=useState(false)
  const update=(name,value)=>setFields(current=>({...current,[name]:value}))
  const submit=event=>{
    event.preventDefault();setError('')
    if(!fields.fullName.trim()){setError('Enter your full name.');return}
    if(!validEmail(fields.email)){setError('Enter a valid email address.');return}
    if(!validPhone(fields.phone)){setError('Enter a valid phone number.');return}
    if(fields.password.length<8){setError('Password must contain at least 8 characters.');return}
    if(fields.password!==fields.confirmPassword){setError('Passwords do not match.');return}
    if(fields.licenceNumber.trim().length<6){setError('Enter a driving licence number (6 or more characters).');return}
    setLoading(true)
    window.setTimeout(()=>{
      const id=createUserId(fields.email),profile={id,fullName:fields.fullName.trim(),email:fields.email.trim(),phone:fields.phone.trim(),licenceNumber:fields.licenceNumber.trim(),createdAt:new Date().toISOString(),licenceVerified:false}
      const ok=setValue('customerProfile',profile)&&setValue('customerSession',{role:'customer',userId:id,displayName:profile.fullName,signedInAt:new Date().toISOString(),remember:true})
      setLoading(false)
      if(!ok){setError('Browser storage is unavailable. Allow local storage and try again.');return}
      notify('Demo profile created. Driving licence details are unverified.')
      navigate('/customer/dashboard',{replace:true})
    },360)
  }
  return <DemoAuthFrame eyebrow="CREATE A LOCAL PROFILE" title="Make yourself at home." description="Create a browser-only demo profile. Passwords are used for form validation and are never written to storage." backTo="/customer/login" backLabel="Back to customer login">
    {error&&<div className="auth-alert auth-alert-error" role="alert"><span>!</span><p>{error}</p></div>}
    <form className="auth-form demo-auth-form registration-form" onSubmit={submit} noValidate><label className="auth-field"><span>Full name</span><input className="auth-plain-input" value={fields.fullName} onChange={e=>update('fullName',e.target.value)} autoComplete="name" placeholder="Your full name"/></label><label className="auth-field"><span>Email</span><input className="auth-plain-input" value={fields.email} onChange={e=>update('email',e.target.value)} autoComplete="email" type="email" placeholder="you@example.com"/></label><label className="auth-field"><span>Phone number</span><input className="auth-plain-input" value={fields.phone} onChange={e=>update('phone',e.target.value)} autoComplete="tel" type="tel" placeholder="+91 98765 43210"/></label><label className="auth-field"><span>Password</span><div className="auth-input-wrap"><LockKeyhole size={16}/><input value={fields.password} onChange={e=>update('password',e.target.value)} autoComplete="new-password" type={visible?'text':'password'} placeholder="At least 8 characters"/><button className="password-toggle" type="button" aria-label={visible?'Hide password':'Show password'} onClick={()=>setVisible(value=>!value)}>{visible?<EyeOff size={17}/>:<Eye size={17}/>}</button></div></label><label className="auth-field"><span>Confirm password</span><input className="auth-plain-input" value={fields.confirmPassword} onChange={e=>update('confirmPassword',e.target.value)} autoComplete="new-password" type={visible?'text':'password'} placeholder="Enter your password again"/></label><label className="auth-field"><span>Driving licence number <small className="field-demo-label">user-provided · unverified</small></span><input className="auth-plain-input" value={fields.licenceNumber} onChange={e=>update('licenceNumber',e.target.value)} placeholder="Enter licence number"/></label><button className="auth-submit" disabled={loading}>{loading?'Creating local profile…':<>Create demo account <ArrowRight size={16}/></>}</button></form>
    <p className="auth-legal">This demo does not check identity, licence validity, or age.</p>
  </DemoAuthFrame>
}

export function DriverLoginPage() {
  const navigate=useNavigate(),{setValue,notify}=useDemoData(),[identity,setIdentity]=useState(''),[password,setPassword]=useState(''),[visible,setVisible]=useState(false),[error,setError]=useState(''),[loading,setLoading]=useState(false)
  const submit=event=>{event.preventDefault();setError('');if(!identity.trim()){setError('Enter a demo driver ID or email.');return}if(password.length<8){setError('Use at least 8 characters for this demo password.');return}setLoading(true);window.setTimeout(()=>{const ok=setValue('driverSession',{role:'driver',userId:'driver-demo-arjun',displayName:'Arjun Rao',email:identity.includes('@')?identity.trim():'driver.demo@rentaldrive.test',signedInAt:new Date().toISOString()});setLoading(false);if(!ok){setError('Browser storage is unavailable. Allow local storage and try again.');return}notify('Driver demo session started.');navigate('/driver/overview',{replace:true})},300)}
  return <DemoAuthFrame eyebrow="SEPARATE DRIVER DEMO" title="Driver access." description="Use the demonstration form to preview assigned sample trips. This login does not verify a real driver identity." backTo="/login" backLabel="Choose another access">
    {error&&<div className="auth-alert auth-alert-error" role="alert"><span>!</span><p>{error}</p></div>}<form className="auth-form demo-auth-form" onSubmit={submit} noValidate><label className="auth-field"><span>Driver ID or email</span><div className="auth-input-wrap"><UserRound size={17}/><input value={identity} onChange={e=>setIdentity(e.target.value)} autoComplete="username" placeholder="driver.demo@rentaldrive.test"/></div></label><label className="auth-field"><span>Password</span><div className="auth-input-wrap"><LockKeyhole size={16}/><input value={password} onChange={e=>setPassword(e.target.value)} autoComplete="current-password" type={visible?'text':'password'} placeholder="At least 8 characters"/><button type="button" className="password-toggle" aria-label={visible?'Hide password':'Show password'} onClick={()=>setVisible(value=>!value)}>{visible?<EyeOff size={17}/>:<Eye size={17}/>}</button></div></label><button className="auth-submit" disabled={loading}>{loading?'Starting driver demo…':<>Open driver demo <ArrowRight size={16}/></>}</button></form><div className="demo-role-warning">Driver demo data contains only sample assigned trip information. Customer administration and admin pages are not available here.</div>
  </DemoAuthFrame>
}
