// Clearly labeled illustrative records used only by the optional dashboard preview.
export const demoDashboard = {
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

export const demoBookings = [
  { booking_id: 142, customer_id: 318, pickup_date: '2026-12-12 09:00', return_date: '2026-12-15 09:00', rental_days: 3, total_amount: '18450.00' },
  { booking_id: 141, customer_id: 207, pickup_date: '2026-12-11 14:00', return_date: '2026-12-13 14:00', rental_days: 2, total_amount: '12300.00' },
  { booking_id: 140, customer_id: 154, pickup_date: '2026-12-10 10:00', return_date: '2026-12-12 10:00', rental_days: 2, total_amount: '9800.00' },
  { booking_id: 139, customer_id: 86, pickup_date: '2026-12-09 08:30', return_date: '2026-12-10 08:30', rental_days: 1, total_amount: '5400.00' },
]

export const demoVehicles = [
  { chassis_number: 11021, vehical_name: 'Toyota Camry', vehical_number: 'KA 03 MN 4821', mileage: '18500.00', availabity_status: true, seating_capacity: 5, preview_category: 'sedan' },
  { chassis_number: 11022, vehical_name: 'Honda CR-V', vehical_number: 'KA 05 PQ 7314', mileage: '22340.00', availabity_status: true, seating_capacity: 5, preview_category: 'suv' },
  { chassis_number: 11023, vehical_name: 'Mini Cooper', vehical_number: 'KA 01 AB 6052', mileage: '12680.00', availabity_status: false, seating_capacity: 4, preview_category: 'hatchback' },
  { chassis_number: 11024, vehical_name: 'Porsche Panamera', vehical_number: 'KA 04 XY 9110', mileage: '8420.00', availabity_status: true, seating_capacity: 4, preview_category: 'luxury' },
  { chassis_number: 11025, vehical_name: 'Chevrolet Camaro', vehical_number: 'KA 02 SP 2026', mileage: '9750.00', availabity_status: false, seating_capacity: 4, preview_category: 'sports' },
]
