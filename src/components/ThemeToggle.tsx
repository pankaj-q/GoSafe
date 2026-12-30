'use client'

import { useSyncExternalStore } from 'react'
import { Sun, Moon } from 'lucide-react'

const THEME_EVENT = 'gosafe-theme-change'

// The theme lives on <html class="dark"> — an external system mutated by the
// inline script in layout.tsx (before hydration) and by this toggle.
function subscribeToTheme(callback: () => void) {
  window.addEventListener(THEME_EVENT, callback)
  return () => window.removeEventListener(THEME_EVENT, callback)
}

function readDark() {
  return document.documentElement.classList.contains('dark')
}

function readDarkOnServer() {
  return false
}

export default function ThemeToggle() {
  // Server snapshot is false (no document); after hydration React compares the
  // real DOM value and re-renders without reporting a hydration mismatch —
  // reading the DOM in useState/useEffect caused one.
  const dark = useSyncExternalStore(subscribeToTheme, readDark, readDarkOnServer)

  function toggle() {
    const next = !dark
    document.documentElement.classList.toggle('dark', next)
    localStorage.setItem('gosafe-theme', next ? 'dark' : 'light')
    window.dispatchEvent(new Event(THEME_EVENT))
  }

  return (
    <button
      onClick={toggle}
      aria-label={dark ? 'Switch to light mode' : 'Switch to dark mode'}
      title={dark ? 'Light mode' : 'Dark mode'}
      className="w-9 h-9 flex items-center justify-center rounded-lg border border-gray-200 text-gray-500 hover:text-blue-600 hover:border-blue-200 hover:bg-blue-50 dark:border-gray-700 dark:text-gray-400 dark:hover:text-blue-400 dark:hover:border-blue-500/40 dark:hover:bg-blue-500/10 transition-colors"
    >
      {dark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
    </button>
  )
}
