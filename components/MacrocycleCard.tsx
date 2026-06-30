'use client'

import { Macrocycle } from '@/lib/hooks/usePlans'
import { formatDate } from '@/lib/utils'
import Link from 'next/link'
import { ChevronRight } from 'lucide-react'

interface MacrocycleCardProps {
  macrocycle: Macrocycle
  athleteId: string
}

export function MacrocycleCard({ macrocycle, athleteId }: MacrocycleCardProps) {
  const startDate = new Date(macrocycle.startDate)
  const endDate = new Date(macrocycle.endDate)
  const now = new Date()
  
  const isActive = now >= startDate && now <= endDate
  const isUpcoming = now < startDate
  const isCompleted = now > endDate

  const getStatusColor = () => {
    if (isActive) return 'border-blue-200 bg-blue-50'
    if (isUpcoming) return 'border-gray-200 bg-gray-50'
    return 'border-gray-200 bg-gray-50'
  }

  const getStatusBadge = () => {
    if (isActive) return <span className="text-xs font-semibold text-blue-600 bg-blue-100 px-2 py-1 rounded">Active</span>
    if (isUpcoming) return <span className="text-xs font-semibold text-gray-600 bg-gray-100 px-2 py-1 rounded">Upcoming</span>
    return <span className="text-xs font-semibold text-gray-600 bg-gray-100 px-2 py-1 rounded">Completed</span>
  }

  return (
    <Link href={`/dashboard/athletes/${athleteId}/plans/${macrocycle.id}`}>
      <div className={`border-2 rounded-lg p-6 cursor-pointer hover:shadow-md transition-shadow ${getStatusColor()}`}>
        <div className="flex items-start justify-between mb-4">
          <div>
            <h3 className="text-lg font-bold text-gray-900">{macrocycle.name}</h3>
            {macrocycle.description && (
              <p className="text-sm text-gray-600 mt-1">{macrocycle.description}</p>
            )}
          </div>
          <div>{getStatusBadge()}</div>
        </div>

        <div className="space-y-2 mb-4 text-sm text-gray-600">
          <div>
            <span className="font-semibold text-gray-700">Duration:</span> {formatDate(startDate)} to {formatDate(endDate)}
          </div>
          {macrocycle.goal && (
            <div>
              <span className="font-semibold text-gray-700">Goal:</span> {macrocycle.goal}
            </div>
          )}
          <div>
            <span className="font-semibold text-gray-700">Phases:</span> {macrocycle.mesocycles?.length || 0}
          </div>
        </div>

        <div className="flex items-center text-blue-600 text-sm font-medium">
          View Details <ChevronRight className="ml-2 w-4 h-4" />
        </div>
      </div>
    </Link>
  )
}
