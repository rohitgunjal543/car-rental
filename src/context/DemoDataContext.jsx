import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { seedDataEnabled } from '../config/appConfig'

const Context = createContext(null)
const STORAGE = {
  customerSession:'rental-drive.demo.customer-session',
  driverSession:'rental-drive.demo.driver-session',
  customerProfile:'rental-drive.demo.customer-profile',
  favourites:'rental-drive.demo.favourites',
  bookings:'rental-drive.demo.bookings',
  payments:'rental-drive.demo.payments',
  driverTrips:'rental-drive.demo.driver-trips',
  notifications:'rental-drive.demo.notifications',
}

const demoTrips = [
  {id:'TRIP-DEMO-401',customerName:'Meera Nair',vehicleId:'creta',pickupLocation:'Indiranagar, Bengaluru',destination:'Kempegowda International Airport',pickupAt:'2027-01-18T09:30',returnAt:'2027-01-20T17:00',status:'Assigned',estimatedEarnings:950},
  {id:'TRIP-DEMO-402',customerName:'Rohan Desai',vehicleId:'punch',pickupLocation:'Koramangala, Bengaluru',destination:'Mysuru Road, Bengaluru',pickupAt:'2027-01-20T08:00',returnAt:'2027-01-20T19:00',status:'Accepted',estimatedEarnings:720},
  {id:'TRIP-DEMO-403',customerName:'Ananya Rao',vehicleId:'innova-crysta',pickupLocation:'Whitefield, Bengaluru',destination:'Bengaluru City Railway Station',pickupAt:'2027-01-14T10:00',returnAt:'2027-01-14T15:30',status:'Completed',estimatedEarnings:1100},
]

const defaults = {
  customerSession:null,driverSession:null,customerProfile:null,favourites:[],bookings:[],payments:[],driverTrips:demoTrips,notifications:[],
}

function validFor(key,value) {
  if(key.endsWith('Session'))return !value||(typeof value==='object'&&value.role===(key==='driverSession'?'driver':'customer')&&typeof value.userId==='string')
  if(key==='customerProfile')return !value||(typeof value==='object'&&typeof value.fullName==='string')
  if(key==='favourites')return Array.isArray(value)&&value.every(id=>typeof id==='string')
  if(['bookings','payments','driverTrips','notifications'].includes(key))return Array.isArray(value)
  return false
}

function readOne(key) {
  try {
    const raw=localStorage.getItem(STORAGE[key])
    if(raw===null)return defaults[key]
    const value=JSON.parse(raw)
    if(validFor(key,value))return value
    localStorage.removeItem(STORAGE[key])
  } catch { try { localStorage.removeItem(STORAGE[key]) } catch { /* storage may be unavailable */ } }
  return defaults[key]
}

function readAll() {
  return Object.keys(STORAGE).reduce((state,key)=>({...state,[key]:readOne(key)}),{})
}

export function DemoDataProvider({children}) {
  const [data,setData]=useState(()=>seedDataEnabled?readAll():{...defaults,driverTrips:[]})
  const [toast,setToast]=useState('')
  useEffect(()=>{
    if(!seedDataEnabled)return undefined
    const sync=()=>setData(readAll())
    window.addEventListener('storage',sync)
    window.addEventListener('rental-drive-demo-storage',sync)
    return()=>{window.removeEventListener('storage',sync);window.removeEventListener('rental-drive-demo-storage',sync)}
  },[])
  const setValue=useCallback((key,valueOrUpdater)=>{
    if(!seedDataEnabled)return false
    if(!STORAGE[key])return false
    try {
      const current=readOne(key)
      const value=typeof valueOrUpdater==='function'?valueOrUpdater(current):valueOrUpdater
      if(!validFor(key,value))return false
      localStorage.setItem(STORAGE[key],JSON.stringify(value))
      setData(previous=>({...previous,[key]:value}))
      window.dispatchEvent(new Event('rental-drive-demo-storage'))
      return true
    } catch { return false }
  },[])
  const notify=useCallback(message=>{setToast(message);window.setTimeout(()=>setToast(''),3200)},[])
  const value=useMemo(()=>({data,setValue,notify,seedEnabled:seedDataEnabled}),[data,setValue,notify])
  return <Context.Provider value={value}>{children}{toast&&<div className="toast demo-toast" role="status">{toast}</div>}</Context.Provider>
}

export function useDemoData() {
  const context=useContext(Context)
  if(!context)throw new Error('useDemoData must be used inside DemoDataProvider')
  return context
}

export function clearDemoSession(role) {
  const key=role==='driver'?STORAGE.driverSession:STORAGE.customerSession
  try { localStorage.removeItem(key);window.dispatchEvent(new Event('rental-drive-demo-storage'));return true } catch { return false }
}
