import { useEffect, useState } from 'react'
import { UtensilsCrossed } from 'lucide-react'

const SPLASH_STORAGE_KEY = 'campusbite_intro_seen'

function hasSeenSplash() {
  try {
    return sessionStorage.getItem(SPLASH_STORAGE_KEY) === 'true'
  } catch {
    return false
  }
}

function markSplashSeen() {
  try {
    sessionStorage.setItem(SPLASH_STORAGE_KEY, 'true')
  } catch {
    // Ignore storage quota / privacy mode errors
  }
}

export default function CinematicSplash() {
  const [isVisible, setIsVisible] = useState(() => !hasSeenSplash())
  const [isExiting, setIsExiting] = useState(false)

  useEffect(() => {
    if (!isVisible) return undefined

    const exitTimer = setTimeout(() => {
      markSplashSeen()
      setIsExiting(true)
    }, 2150)

    const unmountTimer = setTimeout(() => {
      setIsVisible(false)
    }, 2850)

    return () => {
      clearTimeout(exitTimer)
      clearTimeout(unmountTimer)
    }
  }, [isVisible])

  const handleSkip = () => {
    markSplashSeen()
    setIsExiting(true)
    setTimeout(() => {
      setIsVisible(false)
    }, 650)
  }

  if (!isVisible) return null

  return (
    <div
      role="dialog"
      aria-label="CampusBite Welcome Intro"
      className={`fixed inset-0 z-50 bg-gradient-to-br from-neutral-950 via-orange-950 to-amber-900 flex flex-col items-center justify-center px-6 overflow-hidden transition-all duration-700 ${
        isExiting ? 'opacity-0 -translate-y-2 scale-[1.02] pointer-events-none' : 'opacity-100 scale-100'
      }`}
    >
      <div
        aria-hidden="true"
        className="absolute w-96 h-96 rounded-full bg-gradient-to-tr from-orange-500/25 via-amber-400/20 to-rose-500/20 blur-3xl pointer-events-none"
      />

      <div className="relative flex flex-col items-center text-center max-w-md">
        <div className="relative mb-6 animate-splash-logo">
          <div
            aria-hidden="true"
            className="absolute -inset-3 rounded-3xl bg-gradient-to-r from-amber-400/45 via-orange-500/45 to-rose-500/40 blur-xl"
          />
          <div className="relative h-20 w-20 rounded-3xl bg-gradient-to-br from-amber-400 via-orange-500 to-rose-500 text-white flex items-center justify-center shadow-2xl shadow-orange-950/60 border border-amber-300/40">
            <UtensilsCrossed className="h-10 w-10" />
          </div>
        </div>

        <h1
          className="text-4xl sm:text-5xl font-black tracking-tight bg-gradient-to-r from-amber-200 via-orange-300 to-yellow-200 bg-clip-text text-transparent animate-fade-in-up"
          style={{ animationDelay: '220ms' }}
        >
          CampusBite
        </h1>

        <p
          className="mt-3 text-base sm:text-lg font-medium text-amber-100/90 tracking-wide animate-fade-in-up"
          style={{ animationDelay: '440ms' }}
        >
          Skip the Queue. Savor the Break.
        </p>

        <div
          className="mt-8 w-56 sm:w-64 h-1.5 rounded-full bg-white/15 overflow-hidden animate-fade-in-up"
          style={{ animationDelay: '600ms' }}
        >
          <div className="h-full w-full rounded-full bg-gradient-to-r from-amber-300 via-orange-400 to-rose-400 shadow-[0_0_16px_rgba(251,146,60,0.85)] animate-splash-progress" />
        </div>
      </div>

      <button
        type="button"
        onClick={handleSkip}
        className="fixed bottom-6 right-6 inline-flex items-center gap-1.5 rounded-full bg-white/10 hover:bg-white/20 text-amber-100 border border-white/20 backdrop-blur-sm px-4 py-2 text-xs font-semibold tracking-wide transition-all cursor-pointer"
      >
        Skip Intro →
      </button>
    </div>
  )
}
