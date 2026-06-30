'use client'

import { useAuth } from '@/lib/hooks/useAuth'
import { useAthletes } from '@/lib/hooks/useData'
import { useCoaches } from '@/lib/hooks/useData'

export default function DashboardHome() {
  const { user } = useAuth()
  const { athletes } = useAthletes()
  const { coaches } = useCoaches()

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">
          Welcome, {user?.firstName}!
        </h1>
        <p className="mt-2 text-gray-600">
          Here&apos;s your athletic management dashboard
        </p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {/* Athletes Card */}
        {user?.role !== 'ATHLETE' && (
          <div className="rounded-lg border border-gray-200 bg-white p-6 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Total Athletes</p>
                <p className="mt-2 text-3xl font-bold text-gray-900">
                  {athletes?.length || 0}
                </p>
              </div>
              <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-blue-100">
                <span className="text-2xl">👥</span>
              </div>
            </div>
          </div>
        )}

        {/* Coaches Card */}
        {user?.role === 'SUPER_ADMIN' && (
          <div className="rounded-lg border border-gray-200 bg-white p-6 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Total Coaches</p>
                <p className="mt-2 text-3xl font-bold text-gray-900">
                  {coaches?.length || 0}
                </p>
              </div>
              <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-green-100">
                <span className="text-2xl">👨‍🏫</span>
              </div>
            </div>
          </div>
        )}

        {/* Welcome Card */}
        <div className="rounded-lg border border-gray-200 bg-white p-6 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Your Role</p>
              <p className="mt-2 text-lg font-bold text-gray-900 capitalize">
                {user?.role?.replace('_', ' ').toLowerCase()}
              </p>
            </div>
            <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-purple-100">
              <span className="text-2xl">⭐</span>
            </div>
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="rounded-lg border border-gray-200 bg-white p-6 shadow-sm">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">Quick Links</h2>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {user?.role !== 'ATHLETE' && (
            <a
              href="/dashboard/athletes"
              className="rounded-lg border border-gray-200 p-4 hover:border-blue-400 hover:bg-blue-50 transition-colors"
            >
              <p className="font-medium text-gray-900">Manage Athletes</p>
              <p className="mt-1 text-sm text-gray-600">View and manage your athletes</p>
            </a>
          )}

          {user?.role === 'SUPER_ADMIN' && (
            <a
              href="/dashboard/coaches"
              className="rounded-lg border border-gray-200 p-4 hover:border-green-400 hover:bg-green-50 transition-colors"
            >
              <p className="font-medium text-gray-900">Manage Coaches</p>
              <p className="mt-1 text-sm text-gray-600">Add and manage coaches</p>
            </a>
          )}

          {(user?.role === 'HEAD_COACH' || user?.role === 'ASSISTANT_COACH') && (
            <a
              href="/dashboard/plans"
              className="rounded-lg border border-gray-200 p-4 hover:border-indigo-400 hover:bg-indigo-50 transition-colors"
            >
              <p className="font-medium text-gray-900">Training Plans</p>
              <p className="mt-1 text-sm text-gray-600">Manage periodized training plans</p>
            </a>
          )}

          <a
            href="/dashboard/profile"
            className="rounded-lg border border-gray-200 p-4 hover:border-purple-400 hover:bg-purple-50 transition-colors"
          >
            <p className="font-medium text-gray-900">My Profile</p>
            <p className="mt-1 text-sm text-gray-600">Update your profile</p>
          </a>
        </div>
      </div>

      {/* Getting Started */}
      <div className="rounded-lg border border-yellow-200 bg-yellow-50 p-6">
        <h3 className="font-semibold text-yellow-900">Getting Started</h3>
        <ul className="mt-3 space-y-2 text-sm text-yellow-800">
          <li>✓ Create or join an organization</li>
          <li>✓ Add athletes and coaches</li>
          <li>✓ Create periodized training plans (Macrocycle → Mesocycle → Microcycle)</li>
          <li>✓ Create training sessions and exercises</li>
          <li>✓ Track athlete performance and wellness</li>
        </ul>
      </div>
    </div>
  )
}
