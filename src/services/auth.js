const SESSION_KEYS = {
  admin: 'rental-drive.admin-session',
  customer: 'rental-drive.customer-session',
}

export function getSession(role) {
  try {
    const session = JSON.parse(sessionStorage.getItem(SESSION_KEYS[role]) || 'null')
    if (!session?.access || session.role !== role || (session.expiresAt && session.expiresAt <= Date.now())) {
      sessionStorage.removeItem(SESSION_KEYS[role])
      return null
    }
    return session
  } catch {
    sessionStorage.removeItem(SESSION_KEYS[role])
    return null
  }
}

export function saveSession(role, payload) {
  if (payload?.role !== role || !payload?.access) throw new Error('The server returned an invalid session.')
  const expiresIn = Number(payload.expires_in) || 1800
  const session = {
    access: payload.access,
    role,
    user: payload.user || {},
    expiresAt: Date.now() + expiresIn * 1000,
  }
  sessionStorage.setItem(SESSION_KEYS[role], JSON.stringify(session))
  return session
}

export function clearSession(role) {
  sessionStorage.removeItem(SESSION_KEYS[role])
}

export function getCurrentRole() {
  const path = window.location.pathname
  if (path.startsWith('/customer/')) return 'customer'
  if (path.startsWith('/admin/') && !path.startsWith('/admin/login')) return 'admin'
  if (path === '/dashboard' || path === '/vehicles' || path === '/customers' || path === '/bookings' || path === '/payments' || path === '/drivers' || path === '/locations' || path === '/employees' || path === '/coupons' || path === '/reviews' || path === '/fines' || path === '/insurance' || path === '/maintenance') return 'admin'
  return null
}
