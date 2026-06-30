import { NextRequest } from 'next/server'
import { prisma } from '@/lib/db'
import { getAuthToken, verifyToken } from '@/lib/auth'
import { updateAthleteSchema } from '@/lib/validations'
import { createSuccessResponse, createErrorResponse } from '@/lib/api'

interface Params {
  id: string
}

/**
 * GET /api/athletes/[id] - Get athlete details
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

    const athlete = await prisma.athlete.findUnique({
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
        headCoach: {
          select: {
            id: true,
            user: {
              select: {
                firstName: true,
                lastName: true,
              },
            },
          },
        },
        bodyMeasurements: {
          orderBy: { measurementDate: 'desc' },
          take: 5,
        },
        performanceTests: {
          orderBy: { testDate: 'desc' },
          take: 5,
        },
      },
    })

    if (!athlete || athlete.organizationId !== payload.organizationId) {
      return createErrorResponse(404, 'Athlete not found')
    }

    return createSuccessResponse(athlete)
  } catch (error) {
    console.error('[ATHLETES] Get detail error:', error)
    return createErrorResponse(500, 'Internal server error')
  }
}

/**
 * PUT /api/athletes/[id] - Update athlete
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

    // Check if athlete belongs to organization
    const athlete = await prisma.athlete.findUnique({
      where: { id },
    })

    if (!athlete || athlete.organizationId !== payload.organizationId) {
      return createErrorResponse(404, 'Athlete not found')
    }

    // Only admins, coaches, or the athlete themselves can update
    if (
      payload.role === 'ATHLETE' &&
      athlete.userId !== payload.userId
    ) {
      return createErrorResponse(403, 'Insufficient permissions')
    }

    const body = await request.json()

    // Validate input
    const validation = updateAthleteSchema.safeParse(body)
    if (!validation.success) {
      return createErrorResponse(400, 'Validation error', validation.error.flatten())
    }

    const updated = await prisma.athlete.update({
      where: { id },
      data: {
        ...(validation.data.dateOfBirth && { dateOfBirth: new Date(validation.data.dateOfBirth) }),
        height: validation.data.height,
        weight: validation.data.weight,
        sport: validation.data.sport,
        position: validation.data.position,
        jerseyNumber: validation.data.jerseyNumber,
        // Update user fields if provided
        user: validation.data.firstName || validation.data.lastName ? {
          update: {
            ...(validation.data.firstName && { firstName: validation.data.firstName }),
            ...(validation.data.lastName && { lastName: validation.data.lastName }),
          },
        } : undefined,
      },
      include: {
        user: true,
      },
    })

    return createSuccessResponse(updated)
  } catch (error) {
    console.error('[ATHLETES] Update error:', error)
    return createErrorResponse(500, 'Internal server error')
  }
}

/**
 * DELETE /api/athletes/[id] - Delete athlete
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

    // Only admins and coaches can delete
    if (!['SUPER_ADMIN', 'ORGANIZATION_ADMIN', 'HEAD_COACH'].includes(payload.role)) {
      return createErrorResponse(403, 'Insufficient permissions')
    }

    const athlete = await prisma.athlete.findUnique({
      where: { id },
    })

    if (!athlete || athlete.organizationId !== payload.organizationId) {
      return createErrorResponse(404, 'Athlete not found')
    }

    // Delete athlete (cascade delete via Prisma)
    await prisma.athlete.delete({
      where: { id },
    })

    return createSuccessResponse({ message: 'Athlete deleted successfully' })
  } catch (error) {
    console.error('[ATHLETES] Delete error:', error)
    return createErrorResponse(500, 'Internal server error')
  }
}
