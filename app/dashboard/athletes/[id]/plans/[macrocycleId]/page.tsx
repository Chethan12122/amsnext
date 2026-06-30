'use client'

import { useParams, useRouter } from 'next/navigation'
import { useAuth } from '@/lib/hooks/useAuth'
import { useMacrocycles, useMesocycles } from '@/lib/hooks/usePlans'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { ChevronLeft } from 'lucide-react'
import { useState } from 'react'
import { api } from '@/lib/hooks/useAuth'
import { formatDate } from '@/lib/utils'

export default function PlanDetailsPage() {
  const params = useParams()
  const router = useRouter()
  const athleteId = params.id as string
  const macrocycleId = params.macrocycleId as string
  const { user } = useAuth()

  const { macrocycles } = useMacrocycles(athleteId)
  const macrocycle = macrocycles.find((m) => m.id === macrocycleId)

  const { mesocycles, isLoading: mesocyclesLoading, createMesocycle } = useMesocycles(macrocycleId)

  const [showMesocycleForm, setShowMesocycleForm] = useState(false)
  const [mesocycleForm, setMesocycleForm] = useState({
    name: '',
    phase: 'Preparation',
    startDate: '',
    endDate: '',
    focus: '',
  })
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)

  const handleCreateMesocycle = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    setLoading(true)

    try {
      await createMesocycle({
        name: mesocycleForm.name,
        phase: mesocycleForm.phase,
        startDate: mesocycleForm.startDate,
        endDate: mesocycleForm.endDate,
        focus: mesocycleForm.focus || undefined,
      })
      setMesocycleForm({
        name: '',
        phase: 'Preparation',
        startDate: '',
        endDate: '',
        focus: '',
      })
      setShowMesocycleForm(false)
    } catch (err: any) {
      setError(err.message || 'Failed to create phase')
    } finally {
      setLoading(false)
    }
  }

  const canEditPlan =
    user?.role === 'SUPER_ADMIN' ||
    user?.role === 'ORGANIZATION_ADMIN' ||
    user?.role === 'HEAD_COACH' ||
    user?.role === 'ASSISTANT_COACH'

  if (!macrocycle) {
    return (
      <div className="flex justify-center items-center py-12">
        <div className="text-gray-500">Loading plan...</div>
      </div>
    )
  }

  const startDate = new Date(macrocycle.startDate)
  const endDate = new Date(macrocycle.endDate)

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex items-center gap-4 mb-8">
        <Button
          variant="outline"
          onClick={() => router.back()}
          className="flex items-center gap-2"
        >
          <ChevronLeft className="w-4 h-4" />
          Back
        </Button>
      </div>

      <div>
        <h1 className="text-3xl font-bold text-gray-900">{macrocycle.name}</h1>
        <p className="text-gray-600 mt-2">{macrocycle.description}</p>
        <div className="mt-4 space-y-2 text-sm text-gray-600">
          <div>
            <span className="font-semibold text-gray-700">Duration:</span> {formatDate(startDate)} to {formatDate(endDate)}
          </div>
          {macrocycle.goal && (
            <div>
              <span className="font-semibold text-gray-700">Goal:</span> {macrocycle.goal}
            </div>
          )}
        </div>
      </div>

      {/* Training Phases Section */}
      <div className="bg-white border border-gray-200 rounded-lg p-6">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-bold text-gray-900">Training Phases</h2>
          {canEditPlan && !showMesocycleForm && (
            <Button
              onClick={() => setShowMesocycleForm(true)}
              className="bg-blue-600 hover:bg-blue-700"
            >
              + Add Phase
            </Button>
          )}
        </div>

        {/* Create Mesocycle Form */}
        {showMesocycleForm && (
          <form onSubmit={handleCreateMesocycle} className="mb-6 p-4 bg-gray-50 rounded-lg border border-gray-200">
            <h3 className="font-bold text-gray-900 mb-4">Create New Training Phase</h3>

            {error && (
              <div className="mb-4 p-3 bg-red-100 border border-red-400 text-red-700 rounded">
                {error}
              </div>
            )}

            <div className="grid grid-cols-2 gap-4 mb-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Phase Name *</label>
                <Input
                  type="text"
                  value={mesocycleForm.name}
                  onChange={(e) => setMesocycleForm({ ...mesocycleForm, name: e.target.value })}
                  placeholder="e.g., Preparation Phase"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Phase Type *</label>
                <select
                  value={mesocycleForm.phase}
                  onChange={(e) => setMesocycleForm({ ...mesocycleForm, phase: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option>Preparation</option>
                  <option>Competition</option>
                  <option>Transition</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4 mb-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Start Date *</label>
                <Input
                  type="date"
                  value={mesocycleForm.startDate}
                  onChange={(e) => setMesocycleForm({ ...mesocycleForm, startDate: e.target.value })}
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">End Date *</label>
                <Input
                  type="date"
                  value={mesocycleForm.endDate}
                  onChange={(e) => setMesocycleForm({ ...mesocycleForm, endDate: e.target.value })}
                  required
                />
              </div>
            </div>

            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 mb-1">Focus Area</label>
              <Input
                type="text"
                value={mesocycleForm.focus}
                onChange={(e) => setMesocycleForm({ ...mesocycleForm, focus: e.target.value })}
                placeholder="e.g., Aerobic conditioning and technique"
              />
            </div>

            <div className="flex gap-2">
              <Button
                type="submit"
                disabled={loading || !mesocycleForm.name || !mesocycleForm.startDate || !mesocycleForm.endDate}
                className="bg-blue-600 hover:bg-blue-700"
              >
                {loading ? 'Creating...' : 'Create Phase'}
              </Button>
              <Button
                type="button"
                onClick={() => setShowMesocycleForm(false)}
                variant="outline"
              >
                Cancel
              </Button>
            </div>
          </form>
        )}

        {/* Mesocycles List */}
        {mesocyclesLoading ? (
          <div className="text-center py-8 text-gray-500">Loading phases...</div>
        ) : mesocycles.length === 0 ? (
          <div className="text-center py-8 text-gray-500">
            {canEditPlan ? 'No training phases yet. Create one to get started.' : 'No training phases available.'}
          </div>
        ) : (
          <div className="space-y-4">
            {mesocycles.map((mesocycle) => (
              <div
                key={mesocycle.id}
                className="border-l-4 border-blue-600 bg-blue-50 p-4 rounded-r-lg"
              >
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <h3 className="font-bold text-gray-900">{mesocycle.name}</h3>
                    <div className="mt-2 text-sm text-gray-600 space-y-1">
                      <div>
                        <span className="font-semibold">Type:</span> {mesocycle.phase}
                      </div>
                      <div>
                        <span className="font-semibold">Duration:</span> {formatDate(new Date(mesocycle.startDate))} to {formatDate(new Date(mesocycle.endDate))}
                      </div>
                      {mesocycle.focus && (
                        <div>
                          <span className="font-semibold">Focus:</span> {mesocycle.focus}
                        </div>
                      )}
                      <div>
                        <span className="font-semibold">Weeks:</span> {mesocycle.microcycles?.length || 0}
                      </div>
                    </div>
                  </div>
                  <Button
                    variant="outline"
                    onClick={() => router.push(`/dashboard/athletes/${athleteId}/plans/${macrocycleId}/${mesocycle.id}`)}
                  >
                    View Details
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
