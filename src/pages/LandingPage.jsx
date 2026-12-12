import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowDown, ArrowLeft, ArrowRight, BadgeIndianRupee, CalendarCheck2, CarFront, Check, ChevronDown, CircleHelp, Flag, Fuel, Heart, MapPin, Menu, Moon, MoveUpRight, ShieldCheck, Sparkles, Sun, UsersRound, X } from 'lucide-react'
import { vehicleCatalog,featureStories,sampleReviews,faqs,formatINR,depositFor } from '../data/demoVehicles'
import VehicleImage from '../components/VehicleImage.jsx'
import { CountUp,ScrollReveal } from '../components/ScrollReveal.jsx'

function JourneyFeatures() {
  const sectionRef=useRef(null),pinRef=useRef(null),viewportRef=useRef(null),trackRef=useRef(null),roadSvgRef=useRef(null),roadPathRef=useRef(null),carRef=useRef(null),wheelRefs=useRef([])
  useEffect(()=>{
    const section=sectionRef.current,pin=pinRef.current,viewport=viewportRef.current,track=trackRef.current,road=roadSvgRef.current,path=roadPathRef.current,car=carRef.current
    if(!section||!pin||!viewport||!track||!road||!path||!car)return
    const reduced=window.matchMedia('(prefers-reduced-motion: reduce)'),mobile=window.matchMedia('(max-width: 640px)')
    let frame=0,distance=0,enabled=false
    const clamp=value=>Math.max(0,Math.min(1,value))
    const draw=()=>{
      frame=0
      if(!enabled)return
      const progress=distance?clamp(-section.getBoundingClientRect().top/distance):0
      track.style.transform=`translate3d(${-progress*distance}px,0,0)`
      const total=path.getTotalLength(),step=Math.max(8,total*.002),point=path.getPointAtLength(total*progress)
      const ahead=path.getPointAtLength(Math.min(total,total*progress+step)),behind=path.getPointAtLength(Math.max(0,total*progress-step))
      const roadBox=road.getBoundingClientRect(),trackBox=track.getBoundingClientRect(),sx=roadBox.width/5000,sy=roadBox.height/400
      const x=roadBox.left-trackBox.left+point.x*sx,y=roadBox.top-trackBox.top+point.y*sy-14*(car.getBoundingClientRect().width/180)
      const angle=Math.atan2((ahead.y-behind.y)*sy,(ahead.x-behind.x)*sx)*180/Math.PI
      car.style.transform=`translate3d(${x}px,${y}px,0) translate(-50%,-50%) rotate(${angle}deg)`
      wheelRefs.current.forEach(wheel=>{if(wheel)wheel.style.transform=`rotate(${progress*5040}deg)`})
      const storyOffset=.55
      const storyPosition=progress*(featureStories.length-1+storyOffset)-storyOffset,activeIndex=Math.round(storyPosition)
      let nearestStopDistance=1
      track.querySelectorAll('[data-journey-panel]').forEach((panel,index)=>{
        const distanceToStop=Math.abs(index-storyPosition)
        nearestStopDistance=Math.min(nearestStopDistance,distanceToStop)
        const approach=activeIndex===index?clamp((.5-distanceToStop)/.36):0
        const reveal=approach*approach*(3-2*approach)
        panel.classList.toggle('is-current',reveal>.005)
        panel.style.setProperty('--detail-reveal',reveal.toFixed(3))
        panel.style.setProperty('--detail-blur',`${((1-reveal)*5).toFixed(2)}px`)
        panel.style.setProperty('--panel-lift',`${(1-reveal)*9}px`)
      })
      const headlight=clamp((.5-nearestStopDistance)/.25)
      car.style.setProperty('--headlight-glow',headlight.toFixed(3))
      car.classList.toggle('is-illuminating',headlight>.01)
    }
    const schedule=()=>{if(!frame)frame=requestAnimationFrame(draw)}
    const measure=()=>{
      enabled=!reduced.matches&&!mobile.matches
      if(!enabled){section.dataset.pinned='false';section.style.height='';pin.style.height='';track.style.transform='';car.style.display='none';if(!reduced.matches&&'IntersectionObserver' in window){track.querySelectorAll('[data-journey-panel]').forEach(panel=>fallbackObserver.observe(panel))}return}
      section.dataset.pinned='true';car.style.display='block';pin.style.height=`${window.innerHeight}px`
      distance=Math.max(0,track.scrollWidth-viewport.clientWidth)
      section.style.height=`${window.innerHeight+distance}px`
      schedule()
    }
    const observer=new ResizeObserver(measure)
    const fallbackObserver=new IntersectionObserver(entries=>entries.forEach(entry=>entry.target.classList.toggle('is-current',entry.isIntersecting)),{threshold:.35,rootMargin:'-12% 0px -18% 0px'})
    observer.observe(viewport);observer.observe(track)
    reduced.addEventListener?.('change',measure);mobile.addEventListener?.('change',measure)
    window.addEventListener('scroll',schedule,{passive:true});window.addEventListener('resize',measure)
    measure()
    return()=>{cancelAnimationFrame(frame);observer.disconnect();fallbackObserver.disconnect();window.removeEventListener('scroll',schedule);window.removeEventListener('resize',measure);reduced.removeEventListener?.('change',measure);mobile.removeEventListener?.('change',measure)}
  },[])
  return <section className="journey-section journey-pinned" id="journey" ref={sectionRef} data-pinned="pending">
    <div className="journey-pin" ref={pinRef}>
      <div className="journey-heading"><div className="journey-heading-title"><div className="landing-eyebrow"><span/> A BETTER WAY TO GET THERE</div><h2>Every detail.<br/><em>A better journey.</em></h2></div><div className="journey-heading-note"><span>01&#8212;05 <i/> THE RENTAL DRIVE EXPERIENCE</span><p>From exploring a sample vehicle to reviewing a local demo booking, each step is laid out clearly so you can see how the journey fits together.</p></div></div>
      <div className="journey-viewport" ref={viewportRef}>
        <div className="journey-track" ref={trackRef}>
          {featureStories.map((story,index)=><article className={`journey-feature journey-story-${index} ${index%2?'feature-reverse':''}`} data-journey-panel data-story-index={index} key={story.number}>
            <div className="journey-copy"><span className="journey-eyebrow">{story.number} / 05 Â· {story.eyebrow}</span><h3>{story.title}</h3><p>{story.text}</p><small>{story.note}</small>{index===0&&<Link className="journey-link" to="/cars">Explore the sample fleet <MoveUpRight size={15}/></Link>}{index===2&&<Link className="journey-link" to="/login">Start a demo journey <MoveUpRight size={15}/></Link>}</div>
          </article>)}
          <svg className="journey-road" ref={roadSvgRef} viewBox="0 0 5000 400" preserveAspectRatio="none" aria-hidden="true"><path className="journey-road-edge" d="M80 218 C440 218 475 105 920 105 S1420 300 1900 300 S2450 115 2900 115 S3400 285 3900 285 S4480 150 4920 150"/><path className="journey-road-asphalt" d="M80 218 C440 218 475 105 920 105 S1420 300 1900 300 S2450 115 2900 115 S3400 285 3900 285 S4480 150 4920 150"/><path className="journey-road-center" ref={roadPathRef} d="M80 218 C440 218 475 105 920 105 S1420 300 1900 300 S2450 115 2900 115 S3400 285 3900 285 S4480 150 4920 150"/></svg>
          <svg className="journey-vintage-car" ref={carRef} viewBox="0 0 180 110" role="img" aria-label="Burgundy vintage car travelling along the road">
            <defs><linearGradient id="journey-beam" x1="0" y1="0" x2="1" y2="0"><stop stopColor="#ffe9a6" stopOpacity=".54"/><stop offset="1" stopColor="#ffe9a6" stopOpacity="0"/></linearGradient><linearGradient id="journey-car-paint" x1="0" y1="0" x2="0" y2="1"><stop stopColor="#b85a69"/><stop offset=".36" stopColor="#762d45"/><stop offset="1" stopColor="#3e1f2a"/></linearGradient></defs>
            <g className="journey-headlight-beams"><path d="m164 47 120-34v82L164 61Z" fill="url(#journey-beam)"/><path d="m164 59 120 4" fill="none" stroke="#ffe9a6" strokeWidth="1" opacity=".55"/></g>
            <g transform="translate(180 0) scale(-1 1)"><ellipse cx="90" cy="84" rx="76" ry="8" fill="#211d1c66"/><path d="M16 67 21 54q2-6 10-8l19-4 16-18q5-6 15-6h34q10 0 17 8l14 16 17 6q7 3 8 10l1 9H16Z" fill="url(#journey-car-paint)" stroke="#3b2028" strokeWidth="2"/><path d="m55 41 15-16q3-3 9-3h12v19Zm43-19h15q6 0 11 6l11 13H98Z" fill="#40535a" stroke="#c4b6a5" strokeWidth="1.5"/><path d="M23 55h14m111 0h13" stroke="#fff0c9" strokeWidth="4" strokeLinecap="round"/><path d="M42 68h100" stroke="#bd8a62" strokeWidth="2"/><path d="m44 48 3-5m89 5 3-5m-86 11v9m39-9v9" stroke="#e4bfa8" strokeWidth="1.5" opacity=".7"/><g ref={node=>{wheelRefs.current[0]=node}} className="journey-car-wheel"><circle cx="49" cy="69" r="16" fill="#252426" stroke="#eadbca" strokeWidth="3"/><circle cx="49" cy="69" r="9" fill="#bd8a62"/><path d="M49 61v16m-8-8h16m-14-6 12 12m0-12L43 75" stroke="#f5eadc" strokeWidth="2"/></g><g ref={node=>{wheelRefs.current[1]=node}} className="journey-car-wheel"><circle cx="139" cy="69" r="16" fill="#252426" stroke="#eadbca" strokeWidth="3"/><circle cx="139" cy="69" r="9" fill="#bd8a62"/><path d="M139 61v16m-8-8h16m-14-6 12 12m0-12-12 12" stroke="#f5eadc" strokeWidth="2"/></g></g>
            <circle cx="165" cy="50" r="4.5" fill="#fff0b8" stroke="#fff" strokeWidth="1"/><circle cx="165" cy="60" r="3.5" fill="#df746a"/>
          </svg>
        </div>
      </div>
      <div className="journey-disclaimer"><ShieldCheck size={16}/><span>Vehicle checks, inventory, deposits, and payment processing are not connected to live services in this portfolio demo.</span></div>
    </div>
  </section>
}

function HowItWorks() {
  const sectionRef=useRef(null),pathRef=useRef(null),mobileLineRef=useRef(null)
  const creta=vehicleCatalog.find(car=>car.id==='creta'),days=3,rental=creta.dailyRate*days,additional=300,tax=Math.round((rental+additional)*.05),deposit=depositFor(creta)
  useEffect(()=>{
    const section=sectionRef.current
    if(!section)return
    const reduced=window.matchMedia('(prefers-reduced-motion: reduce)').matches
    let frame=0
    const update=()=>{cancelAnimationFrame(frame);frame=requestAnimationFrame(()=>{
      const box=section.getBoundingClientRect(),top=window.scrollY+box.top
      const progress=reduced?1:Math.max(0,Math.min(1,(window.scrollY+window.innerHeight*.8-top)/(box.height*.92)))
      if(pathRef.current)pathRef.current.style.strokeDashoffset=String(1-progress)
      if(mobileLineRef.current)mobileLineRef.current.style.transform=`scaleY(${progress})`
    })}
    update();window.addEventListener('scroll',update,{passive:true});window.addEventListener('resize',update)
    let observer
    if(!reduced&&'IntersectionObserver' in window){
      observer=new IntersectionObserver(entries=>entries.forEach(entry=>{if(entry.isIntersecting)entry.target.classList.add('is-active')}),{threshold:.2,rootMargin:'0px 0px -8% 0px'})
      section.querySelectorAll('[data-process-step]').forEach(step=>observer.observe(step))
    }else section.querySelectorAll('[data-process-step]').forEach(step=>step.classList.add('is-active'))
    return()=>{cancelAnimationFrame(frame);window.removeEventListener('scroll',update);window.removeEventListener('resize',update);observer?.disconnect()}
  },[])

  const steps=[
    {number:'01',eyebrow:'DISCOVER YOUR DRIVE',title:'Start with the right vehicle.',text:'Explore the sample fleet, compare categories and find a vehicle that fits your plans.',image:'/vehicles/swift.webp',alt:'Maruti Suzuki Swift sample vehicle',visual:'discovery'},
    {number:'02',eyebrow:'PLAN YOUR JOURNEY',title:'Choose when and where.',text:'Set your pickup location, dates and preferred rental duration in the demo booking flow.',image:'/vehicles/punch.jpeg',alt:'Tata Punch sample vehicle',visual:'calendar'},
    {number:'03',eyebrow:'KNOW YOUR PRICE',title:'See each amount clearly.',text:'Review rental charges, additional costs, estimated taxes and the refundable deposit as separate items.',image:'/vehicles/creta.jpg',alt:'Hyundai Creta sample vehicle',visual:'price'},
    {number:'04',eyebrow:'READY TO GO',title:'Keep the trip details close.',text:'Save a local demo booking and review its pickup details and reference before your imagined drive.',image:'/vehicles/luxury.jpg',alt:'Premium vehicle on the road, illustrative demo image',visual:'confirm'},
  ]

  return <section className="process-section" id="how-it-works" ref={sectionRef}>
    <div className="process-heading"><div><div className="landing-eyebrow"><span/> FOUR CLEAR MILESTONES</div><h2>From the first click<br/>to <em>the open road.</em></h2></div><div><p>A clearer way to plan your next journey, without the usual complications.</p><span className="process-demo-tag"><i/> DEMO BOOKING FLOW</span></div></div>
    <div className="process-track">
      <svg className="process-route-svg" viewBox="0 0 1000 1600" preserveAspectRatio="none" aria-hidden="true"><path className="process-road-edge" d="M500 0 C720 80 720 120 500 200 C280 280 280 320 500 400 C720 480 720 520 500 600 C280 680 280 720 500 800 C720 880 720 920 500 1000 C280 1080 280 1120 500 1200 C720 1280 720 1320 500 1400 C280 1480 280 1520 500 1600"/><path className="process-road-asphalt" d="M500 0 C720 80 720 120 500 200 C280 280 280 320 500 400 C720 480 720 520 500 600 C280 680 280 720 500 800 C720 880 720 920 500 1000 C280 1080 280 1120 500 1200 C720 1280 720 1320 500 1400 C280 1480 280 1520 500 1600"/><path className="process-route-progress" ref={pathRef} pathLength="1" d="M500 0 C720 80 720 120 500 200 C280 280 280 320 500 400 C720 480 720 520 500 600 C280 680 280 720 500 800 C720 880 720 920 500 1000 C280 1080 280 1120 500 1200 C720 1280 720 1320 500 1400 C280 1480 280 1520 500 1600"/><path className="process-road-center" d="M500 0 C720 80 720 120 500 200 C280 280 280 320 500 400 C720 480 720 520 500 600 C280 680 280 720 500 800 C720 880 720 920 500 1000 C280 1080 280 1120 500 1200 C720 1280 720 1320 500 1400 C280 1480 280 1520 500 1600"/></svg>
      <div className="process-mobile-route"><i ref={mobileLineRef}/></div>
      {steps.map((step,index)=><div className={`process-step-shell process-shell-${step.visual}`} data-process-step data-step-number={step.number} key={step.number}>
        <div className={`process-waypoint process-waypoint-${step.number}`} aria-label={`Milestone ${step.number}`}><Flag size={19}/><span>{step.number}</span></div>
        <ScrollReveal as="article" className={`process-stage process-stage-${step.visual} ${index%2?'process-stage-reverse':''}`} delay={index*80}>
          <div className={`process-visual process-visual-${step.visual}`}><img src={step.image} alt={step.alt} loading="lazy"/><span className="process-photo-caption">{step.visual==='confirm'?'ILLUSTRATIVE ROAD IMAGE':'SAMPLE VEHICLE PHOTO'}</span>
            {step.visual==='discovery'&&<div className="process-ui discovery-ui"><span>YOUR PICKUP CITY</span><b><MapPin size={14}/> Bengaluru</b><small>10 sample vehicles <i/> 6 sample locations</small></div>}
            {step.visual==='calendar'&&<div className="process-ui calendar-ui"><div><span>PLAN A SAMPLE TRIP</span><b>December 2026 <ChevronDown size={13}/></b></div><div className="calendar-week"><i>M</i><i>T</i><i>W</i><i>T</i><i>F</i><i>S</i><i>S</i></div><div className="calendar-days">{['14','15','16','17','18','19','20','21','22','23','24','25','26','27'].map((date,index)=><i key={date} className={index===4||index===7?'selected':''}>{date}</i>)}</div><small><span/> Pickup 18 Dec <span/> Return 21 Dec</small></div>}
            {step.visual==='price'&&<div className="process-ui price-ui"><span>HYUNDAI CRETA <i/> 3 DAYS Â· SAMPLE</span><div><small>Rental subtotal</small><b>{formatINR(rental)}</b></div><div><small>Additional charges</small><b>{formatINR(additional)}</b></div><div><small>Estimated tax</small><b>{formatINR(tax)}</b></div><div className="price-deposit"><small>Refundable deposit</small><b>{formatINR(deposit)}</b></div><div className="price-total"><small>Total payable Â· demo</small><b>{formatINR(rental+additional+tax+deposit)}</b></div><em>Illustrative amounts Â· no payment</em></div>}
            {step.visual==='confirm'&&<div className="process-ui confirmation-ui"><span className="confirm-check"><Check size={17}/></span><span>DEMO BOOKING SAVED</span><b>Youâ€™re ready to go.</b><small>REFERENCE <strong>RD-DEMO-4821</strong></small><em>Local preview Â· not a real reservation</em></div>}
          </div>
          <div className="process-copy"><span className="process-step-word">STEP {step.number}</span><span className="process-eyebrow">{step.eyebrow}</span><h3>{step.title}</h3><p>{step.text}</p>{index===0&&<Link to="/cars" className="process-link">Explore sample vehicles <ArrowRight size={15}/></Link>}{index===3&&<small className="process-demo-disclaimer">No real vehicle is reserved and no payment is processed.</small>}</div>
        </ScrollReveal>
      </div>)}
    </div>
  </section>
}

function Footer() {
  const policies=[['Terms','/policies/terms'],['Privacy','/policies/privacy'],['Cancellation','/policies/cancellation'],['Refunds','/policies/refunds'],['Security deposit','/policies/security-deposit']]
  return <footer className="drive-footer"><div className="footer-main"><div className="footer-about"><Link to="/" className="drive-brand"><span className="brand-mark"><CarFront size={18}/></span><span>RENTAL <b>DRIVE</b></span></Link><p>A polished vehicle-rental portfolio demonstration. Sample rates and booking records are illustrative only.</p><small>Contact details are not configured.</small></div><div><b>Explore</b><Link to="/cars">Popular cars</Link><a href="/#journey">The journey</a><a href="/#how-it-works">How it works</a><Link to="/login">Customer login</Link><Link to="/admin/login">Admin login</Link><Link to="/driver/login">Driver demo</Link></div><div><b>Policies</b>{policies.map(([label,path])=><Link key={path} to={path}>{label}</Link>)}</div><div><b>Follow the drive</b><span className="footer-socials"><span>Instagram</span><span>Facebook</span><span>LinkedIn</span></span><small>Social profiles are not configured.</small></div></div><div className="footer-bottom"><span>Â© {new Date().getFullYear()} Rental Drive Â· Portfolio demo</span><span>Sample data Â· No real booking or payment</span></div></footer>
}

function PopularVehicleCard({car,index}) {
  const cardRef=useRef(null)
  const handlePointerMove=event=>{
    if(!window.matchMedia('(hover: hover) and (pointer: fine)').matches)return
    const card=cardRef.current
    if(!card)return
    const bounds=card.getBoundingClientRect()
    const x=(event.clientX-bounds.left)/bounds.width-.5
    const y=(event.clientY-bounds.top)/bounds.height-.5
    card.style.setProperty('--card-tilt-x',`${(y*-3.2).toFixed(2)}deg`)
    card.style.setProperty('--card-tilt-y',`${(x*3.2).toFixed(2)}deg`)
  }
  const resetPointer=()=>{
    const card=cardRef.current
    if(!card)return
    card.style.setProperty('--card-tilt-x','0deg')
    card.style.setProperty('--card-tilt-y','0deg')
  }
  return <ScrollReveal className="popular-card-reveal" delay={index*95}>
    <article ref={cardRef} className="popular-card" onPointerMove={handlePointerMove} onPointerLeave={resetPointer}>
      <Link to={`/cars/${car.id}`} className="popular-image">
        <VehicleImage vehicle={{vehical_name:car.name,preview_category:car.categoryKey}} className="popular-photo"/>
        <span className="popular-index">0{index+1}</span><span className="photo-type">CATEGORY IMAGE</span>
      </Link>
      <div className="popular-info">
        <div className="popular-meta"><span>{car.category}</span></div>
        <h3>{car.name}</h3>
        <div className="popular-specs"><span><Fuel size={13}/>{car.fuel}</span><span><UsersRound size={13}/>{car.seats} seats</span><span>{car.transmission}</span></div>
        <div className="popular-card-bottom"><span><b>{formatINR(car.dailyRate)}</b> / day</span><Link to={`/cars/${car.id}`} aria-label={`View ${car.name}`}><ArrowRight size={16}/></Link></div>
      </div>
    </article>
  </ScrollReveal>
}

function LandingIntro() {
  const [visible,setVisible]=useState(()=>{
    try{return !sessionStorage.getItem('rental-drive-intro-seen')&&!window.matchMedia('(prefers-reduced-motion: reduce)').matches}
    catch{return false}
  })
  const [leaving,setLeaving]=useState(false)
  useEffect(()=>{
    if(!visible)return
    try{sessionStorage.setItem('rental-drive-intro-seen','1')}catch{}
    const exitTimer=window.setTimeout(()=>setLeaving(true),1750)
    const hideTimer=window.setTimeout(()=>setVisible(false),2220)
    return()=>{window.clearTimeout(exitTimer);window.clearTimeout(hideTimer)}
  },[visible])
  if(!visible)return null
  const skip=()=>{setLeaving(true);window.setTimeout(()=>setVisible(false),450)}
  return <div className={`landing-intro ${leaving?'is-leaving':''}`} aria-label="Welcome to Rental Drive">
    <div className="landing-intro-card">
      <div className="landing-intro-copy">
        <div className="landing-intro-brand"><span><CarFront size={19}/></span> RENTAL <b>DRIVE</b></div>
        <div className="landing-intro-kicker"><i/> YOUR NEXT JOURNEY STARTS HERE</div>
        <h2>Take the scenic route<br/>to <em>somewhere new.</em></h2>
        <p>Find the right car for the plans worth making.</p>
        <div className="landing-intro-route"><span>01</span><i/><span>CHOOSE&nbsp; Â· &nbsp;PLAN&nbsp; Â· &nbsp;DRIVE</span></div>
      </div>
      <div className="landing-intro-visual"><img src="/vehicles/vintage-hero.jpg" alt="Burgundy vintage car on a quiet city street"/><div><span>RENTAL DRIVE <i/> VINTAGE COLLECTION</span><b>A little more room<br/>for the open road.</b></div></div>
    </div>
    <button className="landing-intro-skip" onClick={skip}>Skip intro <ArrowRight size={14}/></button>
  </div>
}

export default function LandingPage({dark,toggle}) {
  const [mobileOpen,setMobileOpen]=useState(false),[reviewIndex,setReviewIndex]=useState(0),[reviewPaused,setReviewPaused]=useState(false),[faqIndex,setFaqIndex]=useState(0)
  useEffect(()=>{
    if(reviewPaused||window.matchMedia('(prefers-reduced-motion: reduce)').matches)return
    const timer=window.setInterval(()=>setReviewIndex(index=>(index+1)%sampleReviews.length),6200)
    return ()=>window.clearInterval(timer)
  },[reviewPaused])
  
  const popular=['swift','creta','punch','i10-nios','seltos','innova-crysta'].map(id=>vehicleCatalog.find(car=>car.id===id))
  return <><LandingIntro/><main className="showcase-page">
    <header className="showcase-nav"><Link to="/" className="drive-brand"><span className="brand-mark"><CarFront size={19}/></span><span>RENTAL <b>DRIVE</b></span></Link><nav className={mobileOpen?'showcase-nav-links is-open':'showcase-nav-links'}><a href="#popular" onClick={()=>setMobileOpen(false)}>Cars</a><a href="#journey" onClick={()=>setMobileOpen(false)}>Our approach</a><a href="#how-it-works" onClick={()=>setMobileOpen(false)}>How it works</a><a href="#faq" onClick={()=>setMobileOpen(false)}>FAQs</a></nav><div className="showcase-actions"><button className="icon-btn" onClick={toggle} aria-label={`Switch to ${dark?'light':'dark'} theme`}>{dark?<Sun size={17}/>:<Moon size={17}/>}</button><Link className="showcase-login" to="/login">Login <ArrowRight size={14}/></Link></div><button className="showcase-menu" aria-label={mobileOpen?'Close menu':'Open menu'} onClick={()=>setMobileOpen(value=>!value)}>{mobileOpen?<X size={20}/>:<Menu size={20}/>}</button></header>
    <section className="showcase-hero"><div className="hero-grain"/><div className="hero-drive-art" aria-hidden="true"><svg viewBox="0 0 1600 840" preserveAspectRatio="none"><path id="hero-drive-route-main" className="hero-drive-route" d="M-80 470C-15 510 165 430 350 350S640 500 820 625 1090 470 1260 365 1450 330 1680 455"/><path className="hero-drive-dashes" d="M-80 470C-15 510 165 430 350 350S640 500 820 625 1090 470 1260 365 1450 330 1680 455"/><g className="hero-drive-car"><animateMotion className="hero-drive-motion" dur="38s" repeatCount="indefinite" rotate="auto"><mpath href="#hero-drive-route-main"/></animateMotion><path d="M-21 5h42l-3-5h-7l-6-7h-15l-6 7h-3z"/><circle cx="-11" cy="6" r="3.3"/><circle cx="12" cy="6" r="3.3"/></g></svg></div><div className="showcase-hero-copy"><div className="landing-eyebrow hero-intro-kicker"><span/> THE DRIVE IS YOURS</div><h1 className="hero-intro-title">Take the scenic route<br/>to <em>somewhere new.</em></h1><p className="hero-intro-description">Find a car that suits the plan, see an honest demo price breakdown, and shape your next drive at your own pace.</p><div className="hero-buttons hero-intro-actions"><Link className="hero-cta" to="/cars">Discover the fleet <ArrowRight size={16}/></Link><a className="hero-text-link" href="#journey">See how it works <ArrowDown size={15}/></a></div><div className="hero-trust-note hero-intro-proof"><Sparkles size={15}/><span>Ten Indian-market sample vehicles</span><i/><span>Illustrative rates, clearly labelled</span></div></div><div className="showcase-hero-art"><div className="hero-car-stage"><div className="hero-stage-orbit hero-stage-orbit-one"/><div className="hero-stage-orbit hero-stage-orbit-two"/><div className="hero-car-caption"><span>RENTAL DRIVE <i/> VINTAGE COLLECTION</span><b>A classic for the open road.</b></div><div className="hero-vintage-photo-frame"><img className="hero-vintage-photo" src="/vehicles/vintage-hero.jpg" alt="Burgundy vintage car photographed in warm evening light" fetchPriority="high"/></div></div></div><a className="hero-scroll-cue" href="#popular"><span>SCROLL TO EXPLORE</span><i><ArrowDown size={14}/></i></a></section><section className="popular-section page-gutter" id="popular"><div className="section-heading"><div><div className="landing-eyebrow"><span/> A FEW GOOD MILES</div><h2>Popular cars, <em>sampled.</em></h2><p>Illustrative daily rates and representative category imagery.</p></div><Link to="/cars" className="underlined-link">Browse all 10 cars <ArrowRight size={15}/></Link></div><div className="popular-grid">{popular.map((car,index)=><PopularVehicleCard key={car.id} car={car} index={index}/>)}</div><div className="sample-rates-note"><BadgeIndianRupee size={16}/><span>Rates, specifications, and availability are illustrative sample data, not live quotations or inventory.</span></div></section>

    <JourneyFeatures/>

    <section className="why-section page-gutter"><div className="why-route-art" aria-hidden="true"><svg viewBox="0 0 800 500" preserveAspectRatio="none"><path className="why-route-wide" d="M-30 325C145 220 210 115 330 151S490 363 584 318 658 112 845 92"/><path className="why-route-center" d="M-30 325C145 220 210 115 330 151S490 363 584 318 658 112 845 92"/></svg></div><div className="why-intro"><div className="landing-eyebrow"><span/> DESIGNED AROUND THE DRIVE</div><div className="why-intro-index"><b>01 â€” 04</b><i/> THE DETAILS THAT MAKE A DIFFERENCE</div><h2>Small details.<br/><em>Much better journeys.</em></h2><p>A calmer rental experience starts with clear choices. This portfolio demo shows the kind of details a customer should be able to compare up front.</p><Link to="/login" className="underlined-link">Choose how to continue <ArrowRight size={15}/></Link></div><div className="why-benefits">{[[MapPin,'Wide choice','Browse ten illustrative Indian-market vehicles across six sample pickup cities.'],[BadgeIndianRupee,'Clear estimates','Review the rental amount, added charges, taxes, and deposit as distinct values.'],[CalendarCheck2,'Flexible planning','Adjust pickup and return details and see the rental duration update.'],[UsersRound,'Made for your group','Compare seats, luggage, fuel, and transmission at a glance.']].map(([Icon,title,copy],index)=><ScrollReveal className="why-benefit" key={title} delay={index*70}><span className="why-icon"><Icon size={18}/></span><div><h3>{title}</h3><p>{copy}</p></div><span className="why-n">0{index+1}</span></ScrollReveal>)}</div></section>

    <HowItWorks/>

    <section className="reviews-section page-gutter review-showcase"><div className="review-road-art" aria-hidden="true"><svg viewBox="0 0 1440 560" preserveAspectRatio="none"><path className="review-road-edge" d="M-80 478C152 405 167 160 408 168S642 480 828 414 1063 95 1258 182 1426 403 1520 337"/><path className="review-road-center" d="M-80 478C152 405 167 160 408 168S642 480 828 414 1063 95 1258 182 1426 403 1520 337"/><path className="review-road-edge review-road-edge-two" d="M-80 510C152 437 167 192 408 200S642 512 828 446 1063 127 1258 214 1426 435 1520 369"/><path className="review-road-center review-road-center-two" d="M-80 510C152 437 167 192 408 200S642 512 828 446 1063 127 1258 214 1426 435 1520 369"/></svg></div><div className="reviews-heading"><div className="landing-eyebrow"><span/> KIND WORDS, FOR DEMO ONLY</div><h2>How the drive <em>could feel.</em></h2><p>These sample reviews are fictional and are not verified customer testimonials.</p><span className="review-count" aria-label={`Review ${reviewIndex+1} of ${sampleReviews.length}`}><b>{String(reviewIndex+1).padStart(2,'0')}</b><i>/</i>{String(sampleReviews.length).padStart(2,'0')}</span></div><div className="review-stage" aria-live="polite" onMouseEnter={()=>setReviewPaused(true)} onMouseLeave={()=>setReviewPaused(false)} onFocusCapture={()=>setReviewPaused(true)} onBlurCapture={event=>{if(!event.currentTarget.contains(event.relatedTarget))setReviewPaused(false)}}><div className="review-stack" aria-label="Sample customer review carousel">{[-1,0,1].map((offset)=>{const index=(reviewIndex+offset+sampleReviews.length)%sampleReviews.length;const item=sampleReviews[index];return <article key={item.initials} role={offset===0?undefined:'button'} tabIndex={offset===0?undefined:0} aria-label={offset===0?undefined:`Show ${item.name}'s sample review`} onClick={offset===0?undefined:()=>setReviewIndex(index)} onKeyDown={event=>{if(offset!==0&&(event.key==='Enter'||event.key===' ')){event.preventDefault();setReviewIndex(index)}}} className={`review-card review-stack-card ${offset===0?'is-active':offset<0?'is-previous':'is-next'}`}><div className="review-card-topline"><span className="review-quote-mark">“</span><span className="review-card-kicker">A RENTAL DRIVE NOTE</span><span className="review-stars" aria-label={`${item.rating} out of 5 stars`}>{Array.from({length:5},(_,star)=><span key={star} className={star<item.rating?'filled':''}>★</span>)}</span></div><p>{item.text}</p><div className="review-author"><span className="review-avatar">{item.initials}</span><span><b>{item.name}</b><small>Sample reviewer · {item.vehicle}</small></span><span className="review-sample-label">DEMO REVIEW</span></div><div className="review-card-foot"><span>URBAN PREMIUM · SAMPLE EXPERIENCE</span><i>RD</i></div></article>})}</div><div className="review-dots">{sampleReviews.map((item,index)=><button key={item.initials} aria-label={`Show sample review ${index+1}`} aria-current={reviewIndex===index?'true':undefined} className={reviewIndex===index?'active':''} onClick={()=>setReviewIndex(index)}/>)}</div></div></section>    <section className="faq-section page-gutter" id="faq"><div className="faq-intro"><div className="landing-eyebrow"><span/> GOOD TO KNOW</div><h2>Questions before<br/><em>the first mile?</em></h2><p>These answers describe the demonstration workflow. They are not rental terms or legal advice.</p><div className="faq-icon"><CircleHelp size={21}/></div></div><div className="faq-list">{faqs.map(([question,answer],index)=><article className={`faq-item ${faqIndex===index?'is-open':''}`} key={question}><button aria-expanded={faqIndex===index} onClick={()=>setFaqIndex(faqIndex===index?-1:index)}><span>{question}</span><ChevronDown size={17}/></button><div className="faq-answer"><div><p>{answer}</p></div></div></article>)}</div></section>

    <section className="closing-cta"><div className="cta-route-art" aria-hidden="true"><svg viewBox="0 0 1440 360" preserveAspectRatio="none"><path id="closing-drive-route" className="cta-route-guide" d="M-60 292C110 257 183 276 327 245S550 190 708 229 946 302 1108 250 1320 206 1500 244"/><path className="cta-route-dashes" d="M-60 292C110 257 183 276 327 245S550 190 708 229 946 302 1108 250 1320 206 1500 244"/><g className="cta-moving-car"><animateMotion dur="26s" repeatCount="indefinite" rotate="auto"><mpath href="#closing-drive-route"/></animateMotion><path d="M-21 5h42l-3-5h-7l-6-7h-15l-6 7h-3z"/><circle cx="-11" cy="6" r="3.3"/><circle cx="12" cy="6" r="3.3"/></g></svg></div><div className="cta-flourish"/><div className="landing-eyebrow"><span/> YOUR NEXT DRIVE STARTS HERE</div><h2>Make a little room<br/>for <em>somewhere new.</em></h2><p>Explore the sample fleet, create a local demo account, and try a full booking journey.</p><div className="cta-buttons"><Link className="cta-light-button" to="/cars">Explore sample cars <ArrowRight size={16}/></Link><Link className="cta-outline-button" to="/login">Choose a login <ArrowRight size={16}/></Link></div><small>Demo mode Â· no real reservation, payment, or identity verification.</small></section>
    <Footer/>
  </main></>
}
