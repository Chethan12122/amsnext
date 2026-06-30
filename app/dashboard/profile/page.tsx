'use client'

import { useAuth } from '@/lib/hooks/useAuth'

export default function ProfilePage() {
  const { user } = useAuth()

  if (!user) {
    return <div>Loading...</div>
  }

  return (
    <div className="space-y-6 max-w-2xl">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">My Profile</h1>
      </div>

      <div className="rounded-lg border border-gray-200 bg-white p-6">
        <div className="space-y-6">
          {/* Profile Info */}
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
            <div>
              <p className="text-sm font-medium text-gray-600">First Name</p>
              <p className="mt-1 text-lg font-semibold text-gray-900">
                {user.firstName}
              </p>
            </div>
            <div>
              <p className="text-sm font-medium text-gray-600">Last Name</p>
              <p className="mt-1 text-lg font-semibold text-gray-900">
                {user.lastName}
              </p>
            </div>
          </div>

          <div>
            <p className="text-sm font-medium text-gray-600">Email</p>
            <p className="mt-1 text-lg text-gray-900">{user.email}</p>
          </div>

          <div>
            <p className="text-sm font-medium text-gray-600">Role</p>
            <p className="mt-1 text-lg text-gray-900 capitalize">
              {user.role.replace('_', ' ').toLowerCase()}
            </p>
          </div>

          {user.organizationId && (
            <div>
              <p className="text-sm font-medium text-gray-600">Organization ID</p>
              <p className="mt-1 font-mono text-sm text-gray-600">
                {user.organizationId}
              </p>
            </div>
          )}

          {user.phone && (
            <div>
              <p className="text-sm font-medium text-gray-600">Phone</p>
              <p className="mt-1 text-lg text-gray-900">{user.phone}</p>
            </div>
          )}
        </div>
      </div>

      <div className="rounded-lg border border-blue-200 bg-blue-50 p-4">
        <p className="text-sm text-blue-900">
          ℹ️ Profile editing features will be available soon. Contact your administrator
          to update your information.
        </p>
      </div>
    </div>
  )
}
