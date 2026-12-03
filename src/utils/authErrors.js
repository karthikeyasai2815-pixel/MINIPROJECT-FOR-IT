const AUTH_ERROR_MESSAGES = {
  'auth/invalid-email': 'Please enter a valid email address.',
  'auth/user-disabled': 'This account has been disabled. Contact campus support.',
  'auth/user-not-found': 'No account found with this email address.',
  'auth/wrong-password': 'Incorrect password. Please try again.',
  'auth/invalid-credential': 'Invalid email or password. Please check your credentials and try again.',
  'auth/email-already-in-use': 'An account with this email already exists. Please sign in instead.',
  'auth/weak-password': 'Password is too weak. Please choose at least 6 characters.',
  'auth/too-many-requests': 'Too many failed attempts. Please wait a moment and try again.',
  'auth/network-request-failed': 'Network error. Check your internet connection and try again.',
  'auth/operation-not-allowed': 'Email/Password sign-in is not enabled in Firebase Console.',
  'auth/invalid-api-key': 'Firebase API key is invalid or not configured in .env.',
  'auth/api-key-not-valid.-please-pass-a-valid-api-key.':
    'Firebase API key is invalid. Please update your .env configuration.',
}

export function getFirebaseAuthErrorMessage(error, fallback = 'Authentication failed. Please try again.') {
  if (!error) return fallback
  const code = error.code || ''
  if (AUTH_ERROR_MESSAGES[code]) {
    return AUTH_ERROR_MESSAGES[code]
  }
  if (typeof code === 'string' && code.startsWith('auth/api-key-not-valid')) {
    return 'Firebase API key is invalid. Please update your .env configuration.'
  }
  return error.message || fallback
}
