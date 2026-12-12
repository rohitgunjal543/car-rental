import { useEffect, useRef, useState } from 'react'

export function ScrollReveal({children,className='',delay=0,as:Tag='div'}) {
  const ref=useRef(null),[visible,setVisible]=useState(false)
  useEffect(()=>{
    if(window.matchMedia('(prefers-reduced-motion: reduce)').matches||!('IntersectionObserver' in window)){setVisible(true);return}
    const observer=new IntersectionObserver(([entry])=>{if(entry.isIntersecting){setVisible(true);observer.disconnect()}},{threshold:.12,rootMargin:'0px 0px -35px 0px'})
    if(ref.current)observer.observe(ref.current)
    return()=>observer.disconnect()
  },[])
  return <Tag ref={ref} className={`scroll-reveal ${visible?'is-visible':''} ${className}`} style={{'--reveal-delay':`${delay}ms`}}>{children}</Tag>
}

export function CountUp({value,format=value=>Math.round(value).toLocaleString('en-IN')}) {
  const ref=useRef(null),[count,setCount]=useState(0)
  useEffect(()=>{
    const target=Number(value)||0
    if(window.matchMedia('(prefers-reduced-motion: reduce)').matches||!('IntersectionObserver' in window)){setCount(target);return}
    let frame,started=false
    const observer=new IntersectionObserver(([entry])=>{
      if(!entry.isIntersecting||started)return
      started=true;const start=performance.now(),duration=900
      const tick=now=>{const progress=Math.min(1,(now-start)/duration);setCount(target*(1-Math.pow(1-progress,3)));if(progress<1)frame=requestAnimationFrame(tick)}
      frame=requestAnimationFrame(tick);observer.disconnect()
    },{threshold:.5})
    if(ref.current)observer.observe(ref.current)
    return()=>{observer.disconnect();cancelAnimationFrame(frame)}
  },[value])
  return <span ref={ref}>{format(count)}</span>
}
