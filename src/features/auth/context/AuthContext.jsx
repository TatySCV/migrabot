
import { createContext, useContext, useEffect, useState } from 'react'
import { supabase } from '../../../lib/supabase'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [session, setSession] = useState(null)
  const [profile, setProfile] = useState(null)
  const [loading, setLoading] = useState(true)

  async function loadProfile(currentUser) {
    if (!currentUser) {
      setProfile(null)
      return
    }

    const { data, error } = await supabase
      .from('admin_profiles')
      .select('id, email, full_name, role, is_active')
      .eq('id', currentUser.id)
      .maybeSingle()

    if (error) {
      console.error('Error al recuperar el perfil:', error)
      setProfile(null)
      return
    }

    setProfile(data)
  }

  useEffect(() => {
    let mounted = true

    async function initializeAuth() {
      const { data, error } = await supabase.auth.getSession()

      if (!mounted) return

      if (error) {
        console.error('Error al recuperar la sesión:', error)
      }

      const currentSession = data?.session ?? null

      setSession(currentSession)
      setUser(currentSession?.user ?? null)

      await loadProfile(currentSession?.user ?? null)

      if (mounted) {
        setLoading(false)
      }
    }

    initializeAuth()

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, currentSession) => {
      if (!mounted) return

      setSession(currentSession)
      setUser(currentSession?.user ?? null)

      loadProfile(currentSession?.user ?? null).finally(() => {
        if (mounted) {
          setLoading(false)
        }
      })
    })

    return () => {
      mounted = false
      subscription.unsubscribe()
    }
  }, [])

  async function signIn(email, password) {
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    })

    if (error) {
      return { success: false, error }
    }

    setSession(data.session)
    setUser(data.user)

    await loadProfile(data.user)

    return { success: true, error: null }
  }

  async function signOut() {
    const { error } = await supabase.auth.signOut()

    if (error) {
      return { success: false, error }
    }

    setSession(null)
    setUser(null)
    setProfile(null)

    return { success: true, error: null }
  }

  const isAuthenticated = Boolean(session)
  const isAdmin = Boolean(profile?.is_active)
  const role = profile?.role ?? null

  const value = {
    user,
    session,
    profile,
    role,
    loading,
    isAuthenticated,
    isAdmin,
    signIn,
    signOut,
  }

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)

  if (!context) {
    throw new Error('useAuth debe utilizarse dentro de un AuthProvider.')
  }

  return context
}
