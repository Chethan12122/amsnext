import { NextRequest } from 'next/server'
import { prisma } from '@/lib/db'
import { getAuthToken, verifyToken } from '@/lib/auth'
import { createErrorResponse, createSuccessResponse } from '@/lib/api'

/**
 * GET /api/microcycles/[id] - Get a specific microcycle
 */
export async function GET(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const token = await getAuthToken()
    if (!token) {
      return createErrorResponse(401, 'Unauthorized')
    }

    const payload = verifyToken(token)
    if (!payload) {
      return createErrorResponse(401, 'Invalid token')
    }

    const microcycleId = params.id

    const microcycle = await prisma.microcycle.findUnique({
      where: { id: microcycleId },
      include: {
        sessions: {
          include: {
            exercises: {
              include: {
                exercise: true,
              },
            },
          },
        },
      },
    })

    if (!microcycle) {
      return createErrorResponse(404, 'Microcycle not found')
    }

    return createSuccessResponse(microcycle)
  } catch (error) {
    console.error('[MICROCYCLES] Get error:', error)
    return createErrorResponse(500, 'Internal server error')
  }
}

/**
 * PATCH /api/microcycles/[id] - Update a microcycle
 */
export async function PATCH(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const token = await getAuthToken()
    if (!token) {
      return createErrorResponse(401, 'Unauthorized')
    }

    const payload = verifyToken(token)
    if (!payload) {
      return createErrorResponse(401, 'Invalid token')
    }

    const microcycleId = params.id
    const body = await request.json()

    // Verify microcycle exists
    const microcycle = await prisma.microcycle.findUnique({
      where: { id: microcycleId },
      include: { mesocycle: true },
    })

    if (!microcycle) {
      return createErrorResponse(404, 'Microcycle not found')
    }

    // Authorization - must be coach or admin
    if (!['SUPER_ADMIN', 'ORGANIZATION_ADMIN', 'HEAD_COACH', 'ASSISTANT_COACH'].includes(payload.role)) {
      return createErrorResponse(403, 'Insufficient permissions')
    }

    const { weekNumber, startDate, endDate, focus } = body

    if (startDate && endDate && new Date(startDate) >= new Date(endDate)) {
      return createErrorResponse(400, 'End date must be after start date')
    }

    // Validate dates are within mesocycle bounds if provided
    if (startDate && new Date(startDate) < new Date(microcycle.mesocycle.startDate)) {
      return createErrorResponse(400, 'Start date cannot be before mesocycle start date')
    }

    if (endDate && new Date(endDate) > new Date(microcycle.mesocycle.endDate)) {
      return createErrorResponse(400, 'End date cannot be after mesocycle end date')
    }

    const updated = await prisma.microcycle.update({
      where: { id: microcycleId },
      data: {
        ...(weekNumber !== undefined && { weekNumber }),
        ...(startDate && { startDate: new Date(startDate) }),
        ...(endDate && { endDate: new Date(endDate) }),
        ...(focus !== undefined && { focus }),
      },
      include: {
        sessions: true,
      },
    })

    return createSuccessResponse(updated)
  } catch (error) {
    console.error('[MICROCYCLES] Update error:', error)
    return createErrorResponse(500, 'Internal server error')
  }
}

/**
 * DELETE /api/microcycles/[id] - Delete a microcycle
 */
export async function DELETE(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const token = await getAuthToken()
    if (!token) {
      return createErrorResponse(401, 'Unauthorized')
    }

    const payload = verifyToken(token)
    if (!payload) {
      return createErrorResponse(401, 'Invalid token')
    }

    const microcycleId = params.id

    // Verify microcycle exists
    const microcycle = await prisma.microcycle.findUnique({
      where: { id: microcycleId },
    })

    if (!microcycle) {
      return createErrorResponse(404, 'Microcycle not found')
    }

    // Authorization - must be coach or admin
    if (!['SUPER_ADMIN', 'ORGANIZATION_ADMIN', 'HEAD_COACH', 'ASSISTANT_COACH'].includes(payload.role)) {
      return createErrorResponse(403, 'Insufficient permissions')
    }

    await prisma.microcycle.delete({
      where: { id: microcycleId },
    })

    return createSuccessResponse({ message: 'Microcycle deleted successfully' })
  } catch (error) {
    console.error('[MICROCYCLES] Delete error:', error)
    return createErrorResponse(500, 'Internal server error')
  }
}
