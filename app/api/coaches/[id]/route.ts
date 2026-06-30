import { NextRequest } from 'next/server'
import { prisma } from '@/lib/db'
import { getAuthToken, verifyToken } from '@/lib/auth'
import { updateCoachSchema } from '@/lib/validations'
import { createSuccessResponse, createErrorResponse } from '@/lib/api'

interface Params {
  id: string
}

/**
 * GET /api/coaches/[id] - Get coach details
 */
export async function GET(request: NextRequest, { params }: { params: Promise<Params> }) {
  try {
    const { id } = await params
    const token = await getAuthToken()

    if (!token) {
      return createErrorResponse(401, 'Unauthorized')
    }

    const payload = verifyToken(token)
    if (!payload || !payload.organizationId) {
      return createErrorResponse(401, 'Invalid token')
    }

    const coach = await prisma.coach.findUnique({
      where: { id },
      include: {
        user: {
          select: {
            id: true,
            email: true,
            firstName: true,
            lastName: true,
            profileImage: true,
            phone: true,
          },
        },
        athletes: {
          include: {
            user: {
              select: {
                firstName: true,
                lastName: true,
              },
            },
          },
        },
      },
    })

    if (!coach || coach.organizationId !== payload.organizationId) {
      return createErrorResponse(404, 'Coach not found')
    }

    return createSuccessResponse(coach)
  } catch (error) {
    console.error('[COACHES] Get detail error:', error)
    return createErrorResponse(500, 'Internal server error')
  }
}

/**
 * PUT /api/coaches/[id] - Update coach
 */
export async function PUT(request: NextRequest, { params }: { params: Promise<Params> }) {
  try {
    const { id } = await params
    const token = await getAuthToken()

    if (!token) {
      return createErrorResponse(401, 'Unauthorized')
    }

    const payload = verifyToken(token)
    if (!payload || !payload.organizationId) {
      return createErrorResponse(401, 'Invalid token')
    }

    const coach = await prisma.coach.findUnique({
      where: { id },
    })

    if (!coach || coach.organizationId !== payload.organizationId) {
      return createErrorResponse(404, 'Coach not found')
    }

    // Only admins or the coach themselves can update
    if (payload.role === 'HEAD_COACH' && coach.userId !== payload.userId) {
      return createErrorResponse(403, 'Insufficient permissions')
    }

    const body = await request.json()

    // Validate input
    const validation = updateCoachSchema.safeParse(body)
    if (!validation.success) {
      return createErrorResponse(400, 'Validation error', validation.error.flatten())
    }

    const updated = await prisma.coach.update({
      where: { id },
      data: {
        specialization: validation.data.specialization,
        certification: validation.data.certification,
        yearsOfExperience: validation.data.yearsOfExperience,
      },
      include: {
        user: true,
      },
    })

    return createSuccessResponse(updated)
  } catch (error) {
    console.error('[COACHES] Update error:', error)
    return createErrorResponse(500, 'Internal server error')
  }
}

/**
 * DELETE /api/coaches/[id] - Delete coach
 */
export async function DELETE(request: NextRequest, { params }: { params: Promise<Params> }) {
  try {
    const { id } = await params
    const token = await getAuthToken()

    if (!token) {
      return createErrorResponse(401, 'Unauthorized')
    }

    const payload = verifyToken(token)
    if (!payload || !payload.organizationId) {
      return createErrorResponse(401, 'Invalid token')
    }

    // Only admins can delete
    if (!['SUPER_ADMIN', 'ORGANIZATION_ADMIN'].includes(payload.role)) {
      return createErrorResponse(403, 'Insufficient permissions')
    }

    const coach = await prisma.coach.findUnique({
      where: { id },
    })

    if (!coach || coach.organizationId !== payload.organizationId) {
      return createErrorResponse(404, 'Coach not found')
    }

    // Delete coach
    await prisma.coach.delete({
      where: { id },
    })

    return createSuccessResponse({ message: 'Coach deleted successfully' })
  } catch (error) {
    console.error('[COACHES] Delete error:', error)
    return createErrorResponse(500, 'Internal server error')
  }
}
