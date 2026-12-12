import axios from 'axios'
import { getCurrentRole, getSession } from './auth'

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:8000/api/',
  timeout: 15000,
  headers: { Accept: 'application/json' },
})

api.interceptors.request.use(config => {
  if (config.url?.startsWith('auth/admin/login/') || config.url?.startsWith('auth/customer/google/')) return config
  const role = getCurrentRole()
  const session = role ? getSession(role) : null
  if (session?.access) config.headers.Authorization = `Bearer ${session.access}`
  return config
})

const field = (name, label, type = 'text', required = false, readOnly = false) => ({ name, label, type, required, readOnly })
export const resources = {
  vehicles: { label: 'Vehicles', path: 'vehicles/', pk: 'chassis_number', search: true, ordering: ['chassis_number','vehical_name','vehical_number','mileage','seating_capacity'], filters: [{name:'availabity_status',label:'Availability',options:[['true','Available'],['false','Unavailable']]},{name:'seating_capacity',label:'Seats'}], fields: [field('chassis_number','Chassis number','number',true),field('vehical_name','Vehicle name'),field('vehical_number','Vehicle number'),field('mileage','Mileage','decimal'),field('availabity_status','Availability','boolean'),field('vehical_description','Description','textarea'),field('seating_capacity','Seating capacity','number')] },
  customers: { label: 'Customers', path: 'customers/', pk: 'customer_id', search: true, ordering: ['customer_id','first_name','last_name','email'], filters: [{name:'is_active',label:'Active',options:[['true','Active'],['false','Inactive']]},{name:'gender',label:'Gender'}], fields: [field('customer_id','Customer ID','number',true),field('first_name','First name','text',true),field('last_name','Last name','text',true),field('email','Email','email'),field('gender','Gender'),field('date_of_birth','Date of birth','date'),field('address','Address','textarea'),field('is_active','Active','boolean')] },
  bookings: { label: 'Bookings', path: 'bookings/', pk: 'booking_id', search: true, ordering: ['booking_id','booking_date','pickup_date','return_date','rental_days','total_amount'], filters: [{name:'customer',label:'Customer ID'}], fields: [field('booking_id','Booking ID','number',true),field('customer_id','Customer ID','number',true),field('booking_date','Booking date','datetime'),field('pickup_date','Pickup date','datetime'),field('return_date','Return date','datetime'),field('rental_days','Rental days','number'),field('total_amount','Total amount','decimal'),field('pickup_location','Pickup location'),field('drop_location','Drop location')] },
  payments: { label: 'Payments', path: 'payments/', pk: 'payment_id', search: true, ordering: ['payment_id','payment_date','payment_amount','discount_amount'], filters: [{name:'booking',label:'Booking ID'}], fields: [field('payment_id','Payment ID','number',true),field('booking_id','Booking ID','number',true),field('payment_date','Payment date','datetime'),field('payment_amount','Payment amount','decimal'),field('transaction_id','Transaction ID'),field('discount_amount','Discount amount','decimal'),field('payment_notes','Notes','textarea')] },
  drivers: { label: 'Drivers', path: 'drivers/', pk: 'driver_id', search: true, ordering: ['driver_id','driver_name','joining_date','license_expiry'], filters: [{name:'employee',label:'Employee ID'}], fields: [field('driver_id','Driver ID','number',false,true),field('employee_id','Employee ID','number'),field('driver_name','Driver name','text',true),field('license_number','License number'),field('date_of_birth','Date of birth','date'),field('phone','Phone','tel'),field('email','Email','email'),field('joining_date','Joining date','date'),field('daily_charge','Daily charge','decimal'),field('address','Address','textarea'),field('license_expiry','License expiry','date')] },
  locations: { label: 'Locations', path: 'locations/', pk: 'location_id', search: true, ordering: ['location_id','location_name','state','city'], filters: [{name:'country',label:'Country'},{name:'state',label:'State'},{name:'city',label:'City'}], fields: [field('location_id','Location ID','number',true),field('location_name','Location name'),field('country','Country'),field('state','State','text',true),field('city','City'),field('pincode','Pincode','number'),field('contact_number','Contact number','tel'),field('pickup_time','Pickup time','time'),field('drop_time','Drop time','time')] },
  employees: { label: 'Employees', path: 'employees/', pk: 'employe_id', search: true, ordering: ['employe_id','employe_name','experience'], filters: [{name:'gender',label:'Gender'}], fields: [field('employe_id','Employee ID','number',true),field('employe_name','Employee name','text',true),field('gender','Gender'),field('phone_number','Phone number','tel'),field('email','Email','email'),field('experience','Experience','number'),field('address','Address','textarea')] },
  coupons: { label: 'Coupons', path: 'coupons/', pk: 'coupon_id', search: true, ordering: ['coupon_id','coupon_code','start_date','expiry_date'], filters: [], fields: [field('coupon_id','Coupon ID','number',false,true),field('coupon_code','Coupon code'),field('coupon_name','Coupon name'),field('maximum_discount','Maximum discount','decimal'),field('start_date','Start date','date'),field('expiry_date','Expiry date','date'),field('usage_limit','Usage limit','number')] },
  reviews: { label: 'Reviews', path: 'reviews/', pk: 'review_id', search: true, ordering: ['review_id','rating'], filters: [{name:'rating',label:'Rating'},{name:'customer',label:'Customer ID'},{name:'booking',label:'Booking ID'},{name:'vehicle',label:'Chassis number'}], fields: [field('review_id','Review ID','number',true),field('customer_id','Customer ID','number'),field('booking_id','Booking ID','number'),field('chassis_number','Chassis number','number'),field('rating','Rating','number'),field('review_title','Title'),field('review_description','Description','textarea')] },
  fines: { label: 'Fines', path: 'fines/', pk: 'fine_id', search: true, ordering: ['fine_id','fine_amount','fine_date','due_date'], filters: [{name:'booking',label:'Booking ID'},{name:'customer',label:'Customer ID'}], fields: [field('fine_id','Fine ID','number',false,true),field('booking_id','Booking ID','number'),field('customer_id','Customer ID','number'),field('fine_amount','Fine amount','decimal'),field('fine_date','Fine date','datetime'),field('due_date','Due date','date'),field('description','Description','textarea'),field('evidence','Evidence (base64)','textarea'),field('issued_by','Issued by'),field('remarks','Remarks')] },
  insurance: { label: 'Insurance', path: 'insurance/', pk: 'insurance_id', search: true, ordering: ['insurance_id','start_date','expiry_date','insurance_amount'], filters: [{name:'is_active',label:'Active',options:[['true','Active'],['false','Inactive']]},{name:'vehicle',label:'Chassis number'}], fields: [field('insurance_id','Insurance ID','number',false,true),field('chassis_number','Chassis number','number'),field('policy_number','Policy number'),field('insurance_company','Insurance company'),field('insurance_amount','Insurance amount','decimal'),field('start_date','Start date','date'),field('expiry_date','Expiry date','date'),field('coverage_details','Coverage details','textarea'),field('is_active','Active','boolean')] },
  maintenance: { label: 'Maintenance', path: 'maintenance/', pk: 'maintenance_id', search: true, ordering: ['maintenance_id','service_date','next_service_date','service_cost'], filters: [{name:'service_status',label:'Service status'},{name:'vehicle',label:'Chassis number'}], fields: [field('maintenance_id','Maintenance ID','number',false,true),field('chassis_number','Chassis number','number'),field('service_date','Service date','date'),field('maintenance_type','Maintenance type'),field('service_cost','Service cost','decimal'),field('service_description','Service description','textarea'),field('next_service_date','Next service date','date'),field('service_status','Service status')] },
}

export function getErrorMessage(error) {
  const data = error?.response?.data
  if (data && typeof data === 'object') {
    const messages = Object.entries(data).flatMap(([key, value]) => (Array.isArray(value) ? value : [value]).map(message => `${key}: ${message}`))
    if (messages.length) return messages.join(' · ')
  }
  if (error?.message === 'Network Error' || (!error?.response && error?.request)) {
    return `Network Error: could not reach ${api.defaults.baseURL}. Check that Django is running and allows this frontend origin in CORS.`
  }
  return error?.code === 'ECONNABORTED' ? 'The API request timed out.' : error?.message || 'The request failed.'
}

export async function getDashboard() { return (await api.get('dashboard/')).data }
export async function adminLogin(email, password) { return (await api.post('auth/admin/login/', { email, password })).data }
export async function customerGoogleLogin(idToken) { return (await api.post('auth/customer/google/', { id_token: idToken })).data }
export async function getCurrentCustomer() { return (await api.get('auth/me/')).data }
export async function listRecords(key, params = {}) {
  const { data } = await api.get(resources[key].path, { params })
  return { records: Array.isArray(data) ? data : data.results || [], count: data.count ?? (Array.isArray(data) ? data.length : 0), next: data.next || null, previous: data.previous || null }
}
export async function getRecord(key, id) { return (await api.get(`${resources[key].path}${encodeURIComponent(id)}/`)).data }
export async function createRecord(key, body) { return (await api.post(resources[key].path, body)).data }
export async function updateRecord(key, id, body) { return (await api.patch(`${resources[key].path}${encodeURIComponent(id)}/`, body)).data }
export async function deleteRecord(key, id) { await api.delete(`${resources[key].path}${encodeURIComponent(id)}/`) }
