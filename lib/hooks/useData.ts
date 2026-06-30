'use client'

import useSWR from 'swr'
import { useCallback } from 'react'
import { api } from '@/lib/hooks/useAuth'

const fetcher = (url: string) => api.get(url).then((r) => r.data.data)

export function useAthletes() {
  const { data, error, isLoading, mutate } = useSWR('/api/athletes', fetcher)

  const createAthlete = useCallback(
    async (athleteData: any) => {
      try {
        const response = await api.post('/api/athletes', athleteData)
        await mutate()
        return response.data.data
      } catch (error: any) {
        throw new Error(error.response?.data?.error || 'Failed to create athlete')
      }
    },
    [mutate]
  )

  const updateAthlete = useCallback(
    async (id: string, athleteData: any) => {
      try {
        const response = await api.put(`/api/athletes/${id}`, athleteData)
        await mutate()
        return response.data.data
      } catch (error: any) {
        throw new Error(error.response?.data?.error || 'Failed to update athlete')
      }
    },
    [mutate]
  )

  const deleteAthlete = useCallback(
    async (id: string) => {
      try {
        await api.delete(`/api/athletes/${id}`)
        await mutate()
      } catch (error: any) {
        throw new Error(error.response?.data?.error || 'Failed to delete athlete')
      }
    },
    [mutate]
  )

  return {
    athletes: data || [],
    isLoading,
    isError: !!error,
    mutate,
    createAthlete,
    updateAthlete,
    deleteAthlete,
  }
}

export function useAthlete(id: string | null) {
  const { data, error, isLoading, mutate } = useSWR(
    id ? `/api/athletes/${id}` : null,
    fetcher
  )

  return {
    athlete: data,
    isLoading,
    isError: !!error,
    mutate,
  }
}

export function useCoaches() {
  const { data, error, isLoading, mutate } = useSWR('/api/coaches', fetcher)

  const createCoach = useCallback(
    async (coachData: any) => {
      try {
        const response = await api.post('/api/coaches', coachData)
        await mutate()
        return response.data.data
      } catch (error: any) {
        throw new Error(error.response?.data?.error || 'Failed to create coach')
      }
    },
    [mutate]
  )

  const updateCoach = useCallback(
    async (id: string, coachData: any) => {
      try {
        const response = await api.put(`/api/coaches/${id}`, coachData)
        await mutate()
        return response.data.data
      } catch (error: any) {
        throw new Error(error.response?.data?.error || 'Failed to update coach')
      }
    },
    [mutate]
  )

  const deleteCoach = useCallback(
    async (id: string) => {
      try {
        await api.delete(`/api/coaches/${id}`)
        await mutate()
      } catch (error: any) {
        throw new Error(error.response?.data?.error || 'Failed to delete coach')
      }
    },
    [mutate]
  )

  return {
    coaches: data || [],
    isLoading,
    isError: !!error,
    mutate,
    createCoach,
    updateCoach,
    deleteCoach,
  }
}

export function useCoach(id: string | null) {
  const { data, error, isLoading, mutate } = useSWR(
    id ? `/api/coaches/${id}` : null,
    fetcher
  )

  return {
    coach: data,
    isLoading,
    isError: !!error,
    mutate,
  }
}
