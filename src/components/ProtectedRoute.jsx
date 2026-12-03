import { useEffect, useState } from 'react'
import { Navigate } from 'react-router-dom'
import { onAuthStateChanged } from 'firebase/auth'
import { Loader2 } from 'lucide-react'
import { auth } from '../firebase'

export default function ProtectedRoute({ children }) {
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
      <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center gap-3 text-slate-600">
        <Loader2 className="h-7 w-7 animate-spin text-orange-600" />
        <p className="text-sm font-medium">Checking your CampusBite session...</p>
      </div>
    )
  }

  if (!authState.user) {
    return <Navigate to="/login" replace />
  }

  return children
}
