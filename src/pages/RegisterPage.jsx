import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { createUserWithEmailAndPassword, updateProfile } from 'firebase/auth'
import { AlertCircle, ArrowRight, Loader2, Lock, Mail, User, UtensilsCrossed } from 'lucide-react'
import { auth } from '../firebase'
import { isAuthorizedManager } from '../config/roles'
import { getFirebaseAuthErrorMessage } from '../utils/authErrors'
import { isValidEmail } from '../utils/storage'

export default function RegisterPage() {
  const navigate = useNavigate()
  const [fullName, setFullName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [errors, setErrors] = useState({})
  const [formError, setFormError] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  const validate = () => {
    const nextErrors = {}
    const trimmedName = fullName.trim()

    if (!trimmedName) {
      nextErrors.fullName = 'Full name is required.'
    } else if (trimmedName.length < 2) {
      nextErrors.fullName = 'Full name must be at least 2 characters.'
    }

    if (!email.trim()) {
      nextErrors.email = 'College email is required.'
    } else if (!isValidEmail(email)) {
      nextErrors.email = 'Please enter a valid college email address.'
    }

    if (!password) {
      nextErrors.password = 'Password is required.'
    } else if (password.length < 6) {
      nextErrors.password = 'Password must be at least 6 characters.'
    }

    setErrors(nextErrors)
    return Object.keys(nextErrors).length === 0
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setFormError('')

    if (!validate()) return

    const trimmedName = fullName.trim()
    const trimmedEmail = email.trim()

    setIsSubmitting(true)
    try {
      const userCredential = await createUserWithEmailAndPassword(auth, trimmedEmail, password)
      await updateProfile(userCredential.user, {
        displayName: trimmedName,
      })
      const destination = isAuthorizedManager(userCredential.user?.email)
        ? '/manager'
        : '/dashboard'
      navigate(destination, { replace: true })
    } catch (error) {
      setFormError(
        getFirebaseAuthErrorMessage(error, 'Could not create your account. Please try again.'),
      )
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-amber-50 via-orange-50 to-rose-50 flex flex-col justify-center px-4 py-12">
      <div className="mx-auto w-full max-w-md">
        <div className="flex flex-col items-center text-center mb-8 animate-fade-in-up">
          <div className="h-16 w-16 rounded-2xl bg-gradient-to-br from-orange-500 to-rose-500 text-white flex items-center justify-center shadow-lg shadow-orange-200 mb-4">
            <UtensilsCrossed className="h-8 w-8" />
          </div>
          <h1 className="text-3xl font-extrabold tracking-tight bg-gradient-to-r from-orange-600 via-amber-600 to-rose-600 bg-clip-text text-transparent">
            CampusBite
          </h1>
          <p className="mt-1.5 text-sm font-medium text-slate-600">
            Create your account &amp; enjoy hot canteen meals on time 🌯✨
          </p>
        </div>

        <div
          className="bg-white rounded-2xl border-t-4 border-orange-500 shadow-lg shadow-orange-100 border-x border-b border-orange-100/80 p-6 sm:p-8 animate-fade-in-up"
          style={{ animationDelay: '120ms' }}
        >
          <div className="mb-6">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-rose-100 text-rose-700 border border-rose-200 mb-2.5">
              🎓 New Student Sign Up
            </span>
            <h2 className="text-xl font-bold text-slate-900">Student Registration</h2>
            <p className="text-sm text-slate-500 mt-1">
              Sign up with your full name and college email
            </p>
          </div>

          {formError && (
            <div
              role="alert"
              className="mb-5 flex items-start gap-2.5 rounded-xl bg-rose-50 border border-rose-200 px-3.5 py-3 text-sm text-rose-700"
            >
              <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
              <span>{formError}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} noValidate className="space-y-4">
            <div>
              <label htmlFor="reg-name" className="block text-sm font-semibold text-slate-700 mb-1.5">
                Full Name
              </label>
              <div className="relative">
                <User className="h-4 w-4 text-orange-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  id="reg-name"
                  type="text"
                  autoComplete="name"
                  placeholder="e.g. Aarav Sharma"
                  value={fullName}
                  disabled={isSubmitting}
                  onChange={(e) => {
                    setFullName(e.target.value)
                    if (errors.fullName) setErrors((prev) => ({ ...prev, fullName: '' }))
                  }}
                  className={`w-full rounded-xl border bg-orange-50/20 pl-10 pr-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:bg-white focus:outline-none focus:ring-2 transition disabled:bg-slate-50 ${
                    errors.fullName
                      ? 'border-rose-400 focus:ring-rose-500/20 focus:border-rose-500'
                      : 'border-orange-200 focus:ring-orange-500/25 focus:border-orange-500'
                  }`}
                />
              </div>
              {errors.fullName && (
                <p className="mt-1.5 text-xs font-medium text-rose-600">{errors.fullName}</p>
              )}
            </div>

            <div>
              <label htmlFor="reg-email" className="block text-sm font-semibold text-slate-700 mb-1.5">
                College Email
              </label>
              <div className="relative">
                <Mail className="h-4 w-4 text-orange-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  id="reg-email"
                  type="email"
                  autoComplete="email"
                  placeholder="you@college.edu"
                  value={email}
                  disabled={isSubmitting}
                  onChange={(e) => {
                    setEmail(e.target.value)
                    if (errors.email) setErrors((prev) => ({ ...prev, email: '' }))
                  }}
                  className={`w-full rounded-xl border bg-orange-50/20 pl-10 pr-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:bg-white focus:outline-none focus:ring-2 transition disabled:bg-slate-50 ${
                    errors.email
                      ? 'border-rose-400 focus:ring-rose-500/20 focus:border-rose-500'
                      : 'border-orange-200 focus:ring-orange-500/25 focus:border-orange-500'
                  }`}
                />
              </div>
              {errors.email && <p className="mt-1.5 text-xs font-medium text-rose-600">{errors.email}</p>}
            </div>

            <div>
              <label htmlFor="reg-password" className="block text-sm font-semibold text-slate-700 mb-1.5">
                Password
              </label>
              <div className="relative">
                <Lock className="h-4 w-4 text-orange-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  id="reg-password"
                  type="password"
                  autoComplete="new-password"
                  placeholder="Minimum 6 characters"
                  value={password}
                  disabled={isSubmitting}
                  onChange={(e) => {
                    setPassword(e.target.value)
                    if (errors.password) setErrors((prev) => ({ ...prev, password: '' }))
                  }}
                  className={`w-full rounded-xl border bg-orange-50/20 pl-10 pr-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:bg-white focus:outline-none focus:ring-2 transition disabled:bg-slate-50 ${
                    errors.password
                      ? 'border-rose-400 focus:ring-rose-500/20 focus:border-rose-500'
                      : 'border-orange-200 focus:ring-orange-500/25 focus:border-orange-500'
                  }`}
                />
              </div>
              {errors.password && (
                <p className="mt-1.5 text-xs font-medium text-rose-600">{errors.password}</p>
              )}
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-orange-500 to-rose-500 hover:from-orange-600 hover:to-rose-600 px-4 py-2.5 text-sm font-semibold text-white shadow-md shadow-orange-200 disabled:opacity-60 disabled:cursor-not-allowed focus:outline-none focus:ring-2 focus:ring-orange-500 focus:ring-offset-2 transition-all cursor-pointer"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Creating Account...
                </>
              ) : (
                <>
                  Register &amp; Continue
                  <ArrowRight className="h-4 w-4" />
                </>
              )}
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-slate-600">
            Already have an account?{' '}
            <Link to="/login" className="font-semibold text-orange-600 hover:text-rose-600 transition-colors">
              Back to Sign In
            </Link>
          </p>
        </div>
      </div>
    </div>
  )
}
