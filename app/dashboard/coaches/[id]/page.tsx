'use client'

import Link from 'next/link'
import { useParams } from 'next/navigation'
import { useCoach } from '@/lib/hooks/useData'

export default function CoachDetailPage() {
  const params = useParams()
  const id = typeof params.id === 'string' ? params.id : null
  const { coach, isLoading, isError } = useCoach(id)

  if (isLoading) {
    return <div className="text-gray-600">Loading coach...</div>
  }

  if (isError || !coach) {
    return (
      <div className="space-y-4">
        <p className="text-red-600">Coach not found or you do not have access.</p>
        <Link
          href="/dashboard/coaches"
          className="inline-flex h-8 items-center justify-center rounded-lg border border-border bg-background px-2.5 text-sm font-medium hover:bg-muted"
        >
          Back to Coaches
        </Link>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">
            {coach.user.firstName} {coach.user.lastName}
          </h1>
          <p className="mt-1 text-gray-600">Coach profile</p>
        </div>
        <Link
          href="/dashboard/coaches"
          className="inline-flex h-8 items-center justify-center rounded-lg border border-border bg-background px-2.5 text-sm font-medium hover:bg-muted"
        >
          Back to Coaches
        </Link>
      </div>

      <div className="rounded-lg border border-gray-200 bg-white p-6">
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
          <div>
            <p className="text-sm font-medium text-gray-600">Email</p>
            <p className="mt-1 text-gray-900">{coach.user.email}</p>
          </div>
          <div>
            <p className="text-sm font-medium text-gray-600">Phone</p>
            <p className="mt-1 text-gray-900">{coach.user.phone || '—'}</p>
          </div>
          <div>
            <p className="text-sm font-medium text-gray-600">Specialization</p>
            <p className="mt-1 text-gray-900">{coach.specialization || '—'}</p>
          </div>
          <div>
            <p className="text-sm font-medium text-gray-600">Certification</p>
            <p className="mt-1 text-gray-900">{coach.certification || '—'}</p>
          </div>
          <div>
            <p className="text-sm font-medium text-gray-600">Years of Experience</p>
            <p className="mt-1 text-gray-900">
              {coach.yearsOfExperience ? `${coach.yearsOfExperience} years` : '—'}
            </p>
          </div>
          <div>
            <p className="text-sm font-medium text-gray-600">Athletes Assigned</p>
            <p className="mt-1 text-gray-900">{coach.athletes?.length ?? 0}</p>
          </div>
        </div>
      </div>
    </div>
  )
}
