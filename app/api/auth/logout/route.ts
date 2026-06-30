import { NextRequest } from 'next/server'
import { clearAuthCookie } from '@/lib/auth'
import { createSuccessResponse } from '@/lib/api'

export async function POST(request: NextRequest) {
  try {
    await clearAuthCookie()
    return createSuccessResponse({ message: 'Logged out successfully' })
  } catch (error) {
    console.error('[AUTH] Logout error:', error)
    return createSuccessResponse({ message: 'Logged out' })
  }
}
