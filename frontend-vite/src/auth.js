// Fixed admin credentials (demo)
export const ADMIN_EMAIL = 'admin@serenity.pk'
export const ADMIN_PASSWORD = 'admin123'

const KEY = 'hs_admin'

export function isAdminLoggedIn() {
  try {
    return localStorage.getItem(KEY) === 'true'
  } catch {
    return false
  }
}

export function loginAdmin(email, password) {
  if (email.trim().toLowerCase() === ADMIN_EMAIL && password === ADMIN_PASSWORD) {
    localStorage.setItem(KEY, 'true')
    return true
  }
  return false
}

export function logoutAdmin() {
  localStorage.removeItem(KEY)
}
