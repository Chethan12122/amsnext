import { NextRequest } from 'next/server'
import { prisma } from '@/lib/db'
import { getAuthToken, verifyToken } from '@/lib/auth'
import { createErrorResponse, createSuccessResponse } from '@/lib/api'

/**
 * GET /api/macrocycles/[id] - Get a specific macrocycle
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

    const macrocycleId = params.id

    const macrocycle = await prisma.macrocycle.findUnique({
      where: { id: macrocycleId },
      include: {
        mesocycles: {
          include: {
            microcycles: true,
          },
        },
        coach: {
          select: {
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

    if (!macrocycle) {
      return createErrorResponse(404, 'Macrocycle not found')
    }

    return createSuccessResponse(macrocycle)
  } catch (error) {
    console.error('[MACROCYCLES] Get error:', error)
    return createErrorResponse(500, 'Internal server error')
  }
}

/**
 * PATCH /api/macrocycles/[id] - Update a macrocycle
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

    const macrocycleId = params.id
    const body = await request.json()

    // Verify macrocycle exists and user has permission
    const macrocycle = await prisma.macrocycle.findUnique({
      where: { id: macrocycleId },
    })

    if (!macrocycle) {
      return createErrorResponse(404, 'Macrocycle not found')
    }

    // Authorization - must be coach or admin
    if (!['SUPER_ADMIN', 'ORGANIZATION_ADMIN', 'HEAD_COACH', 'ASSISTANT_COACH'].includes(payload.role)) {
      return createErrorResponse(403, 'Insufficient permissions')
    }

    const { name, description, startDate, endDate, goal } = body

    if (startDate && endDate && new Date(startDate) >= new Date(endDate)) {
      return createErrorResponse(400, 'End date must be after start date')
    }

    const updated = await prisma.macrocycle.update({
      where: { id: macrocycleId },
      data: {
        ...(name && { name }),
        ...(description !== undefined && { description }),
        ...(startDate && { startDate: new Date(startDate) }),
        ...(endDate && { endDate: new Date(endDate) }),
        ...(goal !== undefined && { goal }),
      },
      include: {
        mesocycles: true,
      },
    })

    return createSuccessResponse(updated)
  } catch (error) {
    console.error('[MACROCYCLES] Update error:', error)
    return createErrorResponse(500, 'Internal server error')
  }
}

/**
 * DELETE /api/macrocycles/[id] - Delete a macrocycle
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

    const macrocycleId = params.id

    // Verify macrocycle exists
    const macrocycle = await prisma.macrocycle.findUnique({
      where: { id: macrocycleId },
    })

    if (!macrocycle) {
      return createErrorResponse(404, 'Macrocycle not found')
    }

    // Authorization - must be coach or admin
    if (!['SUPER_ADMIN', 'ORGANIZATION_ADMIN', 'HEAD_COACH', 'ASSISTANT_COACH'].includes(payload.role)) {
      return createErrorResponse(403, 'Insufficient permissions')
    }

    await prisma.macrocycle.delete({
      where: { id: macrocycleId },
    })

    return createSuccessResponse({ message: 'Macrocycle deleted successfully' })
  } catch (error) {
    console.error('[MACROCYCLES] Delete error:', error)
    return createErrorResponse(500, 'Internal server error')
  }
}
