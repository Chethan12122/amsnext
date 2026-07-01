import { NextRequest } from 'next/server'
import { prisma } from '@/lib/db'
import { getAuthToken, verifyToken } from '@/lib/auth'
import { createErrorResponse, createSuccessResponse } from '@/lib/api'

/**
 * GET /api/mesocycles/[id] - Get a specific mesocycle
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

    const mesocycleId = params.id

    const mesocycle = await prisma.mesocycle.findUnique({
      where: { id: mesocycleId },
      include: {
        microcycles: {
          orderBy: { weekNumber: 'asc' },
        },
      },
    })

    if (!mesocycle) {
      return createErrorResponse(404, 'Mesocycle not found')
    }

    return createSuccessResponse(mesocycle)
  } catch (error) {
    console.error('[MESOCYCLES] Get error:', error)
    return createErrorResponse(500, 'Internal server error')
  }
}

/**
 * PATCH /api/mesocycles/[id] - Update a mesocycle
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

    const mesocycleId = params.id
    const body = await request.json()

    // Verify mesocycle exists
    const mesocycle = await prisma.mesocycle.findUnique({
      where: { id: mesocycleId },
      include: { macrocycle: true },
    })

    if (!mesocycle) {
      return createErrorResponse(404, 'Mesocycle not found')
    }

    // Authorization - must be coach or admin
    if (!['SUPER_ADMIN', 'ORGANIZATION_ADMIN', 'HEAD_COACH', 'ASSISTANT_COACH'].includes(payload.role)) {
      return createErrorResponse(403, 'Insufficient permissions')
    }

    const { name, phase, startDate, endDate, focus } = body

    if (startDate && endDate && new Date(startDate) >= new Date(endDate)) {
      return createErrorResponse(400, 'End date must be after start date')
    }

    // Validate dates are within macrocycle bounds if provided
    if (startDate && new Date(startDate) < new Date(mesocycle.macrocycle.startDate)) {
      return createErrorResponse(400, 'Start date cannot be before macrocycle start date')
    }

    if (endDate && new Date(endDate) > new Date(mesocycle.macrocycle.endDate)) {
      return createErrorResponse(400, 'End date cannot be after macrocycle end date')
    }

    const updated = await prisma.mesocycle.update({
      where: { id: mesocycleId },
      data: {
        ...(name && { name }),
        ...(phase && { phase }),
        ...(startDate && { startDate: new Date(startDate) }),
        ...(endDate && { endDate: new Date(endDate) }),
        ...(focus !== undefined && { focus }),
      },
      include: {
        microcycles: true,
      },
    })

    return createSuccessResponse(updated)
  } catch (error) {
    console.error('[MESOCYCLES] Update error:', error)
    return createErrorResponse(500, 'Internal server error')
  }
}

/**
 * DELETE /api/mesocycles/[id] - Delete a mesocycle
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

    const mesocycleId = params.id

    // Verify mesocycle exists
    const mesocycle = await prisma.mesocycle.findUnique({
      where: { id: mesocycleId },
    })

    if (!mesocycle) {
      return createErrorResponse(404, 'Mesocycle not found')
    }

    // Authorization - must be coach or admin
    if (!['SUPER_ADMIN', 'ORGANIZATION_ADMIN', 'HEAD_COACH', 'ASSISTANT_COACH'].includes(payload.role)) {
      return createErrorResponse(403, 'Insufficient permissions')
    }

    await prisma.mesocycle.delete({
      where: { id: mesocycleId },
    })

    return createSuccessResponse({ message: 'Mesocycle deleted successfully' })
  } catch (error) {
    console.error('[MESOCYCLES] Delete error:', error)
    return createErrorResponse(500, 'Internal server error')
  }
}
