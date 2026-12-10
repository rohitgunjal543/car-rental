import { useEffect, useState } from 'react'
import { CarFront } from 'lucide-react'

const imageFiles = { sedan: '/vehicles/sedan.jpg', suv: '/vehicles/suv.jpg', hatchback: '/vehicles/hatchback.jpg', luxury: '/vehicles/luxury.jpg', sports: '/vehicles/sports.jpg' }
const classifyByName = name => {
  const text = String(name || '').toLowerCase()
  if (/\b(suv|x[1-7]|cr-v|creta|fortuner|harrier|tucson|thar)\b/.test(text)) return 'suv'
  if (/\b(hatchback|swift|i10|i20|baleno|polo|golf|mini|santro|alto)\b/.test(text)) return 'hatchback'
  if (/\b(luxury|panamera|taycan|s-class|7 series|a8|maybach)\b/.test(text)) return 'luxury'
  if (/\b(sports car|sport|911|mustang|camaro|mclaren|supra|corvette)\b/.test(text)) return 'sports'
  return 'sedan'
}

export function getVehicleCategory(vehicle) {
  return imageFiles[vehicle?.preview_category] ? vehicle.preview_category : classifyByName(vehicle?.vehical_name)
}

export default function VehicleImage({ vehicle, className = '', sizes }) {
  const category = getVehicleCategory(vehicle)
  const [src, setSrc] = useState(imageFiles[category])
  const [failed, setFailed] = useState(false)
  useEffect(() => { setSrc(imageFiles[category]); setFailed(false) }, [category])

  return <div className={`vehicle-image ${className}`}>
    {failed ? <div className="vehicle-image-fallback" role="img" aria-label="Vehicle photo unavailable"><CarFront size={27}/><span>Vehicle photo</span></div> : <img src={src} alt={`${vehicle?.vehical_name || category} vehicle`} loading="eager" sizes={sizes} onError={() => { if (src !== imageFiles.sedan) setSrc(imageFiles.sedan); else setFailed(true) }}/>}
  </div>
}
