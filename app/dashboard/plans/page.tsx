'use client'

import { useAuth, api } from '@/lib/hooks/useAuth'
import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import Link from 'next/link'
import { useRouter } from 'next/navigation'

interface AthleteWithPlans {
  id: string
  user: {
    firstName: string
    lastName: string
  }
  macrocycles: Array<{
    id: string
    name: string
    startDate: string
    endDate: string
  }>
}

export default function TrainingPlansPage() {
  const { user, isLoading: authLoading } = useAuth()
  const router = useRouter()
  const [athletes, setAthletes] = useState<AthleteWithPlans[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const fetchAthletes = async () => {
      if (!user) return

      try {
        const response = await api.get('/api/athletes')
        const data = response.data.data

        // Filter and map athletes with their plans
        const athletesWithPlans = data.map((athlete: any) => ({
          id: athlete.id,
          user: athlete.user,
          macrocycles: athlete.macrocycles || [],
        }))

        setAthletes(athletesWithPlans)
      } catch (err: any) {
        setError(err.message || 'Failed to load athletes')
      } finally {
        setLoading(false)
      }
    }

    fetchAthletes()
  }, [user])

  const canViewPlans = user?.role === 'HEAD_COACH' || user?.role === 'ASSISTANT_COACH'

  if (authLoading || loading) {
    return (
      <div className="flex justify-center items-center py-12">
        <div className="text-gray-500">Loading...</div>
      </div>
    )
  }

  if (!canViewPlans) {
    return (
      <div className="text-center py-12">
        <h2 className="text-xl font-bold text-gray-900 mb-2">Access Denied</h2>
        <p className="text-gray-600">Only coaches can manage training plans.</p>
      </div>
    )
  }

  if (error) {
    return (
      <div className="p-4 bg-red-100 border border-red-400 text-red-700 rounded">
        {error}
      </div>
    )
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Training Plans</h1>
        <p className="text-gray-600 mt-2">Manage training plans for all athletes</p>
      </div>

      {athletes.length === 0 ? (
        <div className="text-center py-12 bg-gray-50 rounded-lg border-2 border-dashed border-gray-300">
          <h3 className="text-gray-600 font-medium mb-2">No athletes yet</h3>
          <p className="text-gray-500 text-sm mb-4">Add athletes to get started with training plans</p>
          <Link href="/dashboard/athletes">
            <Button className="bg-blue-600 hover:bg-blue-700">
              Go to Athletes
            </Button>
          </Link>
        </div>
      ) : (
        <div className="grid gap-6">
          {athletes.map((athlete) => (
            <div
              key={athlete.id}
              className="bg-white border border-gray-200 rounded-lg p-6 hover:shadow-md transition-shadow"
            >
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <h3 className="text-lg font-bold text-gray-900">
                    {athlete.user.firstName} {athlete.user.lastName}
                  </h3>
                  <div className="mt-3 grid grid-cols-2 gap-4 text-sm text-gray-600">
                    <div>
                      <span className="font-semibold text-gray-700">Training Plans:</span> {athlete.macrocycles.length}
                    </div>
                    {athlete.macrocycles.length > 0 && (
                      <div>
                        <span className="font-semibold text-gray-700">Current:</span>{' '}
                        {athlete.macrocycles[0].name}
                      </div>
                    )}
                  </div>
                </div>
                <Button
                  onClick={() => router.push(`/dashboard/athletes/${athlete.id}/plans`)}
                  className="bg-blue-600 hover:bg-blue-700"
                >
                  Manage Plans
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
