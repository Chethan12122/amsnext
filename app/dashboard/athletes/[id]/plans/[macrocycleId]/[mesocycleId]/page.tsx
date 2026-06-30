'use client'

import { useParams, useRouter } from 'next/navigation'
import { useAuth } from '@/lib/hooks/useAuth'
import { useMacrocycles, useMesocycles, useMicrocycles } from '@/lib/hooks/usePlans'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { ChevronLeft } from 'lucide-react'
import { useState } from 'react'
import { formatDate } from '@/lib/utils'

export default function MesocycleDetailsPage() {
  const params = useParams()
  const router = useRouter()
  const athleteId = params.id as string
  const macrocycleId = params.macrocycleId as string
  const mesocycleId = params.mesocycleId as string
  const { user } = useAuth()

  const { macrocycles } = useMacrocycles(athleteId)
  const { mesocycles } = useMesocycles(macrocycleId)
  const { microcycles, isLoading: microcyclesLoading, createMicrocycle } = useMicrocycles(mesocycleId)

  const mesocycle = mesocycles.find((m) => m.id === mesocycleId)
  const macrocycle = macrocycles.find((m) => m.id === macrocycleId)

  const [showMicrocycleForm, setShowMicrocycleForm] = useState(false)
  const [microcycleForm, setMicrocycleForm] = useState({
    weekNumber: microcycles.length + 1,
    startDate: '',
    endDate: '',
    focus: '',
  })
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)

  const handleCreateMicrocycle = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    setLoading(true)

    try {
      await createMicrocycle({
        weekNumber: parseInt(microcycleForm.weekNumber.toString()),
        startDate: microcycleForm.startDate,
        endDate: microcycleForm.endDate,
        focus: microcycleForm.focus || undefined,
      })
      setMicrocycleForm({
        weekNumber: microcycles.length + 2,
        startDate: '',
        endDate: '',
        focus: '',
      })
      setShowMicrocycleForm(false)
    } catch (err: any) {
      setError(err.message || 'Failed to create week')
    } finally {
      setLoading(false)
    }
  }

  const canEditPlan =
    user?.role === 'SUPER_ADMIN' ||
    user?.role === 'ORGANIZATION_ADMIN' ||
    user?.role === 'HEAD_COACH' ||
    user?.role === 'ASSISTANT_COACH'

  if (!mesocycle || !macrocycle) {
    return (
      <div className="flex justify-center items-center py-12">
        <div className="text-gray-500">Loading...</div>
      </div>
    )
  }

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

      {/* Breadcrumb & Title */}
      <div>
        <div className="text-sm text-gray-600 mb-2">
          {macrocycle.name} &gt; {mesocycle.name}
        </div>
        <h1 className="text-3xl font-bold text-gray-900">{mesocycle.name}</h1>
        <div className="mt-4 space-y-2 text-sm text-gray-600">
          <div>
            <span className="font-semibold text-gray-700">Type:</span> {mesocycle.phase}
          </div>
          <div>
            <span className="font-semibold text-gray-700">Duration:</span>{' '}
            {formatDate(new Date(mesocycle.startDate))} to {formatDate(new Date(mesocycle.endDate))}
          </div>
          {mesocycle.focus && (
            <div>
              <span className="font-semibold text-gray-700">Focus:</span> {mesocycle.focus}
            </div>
          )}
        </div>
      </div>

      {/* Training Weeks Section */}
      <div className="bg-white border border-gray-200 rounded-lg p-6">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-bold text-gray-900">Training Weeks</h2>
          {canEditPlan && !showMicrocycleForm && (
            <Button
              onClick={() => setShowMicrocycleForm(true)}
              className="bg-blue-600 hover:bg-blue-700"
            >
              + Add Week
            </Button>
          )}
        </div>

        {/* Create Microcycle Form */}
        {showMicrocycleForm && (
          <form onSubmit={handleCreateMicrocycle} className="mb-6 p-4 bg-gray-50 rounded-lg border border-gray-200">
            <h3 className="font-bold text-gray-900 mb-4">Create Training Week</h3>

            {error && (
              <div className="mb-4 p-3 bg-red-100 border border-red-400 text-red-700 rounded">
                {error}
              </div>
            )}

            <div className="grid grid-cols-2 gap-4 mb-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Week Number *</label>
                <Input
                  type="number"
                  value={microcycleForm.weekNumber}
                  onChange={(e) => setMicrocycleForm({ ...microcycleForm, weekNumber: parseInt(e.target.value) })}
                  min="1"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Start Date *</label>
                <Input
                  type="date"
                  value={microcycleForm.startDate}
                  onChange={(e) => setMicrocycleForm({ ...microcycleForm, startDate: e.target.value })}
                  required
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4 mb-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">End Date *</label>
                <Input
                  type="date"
                  value={microcycleForm.endDate}
                  onChange={(e) => setMicrocycleForm({ ...microcycleForm, endDate: e.target.value })}
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Focus Area</label>
                <Input
                  type="text"
                  value={microcycleForm.focus}
                  onChange={(e) => setMicrocycleForm({ ...microcycleForm, focus: e.target.value })}
                  placeholder="e.g., Speed work"
                />
              </div>
            </div>

            <div className="flex gap-2">
              <Button
                type="submit"
                disabled={loading || !microcycleForm.startDate || !microcycleForm.endDate}
                className="bg-blue-600 hover:bg-blue-700"
              >
                {loading ? 'Creating...' : 'Create Week'}
              </Button>
              <Button
                type="button"
                onClick={() => setShowMicrocycleForm(false)}
                variant="outline"
              >
                Cancel
              </Button>
            </div>
          </form>
        )}

        {/* Microcycles List */}
        {microcyclesLoading ? (
          <div className="text-center py-8 text-gray-500">Loading weeks...</div>
        ) : microcycles.length === 0 ? (
          <div className="text-center py-8 text-gray-500">
            {canEditPlan ? 'No training weeks yet. Create one to get started.' : 'No training weeks available.'}
          </div>
        ) : (
          <div className="space-y-3">
            {microcycles.map((microcycle) => (
              <div
                key={microcycle.id}
                className="border-l-4 border-green-600 bg-green-50 p-4 rounded-r-lg hover:shadow-md transition-shadow cursor-pointer"
                onClick={() =>
                  router.push(
                    `/dashboard/athletes/${athleteId}/plans/${macrocycleId}/${mesocycleId}/${microcycle.id}`
                  )
                }
              >
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <h4 className="font-bold text-gray-900">Week {microcycle.weekNumber}</h4>
                    <div className="mt-2 text-sm text-gray-600 space-y-1">
                      <div>
                        <span className="font-semibold">Duration:</span>{' '}
                        {formatDate(new Date(microcycle.startDate))} to {formatDate(new Date(microcycle.endDate))}
                      </div>
                      {microcycle.focus && (
                        <div>
                          <span className="font-semibold">Focus:</span> {microcycle.focus}
                        </div>
                      )}
                      <div>
                        <span className="font-semibold">Sessions:</span> {microcycle.sessions?.length || 0}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
