'use client'

import Link from 'next/link'
import { useState } from 'react'
import { useAthletes } from '@/lib/hooks/useData'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'

export default function AthletesPage() {
  const { athletes, isLoading, createAthlete } = useAthletes()
  const [showForm, setShowForm] = useState(false)
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    sport: '',
    position: '',
  })
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    setSuccess(null)
    setLoading(true)

    try {
      const payload = {
        firstName: formData.firstName,
        lastName: formData.lastName,
        email: formData.email,
        ...(formData.sport && { sport: formData.sport }),
        ...(formData.position && { position: formData.position }),
      }
      const result = await createAthlete(payload)
      setSuccess(
        `Athlete created! Login email: ${result.user.email} | Temporary password: ${result.temporaryPassword}`
      )
      setFormData({
        firstName: '',
        lastName: '',
        email: '',
        sport: '',
        position: '',
      })
      setShowForm(false)
    } catch (err: any) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }))
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold text-gray-900">Athletes</h1>
        <Button
          onClick={() => setShowForm(!showForm)}
          className="bg-blue-600 hover:bg-blue-700"
        >
          {showForm ? 'Cancel' : 'Add Athlete'}
        </Button>
      </div>

      {success && (
        <div className="rounded-md bg-green-50 p-4 text-sm text-green-800">{success}</div>
      )}

      {/* Form */}
      {showForm && (
        <div className="rounded-lg border border-gray-200 bg-white p-6">
          <h2 className="mb-4 text-lg font-semibold">Add New Athlete</h2>
          <form onSubmit={handleSubmit} className="space-y-4">
            {error && (
              <div className="rounded-md bg-red-50 p-3 text-sm text-red-700">{error}</div>
            )}

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Input
                name="firstName"
                placeholder="First Name *"
                value={formData.firstName}
                onChange={handleChange}
                required
              />
              <Input
                name="lastName"
                placeholder="Last Name *"
                value={formData.lastName}
                onChange={handleChange}
                required
              />
            </div>

            <Input
              name="email"
              type="email"
              placeholder="Email *"
              value={formData.email}
              onChange={handleChange}
              required
            />

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Input
                name="sport"
                placeholder="Sport (Optional)"
                value={formData.sport}
                onChange={handleChange}
              />
              <Input
                name="position"
                placeholder="Position (Optional)"
                value={formData.position}
                onChange={handleChange}
              />
            </div>

            <div className="flex gap-4">
              <Button type="submit" disabled={loading} className="bg-blue-600 hover:bg-blue-700">
                {loading ? 'Creating...' : 'Create Athlete'}
              </Button>
              <Button
                type="button"
                onClick={() => setShowForm(false)}
                variant="outline"
              >
                Cancel
              </Button>
            </div>
          </form>
        </div>
      )}

      {/* Athletes List */}
      <div className="rounded-lg border border-gray-200 bg-white shadow-sm">
        {isLoading ? (
          <div className="p-8 text-center text-gray-600">Loading athletes...</div>
        ) : athletes?.length === 0 ? (
          <div className="p-8 text-center text-gray-600">
            No athletes yet. Click &quot;Add Athlete&quot; to get started.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="border-b border-gray-200 bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">
                    Name
                  </th>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">
                    Email
                  </th>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">
                    Sport
                  </th>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">
                    Position
                  </th>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {athletes?.map((athlete) => (
                  <tr key={athlete.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 text-sm">
                      <span className="font-medium text-gray-900">
                        {athlete.user.firstName} {athlete.user.lastName}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-600">
                      {athlete.user.email}
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-600">
                      {athlete.sport || '—'}
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-600">
                      {athlete.position || '—'}
                    </td>
                    <td className="px-6 py-4 text-sm">
                      <Link href={`/dashboard/athletes/${athlete.id}`} className="text-blue-600 hover:text-blue-700">
                        View
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}
