import { useEffect, useRef } from 'react'

function AlloyWheel() {
  return <svg className="alloy-wheel-art" viewBox="0 0 120 120" aria-hidden="true">
    <defs>
      <radialGradient id="tyre" cx="34%" cy="25%" r="78%"><stop offset="0" stopColor="#555b60"/><stop offset=".42" stopColor="#24292d"/><stop offset=".8" stopColor="#101315"/><stop offset="1" stopColor="#050607"/></radialGradient>
      <radialGradient id="rimFace" cx="30%" cy="23%" r="82%"><stop offset="0" stopColor="#fff"/><stop offset=".2" stopColor="#e8ecee"/><stop offset=".48" stopColor="#9da4a8"/><stop offset=".7" stopColor="#4f565b"/><stop offset=".84" stopColor="#c4c9cb"/><stop offset="1" stopColor="#5b6267"/></radialGradient>
      <linearGradient id="spokeMetal" x1="0" y1="0" x2="1" y2=".15"><stop stopColor="#343a3e"/><stop offset=".2" stopColor="#f9fbfb"/><stop offset=".43" stopColor="#969da1"/><stop offset=".66" stopColor="#fff"/><stop offset=".82" stopColor="#858c91"/><stop offset="1" stopColor="#343a3e"/></linearGradient>
      <linearGradient id="spokeEdge" x1="0" y1="0" x2="1" y2="0"><stop stopColor="#171b1e"/><stop offset=".4" stopColor="#f8faf9"/><stop offset=".58" stopColor="#8f969a"/><stop offset="1" stopColor="#202427"/></linearGradient>
      <radialGradient id="hub" cx="30%" cy="25%" r="80%"><stop stopColor="#fff"/><stop offset=".35" stopColor="#aeb4b7"/><stop offset=".7" stopColor="#555d62"/><stop offset="1" stopColor="#202529"/></radialGradient>
      <filter id="wheelShadow" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="2.2"/></filter>
    </defs>
    <ellipse cx="61" cy="63" rx="53" ry="54" fill="#000" opacity=".42" filter="url(#wheelShadow)"/>
    <circle cx="60" cy="60" r="57" fill="url(#tyre)" stroke="#050607" strokeWidth="2"/>
    <circle cx="60" cy="60" r="51.5" fill="none" stroke="#697176" strokeWidth=".65" opacity=".65"/>
    <circle cx="60" cy="60" r="48.5" fill="none" stroke="#0b0e10" strokeWidth="2.3"/>
    <circle cx="60" cy="60" r="45.7" fill="url(#rimFace)" stroke="#e8ebec" strokeWidth="1.1"/>
    <circle cx="60" cy="60" r="42.4" fill="#242a2e" stroke="#777f84" strokeWidth="1.2"/>
    <g transform="translate(60 60)">
      {Array.from({ length: 10 }, (_, index) => <g key={index} transform={`rotate(${index * 36})`}>
        <path d="M-3.3 -41 L-1.1 -27 L-8.1 -11.8 L-13 -13.1 L-5.9 -29.4 L-7.2 -40.2 Z" fill="url(#spokeMetal)" stroke="#252b2f" strokeWidth=".75"/>
        <path d="M3.3 -41 L7.2 -40.2 L5.9 -29.4 L13 -13.1 L8.1 -11.8 L1.1 -27 Z" fill="url(#spokeEdge)" stroke="#edf0f1" strokeWidth=".55"/>
        <path d="M-4.4 -37.3 L-2.8 -28.3" fill="none" stroke="#fff" strokeWidth=".7" opacity=".82"/>
        <path d="M5 -37.3 L3.5 -29" fill="none" stroke="#343a3e" strokeWidth=".65"/>
      </g>)}
    </g>
    <circle cx="60" cy="60" r="17.2" fill="#181d20" stroke="#d4d8da" strokeWidth="1.3"/>
    <circle cx="60" cy="60" r="13.8" fill="url(#hub)" stroke="#343a3e" strokeWidth=".8"/>
    <circle cx="60" cy="60" r="8" fill="#4b252f" stroke="#eee7e2" strokeWidth=".9"/>
    <path d="M56 59.5h8M60 55.5v8" stroke="#ead8d0" strokeWidth="1" opacity=".85"/>
    {Array.from({ length: 5 }, (_, index) => <g key={index} transform={`rotate(${index * 72} 60 60)`}><circle cx="60" cy="42.4" r="1.55" fill="#d8dcde" stroke="#30363a" strokeWidth=".6"/><circle cx="60" cy="42.4" r=".55" fill="#555d62"/></g>)}
    <circle cx="60" cy="60" r="46.2" fill="none" stroke="#762d45" strokeWidth=".6" opacity=".68"/>
    <path d="M29 33 A39 39 0 0 1 67 20" fill="none" stroke="#fff" strokeWidth="1.3" strokeLinecap="round" opacity=".72"/>
    <path d="M89 84 A39 39 0 0 1 65 99" fill="none" stroke="#bd8a62" strokeWidth=".8" strokeLinecap="round" opacity=".72"/>
  </svg>
}

export default function ScrollWheelIndicator() {
  const wheelRef = useRef(null)

  useEffect(() => {
    const wheel = wheelRef.current
    if (!wheel) return undefined

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)')
    let frame = 0
    let previousY = window.scrollY
    let rotation = 0

    const update = () => {
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(() => {
        const scrollRange = Math.max(0, document.documentElement.scrollHeight - window.innerHeight)
        const progress = scrollRange === 0 ? 0 : Math.min(1, Math.max(0, window.scrollY / scrollRange))
        const delta = window.scrollY - previousY
        previousY = window.scrollY
        if (!reducedMotion.matches) rotation += delta * 0.24

        const halfWheel = wheel.offsetHeight / 2
        const topBarBottom = [...document.querySelectorAll('.showcase-nav, .topbar, .demo-portal-topbar')]
          .reduce((bottom, element) => {
            const bounds = element.getBoundingClientRect()
            return bounds.top <= 1 && bounds.bottom > 0 ? Math.max(bottom, bounds.bottom) : bottom
          }, 0)
        const start = Math.max(halfWheel, topBarBottom + halfWheel)
        const end = Math.max(start, window.innerHeight - halfWheel)
        wheel.style.top = `${start + (end - start) * progress}px`
        wheel.style.transform = `translateY(-50%) rotate(${rotation}deg)`
        wheel.setAttribute('aria-valuenow', String(Math.round(progress * 100)))
      })
    }

    update()
    window.addEventListener('scroll', update, { passive: true })
    window.addEventListener('resize', update)
    const observer = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(update)
    observer?.observe(document.documentElement)
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('scroll', update)
      window.removeEventListener('resize', update)
      observer?.disconnect()
    }
  }, [])

  return <div className="scroll-wheel-indicator" aria-label="Page scroll progress" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0">
    <div className="scroll-wheel" ref={wheelRef}><AlloyWheel/></div>
  </div>
}
