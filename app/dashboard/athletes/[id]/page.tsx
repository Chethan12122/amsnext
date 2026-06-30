'use client'

import Link from 'next/link'
import { useParams } from 'next/navigation'
import { useAthlete } from '@/lib/hooks/useData'

export default function AthleteDetailPage() {
  const params = useParams()
  const id = typeof params.id === 'string' ? params.id : null
  const { athlete, isLoading, isError } = useAthlete(id)

  if (isLoading) {
    return <div className="text-gray-600">Loading athlete...</div>
  }

  if (isError || !athlete) {
    return (
      <div className="space-y-4">
        <p className="text-red-600">Athlete not found or you do not have access.</p>
        <Link
          href="/dashboard/athletes"
          className="inline-flex h-8 items-center justify-center rounded-lg border border-border bg-background px-2.5 text-sm font-medium hover:bg-muted"
        >
          Back to Athletes
        </Link>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">
            {athlete.user.firstName} {athlete.user.lastName}
          </h1>
          <p className="mt-1 text-gray-600">Athlete profile</p>
        </div>
        <Link
          href="/dashboard/athletes"
          className="inline-flex h-8 items-center justify-center rounded-lg border border-border bg-background px-2.5 text-sm font-medium hover:bg-muted"
        >
          Back to Athletes
        </Link>
      </div>

      <div className="rounded-lg border border-gray-200 bg-white p-6">
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
          <div>
            <p className="text-sm font-medium text-gray-600">Email</p>
            <p className="mt-1 text-gray-900">{athlete.user.email}</p>
          </div>
          <div>
            <p className="text-sm font-medium text-gray-600">Phone</p>
            <p className="mt-1 text-gray-900">{athlete.user.phone || '—'}</p>
          </div>
          <div>
            <p className="text-sm font-medium text-gray-600">Sport</p>
            <p className="mt-1 text-gray-900">{athlete.sport || '—'}</p>
          </div>
          <div>
            <p className="text-sm font-medium text-gray-600">Position</p>
            <p className="mt-1 text-gray-900">{athlete.position || '—'}</p>
          </div>
          <div>
            <p className="text-sm font-medium text-gray-600">Jersey Number</p>
            <p className="mt-1 text-gray-900">{athlete.jerseyNumber ?? '—'}</p>
          </div>
          <div>
            <p className="text-sm font-medium text-gray-600">Head Coach</p>
            <p className="mt-1 text-gray-900">
              {athlete.headCoach
                ? `${athlete.headCoach.user.firstName} ${athlete.headCoach.user.lastName}`
                : '—'}
            </p>
          </div>
          <div>
            <p className="text-sm font-medium text-gray-600">Height</p>
            <p className="mt-1 text-gray-900">{athlete.height ? `${athlete.height} cm` : '—'}</p>
          </div>
          <div>
            <p className="text-sm font-medium text-gray-600">Weight</p>
            <p className="mt-1 text-gray-900">{athlete.weight ? `${athlete.weight} kg` : '—'}</p>
          </div>
        </div>
      </div>
    </div>
  )
}
