'use client'

import useSWR from 'swr'
import { useCallback, useState } from 'react'
import axios from 'axios'

export const api = axios.create({
  withCredentials: true,
})

interface User {
  id: string
  email: string
  firstName: string
  lastName: string
  role: string
  organizationId?: string
  profileImage?: string
  phone?: string
}

const fetcher = (url: string) => api.get(url).then((r) => r.data.data)

export function useAuth() {
  const { data: user, error, isLoading, mutate } = useSWR<User>('/api/auth/me', fetcher, {
    revalidateOnFocus: false,
  })
  const [loginLoading, setLoginLoading] = useState(false)
  const [registerLoading, setRegisterLoading] = useState(false)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)

  const login = useCallback(
    async (email: string, password: string) => {
      try {
        setLoginLoading(true)
        setErrorMessage(null)
        const response = await api.post('/api/auth/login', { email, password })
        await mutate()
        return response.data.data
      } catch (err: any) {
        const message = err.response?.data?.error || 'Login failed'
        setErrorMessage(message)
        throw new Error(message)
      } finally {
        setLoginLoading(false)
      }
    },
    [mutate]
  )

  const register = useCallback(
    async (data: {
      email: string
      password: string
      confirmPassword: string
      firstName: string
      lastName: string
      organizationName?: string
    }) => {
      try {
        setRegisterLoading(true)
        setErrorMessage(null)
        const response = await api.post('/api/auth/register', data)
        await mutate()
        return response.data.data
      } catch (err: any) {
        const message = err.response?.data?.error || 'Registration failed'
        setErrorMessage(message)
        throw new Error(message)
      } finally {
        setRegisterLoading(false)
      }
    },
    [mutate]
  )

  const logout = useCallback(async () => {
    try {
      await api.post('/api/auth/logout')
      await mutate(undefined)
    } catch (err) {
      console.error('Logout error:', err)
    }
  }, [mutate])

  return {
    user: user || null,
    isLoading,
    isError: !!error,
    isAuthenticated: !!user,
    login,
    register,
    logout,
    loginLoading,
    registerLoading,
    error: errorMessage,
  }
}
