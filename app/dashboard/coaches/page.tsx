'use client'

import Link from 'next/link'
import { useState } from 'react'
import { useCoaches } from '@/lib/hooks/useData'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'

export default function CoachesPage() {
  const { coaches, isLoading, createCoach } = useCoaches()
  const [showForm, setShowForm] = useState(false)
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    specialization: '',
    certification: '',
    yearsOfExperience: '',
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
        ...(formData.specialization && { specialization: formData.specialization }),
        ...(formData.certification && { certification: formData.certification }),
        ...(formData.yearsOfExperience && {
          yearsOfExperience: parseInt(formData.yearsOfExperience),
        }),
      }
      const result = await createCoach(payload)
      setSuccess(
        `Coach created! Login email: ${result.user.email} | Temporary password: ${result.temporaryPassword}`
      )
      setFormData({
        firstName: '',
        lastName: '',
        email: '',
        specialization: '',
        certification: '',
        yearsOfExperience: '',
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
        <h1 className="text-3xl font-bold text-gray-900">Coaches</h1>
        <Button
          onClick={() => setShowForm(!showForm)}
          className="bg-blue-600 hover:bg-blue-700"
        >
          {showForm ? 'Cancel' : 'Add Coach'}
        </Button>
      </div>

      {success && (
        <div className="rounded-md bg-green-50 p-4 text-sm text-green-800">{success}</div>
      )}

      {/* Form */}
      {showForm && (
        <div className="rounded-lg border border-gray-200 bg-white p-6">
          <h2 className="mb-4 text-lg font-semibold">Add New Coach</h2>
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
                name="specialization"
                placeholder="Specialization (Optional)"
                value={formData.specialization}
                onChange={handleChange}
              />
              <Input
                name="certification"
                placeholder="Certification (Optional)"
                value={formData.certification}
                onChange={handleChange}
              />
            </div>

            <Input
              name="yearsOfExperience"
              type="number"
              placeholder="Years of Experience (Optional)"
              value={formData.yearsOfExperience}
              onChange={handleChange}
            />

            <div className="flex gap-4">
              <Button type="submit" disabled={loading} className="bg-blue-600 hover:bg-blue-700">
                {loading ? 'Creating...' : 'Create Coach'}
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

      {/* Coaches List */}
      <div className="rounded-lg border border-gray-200 bg-white shadow-sm">
        {isLoading ? (
          <div className="p-8 text-center text-gray-600">Loading coaches...</div>
        ) : coaches?.length === 0 ? (
          <div className="p-8 text-center text-gray-600">
            No coaches yet. Click &quot;Add Coach&quot; to get started.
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
                    Specialization
                  </th>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">
                    Experience
                  </th>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {coaches?.map((coach) => (
                  <tr key={coach.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 text-sm">
                      <span className="font-medium text-gray-900">
                        {coach.user.firstName} {coach.user.lastName}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-600">
                      {coach.user.email}
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-600">
                      {coach.specialization || '—'}
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-600">
                      {coach.yearsOfExperience ? `${coach.yearsOfExperience} years` : '—'}
                    </td>
                    <td className="px-6 py-4 text-sm">
                      <Link href={`/dashboard/coaches/${coach.id}`} className="text-blue-600 hover:text-blue-700">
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
