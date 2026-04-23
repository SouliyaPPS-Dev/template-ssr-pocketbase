import { useState, useEffect } from 'react'
import { pb } from '~/lib/pocketbase'

/** Clear auth cookies */
function clearAuthCookies() {
  if (typeof document === 'undefined') return
  document.cookie = 'pb_token=; path=/; max-age=0'
  document.cookie = 'customer_id=; path=/; max-age=0'
}

export function useAuth() {
  const [user, setUser] = useState<any>(null)
  const [isAuthenticated, setIsAuthenticated] = useState(false)
  const [isLoaded, setIsLoaded] = useState(false)

  useEffect(() => {
    // Initialize from pb.authStore only on client after mount
    setUser(pb.authStore.record)
    setIsAuthenticated(pb.authStore.isValid)
    setIsLoaded(true)

    return pb.authStore.onChange((_token, model) => {
      setUser(model)
      setIsAuthenticated(pb.authStore.isValid)
    })
  }, [])

  const logout = () => {
    pb.authStore.clear()
    clearAuthCookies()
    if (typeof window !== 'undefined') {
      // Preserve current language from localStorage
      const currentLang = localStorage.getItem('i18nextLng') || 'en'
      window.location.href = `/${currentLang}`
    }
  }

  return {
    user,
    isAuthenticated,
    isLoaded,
    logout,
  }
}
