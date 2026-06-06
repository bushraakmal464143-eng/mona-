import { useMemo, useState } from 'react'

import { AuthContext, SESSION_STORAGE_KEY } from './authContextObject'

function readStoredSession() {
  try {
    const storedValue = localStorage.getItem(SESSION_STORAGE_KEY)

    if (!storedValue) {
      return {
        token: null,
        user: null,
      }
    }

    return JSON.parse(storedValue)
  } catch {
    return {
      token: null,
      user: null,
    }
  }
}

export function AuthProvider({ children }) {
  const [session, setSession] = useState(readStoredSession)

  const saveSession = (nextSession) => {
    setSession(nextSession)
    localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(nextSession))
  }

  const logout = () => {
    setSession({
      token: null,
      user: null,
    })
    localStorage.removeItem(SESSION_STORAGE_KEY)
  }

  const value = useMemo(
    () => ({
      token: session?.token || null,
      user: session?.user || null,
      isAuthenticated: Boolean(session?.token),
      saveSession,
      logout,
    }),
    [session],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
