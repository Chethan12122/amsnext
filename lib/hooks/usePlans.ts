'use client'

import useSWR from 'swr'
import { useCallback, useState } from 'react'
import { api } from './useAuth'

export interface Macrocycle {
  id: string
  name: string
  description?: string
  startDate: string
  endDate: string
  goal?: string
  mesocycles: Mesocycle[]
  coach?: {
    user: {
      firstName: string
      lastName: string
    }
  }
}

export interface Mesocycle {
  id: string
  name: string
  phase: string
  startDate: string
  endDate: string
  focus?: string
  microcycles: Microcycle[]
}

export interface Microcycle {
  id: string
  weekNumber: number
  startDate: string
  endDate: string
  focus?: string
  sessions: Session[]
}

export interface Session {
  id: string
  name: string
  sessionType: string
  intensity: string
  date: string
  duration: number
}

const fetcher = (url: string) => api.get(url).then((r) => r.data.data)

export function useMacrocycles(athleteId: string) {
  const { data, error, isLoading, mutate } = useSWR<Macrocycle[]>(
    athleteId ? `/api/athletes/${athleteId}/macrocycles` : null,
    fetcher,
    { revalidateOnFocus: false }
  )

  const createMacrocycle = useCallback(
    async (data: Omit<Macrocycle, 'id' | 'mesocycles'>) => {
      try {
        const response = await api.post(`/api/athletes/${athleteId}/macrocycles`, data)
        await mutate()
        return response.data.data
      } catch (err: any) {
        throw new Error(err.response?.data?.error || 'Failed to create macrocycle')
      }
    },
    [athleteId, mutate]
  )

  return {
    macrocycles: data || [],
    isLoading,
    isError: !!error,
    createMacrocycle,
    mutate,
  }
}

export function useMesocycles(macrocycleId: string) {
  const { data, error, isLoading, mutate } = useSWR<Mesocycle[]>(
    macrocycleId ? `/api/macrocycles/${macrocycleId}/mesocycles` : null,
    fetcher,
    { revalidateOnFocus: false }
  )

  const createMesocycle = useCallback(
    async (mesocycleData: Omit<Mesocycle, 'id' | 'microcycles'>) => {
      try {
        const response = await api.post(`/api/macrocycles/${macrocycleId}/mesocycles`, mesocycleData)
        await mutate()
        return response.data.data
      } catch (err: any) {
        throw new Error(err.response?.data?.error || 'Failed to create mesocycle')
      }
    },
    [macrocycleId, mutate]
  )

  return {
    mesocycles: data || [],
    isLoading,
    isError: !!error,
    createMesocycle,
    mutate,
  }
}

export function useMicrocycles(mesocycleId: string) {
  const { data, error, isLoading, mutate } = useSWR<Microcycle[]>(
    mesocycleId ? `/api/mesocycles/${mesocycleId}/microcycles` : null,
    fetcher,
    { revalidateOnFocus: false }
  )

  const createMicrocycle = useCallback(
    async (microcycleData: Omit<Microcycle, 'id' | 'sessions'>) => {
      try {
        const response = await api.post(`/api/mesocycles/${mesocycleId}/microcycles`, microcycleData)
        await mutate()
        return response.data.data
      } catch (err: any) {
        throw new Error(err.response?.data?.error || 'Failed to create microcycle')
      }
    },
    [mesocycleId, mutate]
  )

  return {
    microcycles: data || [],
    isLoading,
    isError: !!error,
    createMicrocycle,
    mutate,
  }
}
