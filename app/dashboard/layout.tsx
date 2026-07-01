'use client'

import { useEffect } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { useAuth } from '@/lib/hooks/useAuth'
import { Button } from '@/components/ui/button'
import { LogOut, Menu, X } from 'lucide-react'
import { useState } from 'react'

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const router = useRouter()
  const { user, isLoading, logout } = useAuth()
  const [sidebarOpen, setSidebarOpen] = useState(true)

  useEffect(() => {
    if (!isLoading && !user) {
      router.push('/auth/login')
    }
  }, [user, isLoading, router])

  const handleLogout = async () => {
    await logout()
    router.push('/auth/login')
  }

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold">Loading...</h1>
        </div>
      </div>
    )
  }

  if (!user) {
    return null
  }

  const navigation = [
    { name: 'Home', href: '/dashboard', role: ['SUPER_ADMIN', 'HEAD_COACH', 'ATHLETE'] },
    { name: 'Athletes', href: '/dashboard/athletes', role: ['SUPER_ADMIN', 'HEAD_COACH', 'ASSISTANT_COACH'] },
    { name: 'Coaches', href: '/dashboard/coaches', role: ['SUPER_ADMIN'] },
    { name: 'Training Plans', href: '/dashboard/plans', role: ['SUPER_ADMIN', 'HEAD_COACH', 'ASSISTANT_COACH'] },
    { name: 'My Profile', href: '/dashboard/profile', role: ['SUPER_ADMIN', 'HEAD_COACH', 'ATHLETE'] },
  ]

  const visibleNav = navigation.filter((item) => item.role.includes(user.role as any))

  return (
    <div className="flex h-screen bg-gray-50">
      {/* Sidebar */}
      <aside
        className={`${
          sidebarOpen ? 'w-64' : 'w-20'
        } border-r border-gray-200 bg-white transition-all duration-300 ease-in-out`}
      >
        <div className="flex flex-col h-full">
          {/* Logo */}
          <div className="flex items-center justify-between border-b border-gray-200 p-4">
            <h1 className={`font-bold text-xl ${!sidebarOpen && 'hidden'}`}>AMS</h1>
            <button
              onClick={() => setSidebarOpen(!sidebarOpen)}
              className="p-1 rounded hover:bg-gray-100"
            >
              {sidebarOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>

          {/* Navigation */}
          <nav className="flex-1 overflow-y-auto p-4 space-y-2">
            {visibleNav.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center px-4 py-2 rounded text-sm font-medium transition-colors ${
                  sidebarOpen ? '' : 'justify-center'
                } hover:bg-blue-50 text-gray-700 hover:text-blue-600`}
              >
                <span>{item.name}</span>
              </Link>
            ))}
          </nav>

          {/* User Info & Logout */}
          <div className="border-t border-gray-200 p-4">
            <div className={`mb-4 ${!sidebarOpen && 'hidden'}`}>
              <p className="text-xs font-semibold text-gray-500">Logged in as</p>
              <p className="text-sm font-medium text-gray-900 truncate">{user.email}</p>
              <p className="text-xs text-gray-600">{user.role}</p>
            </div>
            <Button
              onClick={handleLogout}
              variant="outline"
              className={`w-full ${!sidebarOpen && 'p-0'}`}
            >
              {sidebarOpen ? (
                <>
                  <LogOut className="mr-2 h-4 w-4" />
                  Logout
                </>
              ) : (
                <LogOut className="h-4 w-4" />
              )}
            </Button>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-auto">
        <div className="p-8">
          {children}
        </div>
      </main>
    </div>
  )
}
