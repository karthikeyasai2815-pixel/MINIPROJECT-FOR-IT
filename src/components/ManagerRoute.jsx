import { useEffect, useState } from 'react'
import { Navigate } from 'react-router-dom'
import { onAuthStateChanged } from 'firebase/auth'
import { Loader2 } from 'lucide-react'
import { isAuthorizedManager } from '../config/roles'
import { auth } from '../firebase'

export default function ManagerRoute({ children }) {
  const [authState, setAuthState] = useState({
    loading: true,
    user: null,
  })

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (firebaseUser) => {
      setAuthState({
        loading: false,
        user: firebaseUser,
      })
    })
    return () => unsubscribe()
  }, [])

  if (authState.loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-amber-50 via-orange-50 to-rose-50 flex flex-col items-center justify-center gap-3 text-slate-700">
        <div className="h-12 w-12 rounded-2xl bg-gradient-to-br from-orange-500 to-rose-500 text-white flex items-center justify-center shadow-lg shadow-orange-200">
          <Loader2 className="h-6 w-6 animate-spin" />
        </div>
        <p className="text-sm font-semibold">Verifying Canteen Manager access...</p>
      </div>
    )
  }

  if (!authState.user) {
    return <Navigate to="/login" replace />
  }

  if (!isAuthorizedManager(authState.user.email)) {
    return <Navigate to="/dashboard" replace />
  }

  return children
}
