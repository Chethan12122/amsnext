import { NextRequest } from 'next/server'
import { prisma } from '@/lib/db'
import { getAuthToken, verifyToken, resolveOrganizationId } from '@/lib/auth'
import { createSuccessResponse, createErrorResponse } from '@/lib/api'

export async function GET(request: NextRequest) {
  try {
    const token = await getAuthToken()

    if (!token) {
      return createErrorResponse(401, 'Unauthorized')
    }

    const payload = verifyToken(token)
    if (!payload) {
      return createErrorResponse(401, 'Invalid token')
    }

    // Get user details from database
    const user = await prisma.user.findUnique({
      where: { id: payload.userId },
      select: {
        id: true,
        email: true,
        firstName: true,
        lastName: true,
        role: true,
        organizationId: true,
        profileImage: true,
        phone: true,
        active: true,
      },
    })

    if (!user) {
      return createErrorResponse(404, 'User not found')
    }

    const organizationId = await resolveOrganizationId(user.id, user.organizationId)

    return createSuccessResponse({
      ...user,
      organizationId: organizationId ?? null,
    })
  } catch (error) {
    console.error('[AUTH] Get current user error:', error)
    return createErrorResponse(500, 'Internal server error')
  }
}
