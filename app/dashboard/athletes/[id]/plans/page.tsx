'use client'

import { useParams } from 'next/navigation'
import { useAuth } from '@/lib/hooks/useAuth'
import { useMacrocycles } from '@/lib/hooks/usePlans'
import { CreateMacrocycleForm } from '@/components/CreateMacrocycleForm'
import { MacrocycleCard } from '@/components/MacrocycleCard'
import { useRouter } from 'next/navigation'

export default function AthletePlansPage() {
  const params = useParams()
  const router = useRouter()
  const athleteId = params.id as string
  const { user } = useAuth()

  const { macrocycles, isLoading, createMacrocycle } = useMacrocycles(athleteId)

  const handleCreateMacrocycle = async (data: any) => {
    await createMacrocycle(data)
  }

  if (isLoading) {
    return (
      <div className="flex justify-center items-center py-12">
        <div className="text-gray-500">Loading training plans...</div>
      </div>
    )
  }

  const canCreatePlan =
    user?.role === 'SUPER_ADMIN' ||
    user?.role === 'ORGANIZATION_ADMIN' ||
    user?.role === 'HEAD_COACH' ||
    user?.role === 'ASSISTANT_COACH'

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Training Plans</h1>
        <p className="text-gray-600 mt-2">Manage periodized training plans for this athlete</p>
      </div>

      {canCreatePlan && (
        <CreateMacrocycleForm athleteId={athleteId} onSubmit={handleCreateMacrocycle} />
      )}

      {macrocycles.length === 0 ? (
        <div className="text-center py-12 bg-gray-50 rounded-lg border-2 border-dashed border-gray-300">
          <h3 className="text-gray-600 font-medium mb-2">No training plans yet</h3>
          {canCreatePlan && (
            <p className="text-gray-500 text-sm">Create a new training plan to get started</p>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {macrocycles.map((macrocycle) => (
            <MacrocycleCard
              key={macrocycle.id}
              macrocycle={macrocycle}
              athleteId={athleteId}
            />
          ))}
        </div>
      )}
    </div>
  )
}
