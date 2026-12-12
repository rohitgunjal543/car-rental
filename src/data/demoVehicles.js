export const vehicleCatalog = [
  { id:'swift',name:'Maruti Suzuki Swift',brand:'Maruti Suzuki',category:'Hatchback',categoryKey:'hatchback',dailyRate:1800,fuel:'Petrol',transmission:'Manual',seats:5,luggage:'2 bags',location:['Bengaluru','Mumbai','Pune'],available:true,popularity:94,image:'/vehicles/swift.webp',description:'A compact hatchback for easy city drives and quick weekend plans.',features:['Air conditioning','Rear parking sensors','USB charging','Power steering'] },
  { id:'i10-nios',name:'Hyundai Grand i10 Nios',brand:'Hyundai',category:'Hatchback',categoryKey:'hatchback',dailyRate:1700,fuel:'Petrol',transmission:'Manual',seats:5,luggage:'2 bags',location:['Bengaluru','Delhi','Chennai'],available:true,popularity:89,image:'/vehicles/grand-i10-nios.jpg',description:'An easy-going city hatchback with a comfortable cabin and simple controls.',features:['Air conditioning','Touchscreen audio','Rear camera','USB charging'] },
  { id:'punch',name:'Tata Punch',brand:'Tata Motors',category:'Compact SUV',categoryKey:'suv',dailyRate:2200,fuel:'Petrol',transmission:'Manual',seats:5,luggage:'3 bags',location:['Bengaluru','Hyderabad','Pune'],available:true,popularity:92,image:'/vehicles/punch.jpeg',description:'A compact, upright crossover suited to city errands and short highway trips.',features:['Air conditioning','Rear parking camera','Cruise control','Height-adjustable driver seat'] },
  { id:'creta',name:'Hyundai Creta',brand:'Hyundai',category:'SUV',categoryKey:'suv',dailyRate:3200,fuel:'Diesel',transmission:'Automatic',seats:5,luggage:'3 bags',location:['Bengaluru','Mumbai','Delhi','Hyderabad'],available:true,popularity:98,image:'/vehicles/creta.jpg',description:'A spacious SUV for longer drives, with an automatic transmission and room for five.',features:['Automatic climate control','Rear camera','Cruise control','Wireless phone charging'] },
  { id:'seltos',name:'Kia Seltos',brand:'Kia',category:'SUV',categoryKey:'suv',dailyRate:3500,fuel:'Petrol',transmission:'Automatic',seats:5,luggage:'3 bags',location:['Bengaluru','Mumbai','Chennai'],available:false,popularity:96,image:'/vehicles/kia-seltos.webp',description:'A well-equipped SUV with a balanced ride for city commutes and open-road travel.',features:['Automatic climate control','Rear camera','Drive modes','Wireless phone charging'] },
  { id:'brezza',name:'Maruti Suzuki Brezza',brand:'Maruti Suzuki',category:'SUV',categoryKey:'suv',dailyRate:2700,fuel:'Petrol',transmission:'Automatic',seats:5,luggage:'3 bags',location:['Delhi','Pune','Hyderabad'],available:true,popularity:87,image:'/vehicles/suv.jpg',description:'A practical compact SUV with a raised driving position and flexible cabin.',features:['Air conditioning','Rear camera','Cruise control','Smart key'] },
  { id:'nexon',name:'Tata Nexon',brand:'Tata Motors',category:'SUV',categoryKey:'suv',dailyRate:2800,fuel:'Diesel',transmission:'Manual',seats:5,luggage:'3 bags',location:['Bengaluru','Delhi','Chennai'],available:true,popularity:90,image:'/vehicles/suv.jpg',description:'A versatile compact SUV for everyday use and intercity travel.',features:['Air conditioning','Rear camera','Rain-sensing wipers','USB charging'] },
  { id:'scorpio-n',name:'Mahindra Scorpio N',brand:'Mahindra',category:'Premium SUV',categoryKey:'suv',dailyRate:4500,fuel:'Diesel',transmission:'Automatic',seats:7,luggage:'4 bags',location:['Bengaluru','Mumbai','Delhi'],available:true,popularity:93,image:'/vehicles/suv.jpg',description:'A larger SUV with seven seats for a group trip or a longer drive.',features:['Dual-zone climate control','Rear camera','Drive modes','Cruise control'] },
  { id:'innova-crysta',name:'Toyota Innova Crysta',brand:'Toyota',category:'MUV',categoryKey:'suv',dailyRate:4800,fuel:'Diesel',transmission:'Manual',seats:7,luggage:'4 bags',location:['Bengaluru','Hyderabad','Chennai'],available:true,popularity:95,image:'/vehicles/innova-crysta.jpg',description:'A roomy multi-purpose vehicle for family travel and small groups.',features:['Air conditioning','Rear parking sensors','Captain seats','USB charging'] },
  { id:'thar',name:'Mahindra Thar',brand:'Mahindra',category:'Off-road SUV',categoryKey:'suv',dailyRate:4200,fuel:'Petrol',transmission:'Automatic',seats:4,luggage:'2 bags',location:['Bengaluru','Mumbai','Pune'],available:false,popularity:91,image:'/vehicles/suv.jpg',description:'A distinctive four-seat SUV for drivers looking for a more adventurous style of trip.',features:['Air conditioning','4x4 demo specification','Rear parking sensors','Washable interior mats'] },
]

export const locations = ['Bengaluru','Mumbai','Delhi','Pune','Hyderabad','Chennai']
export const categories = ['Hatchback','Compact SUV','SUV','Premium SUV','MUV','Off-road SUV']
export const fuelTypes = ['Petrol','Diesel','CNG','Electric']
export const transmissionTypes = ['Manual','Automatic']

export function depositFor(vehicle) {
  if (vehicle.category === 'Hatchback') return 3000
  if (vehicle.category === 'Compact SUV') return 4000
  if (vehicle.category === 'MUV') return 7000
  if (vehicle.category === 'SUV' || vehicle.category === 'Off-road SUV') return 6000
  return 6000
}

export function formatINR(value) {
  return new Intl.NumberFormat('en-IN',{style:'currency',currency:'INR',maximumFractionDigits:0}).format(Number(value)||0)
}

export const featureStories = [
  { number:'01',title:'Easy car discovery',text:'Narrow the sample fleet by pickup city, body style, price, fuel, seats, and transmission. The controls work together so it is easier to find a good fit.',image:'/vehicles/swift.webp',alt:'Maruti Suzuki Swift sample vehicle for car discovery',eyebrow:'FIND YOUR FIT',note:'Vehicle availability and pickup locations are illustrative demo data.' },
  { number:'02',title:'Transparent pricing',text:'See the daily rate, rental days, additional charge, estimated tax, and refundable security deposit as separate line items before confirming a demo booking.',image:'/vehicles/creta.jpg',alt:'Hyundai Creta sample vehicle beside an illustrative price preview',eyebrow:'KNOW THE TOTAL',note:'Rates, fees, tax estimates, and deposits are illustrative demo values.' },
  { number:'03',title:'Flexible booking',text:'Choose your pickup and return location, time, and date. Rental duration and the price preview update as you adjust the itinerary.',image:'/vehicles/punch.jpeg',alt:'Tata Punch sample vehicle beside an illustrative booking calendar',eyebrow:'PLAN THE DRIVE',note:'Submitting a booking saves a local demonstration record only.' },
  { number:'04',title:'Vehicle details at a glance',text:'Compare sample specifications, seating, fuel, transmission, included features, and a clearly labelled availability preview before you choose.',image:'/vehicles/innova-crysta.jpg',alt:'Toyota Innova Crysta sample vehicle listing',eyebrow:'COMPARE WITH CLARITY',note:'Specifications and availability are sample data; no vehicle verification service is connected.' },
  { number:'05',title:'A clear payment preview',text:'Review the payment breakdown and refundable deposit separately. This interface demonstrates the flow; it does not process payments.',image:'/vehicles/luxury.jpg',alt:'Premium sample vehicle beside an illustrative payment breakdown',eyebrow:'REVIEW BEFORE YOU BOOK',note:'No payment gateway is connected, and no payment is processed.' },
]

export const sampleReviews = [
  {name:'Aarav Mehta',initials:'AM',rating:5,vehicle:'Hyundai Creta',text:'The sample booking flow made it easy to compare the dates and the full amount before confirming.'},
  {name:'Nisha Iyer',initials:'NI',rating:5,vehicle:'Maruti Suzuki Swift',text:'I liked seeing the pickup details and the refundable deposit separated from the rental estimate.'},
  {name:'Kabir Shah',initials:'KS',rating:4,vehicle:'Tata Punch',text:'The vehicle filters were simple to use, especially choosing a city and seating capacity together.'},
  {name:'Diya Kapoor',initials:'DK',rating:5,vehicle:'Kia Seltos',text:'The vehicle details were easy to scan, and the sample estimate helped me compare a compact SUV with a sedan.'},
  {name:'Rohan Desai',initials:'RD',rating:5,vehicle:'Maruti Suzuki Swift',text:'Choosing a pickup city and seeing the trip dates together made planning a weekend drive feel straightforward.'},
  {name:'Mira Nair',initials:'MN',rating:4,vehicle:'Hyundai Creta',text:'I appreciated having the rental estimate, extra charges, and refundable deposit shown as separate amounts.'},
  {name:'Ishaan Rao',initials:'IR',rating:5,vehicle:'Toyota Innova Crysta',text:'The seating and luggage details made it easier to find a sample vehicle that suited a family trip.'},
  {name:'Anaya Sen',initials:'AS',rating:5,vehicle:'Tata Punch',text:'The booking steps felt clear from browsing the cars through reviewing the pickup and return details.'},
]

export const faqs = [
  ['How does a booking work?','Choose a vehicle, pickup location and dates, review the illustrative breakdown, then confirm. The resulting booking is saved in this browser as a demonstration only.'],
  ['Are the rental charges live?','No. Daily rates, additional charges and tax estimates in this portfolio preview are illustrative values, not verified market quotations.'],
  ['How is the security deposit handled?','The estimate is shown separately from rental expenses. No real deposit is collected or refunded by this demo.'],
  ['Can I cancel a booking?','Upcoming demo bookings can be cancelled in My Bookings. The record remains in your local history with a cancelled status.'],
  ['Will I receive a refund?','No payment is processed, so this application cannot issue a real refund. Demo refund statuses are illustrative only.'],
  ['Is the vehicle availability live?','No. Availability is sample data provided for the frontend demonstration.'],
  ['What driver requirements apply?','The interface includes user-provided driving licence details for demo flows. No licence or identity verification is performed.'],
]
