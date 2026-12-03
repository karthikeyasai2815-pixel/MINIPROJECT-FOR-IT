export const MANAGER_EMAILS = [
  'manager@campusbite.com',
  'canteenadmin@vishnu.edu.in',
]

export function isAuthorizedManager(email) {
  return MANAGER_EMAILS.includes(email?.toLowerCase()?.trim() || '')
}
