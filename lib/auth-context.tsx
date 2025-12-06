"use client"

import { createContext, useContext, useEffect, useState, type ReactNode } from "react"
import { appwriteAuth } from "./appwrite"
import type { Models } from "appwrite"

interface AuthContextType {
  user: Models.User<Models.Preferences> | null
  isLoading: boolean
  login: (email: string, password: string) => Promise<void>
  register: (email: string, password: string, name: string) => Promise<void>
  logout: () => Promise<void>
  refreshUser: () => Promise<void>
}

const AuthContext = createContext<AuthContextType | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<Models.User<Models.Preferences> | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  const refreshUser = async () => {
    try {
      const currentUser = await appwriteAuth.getCurrentUser()
      setUser(currentUser)
    } catch {
      setUser(null)
    }
  }

  useEffect(() => {
    const init = async () => {
      await refreshUser()
      setIsLoading(false)
    }
    init()
  }, [])

  const login = async (email: string, password: string) => {
    await appwriteAuth.login(email, password)
    await refreshUser()
  }

  const register = async (email: string, password: string, name: string) => {
    await appwriteAuth.createAccount(email, password, name)
    await appwriteAuth.login(email, password)
    await refreshUser()
  }

  const logout = async () => {
    await appwriteAuth.logout()
    setUser(null)
  }

  return (
    <AuthContext.Provider value={{ user, isLoading, login, register, logout, refreshUser }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider")
  }
  return context
}
