import { NextRequest } from 'next/server'
import { prisma } from '@/lib/db'
import { getAuthToken, verifyToken } from '@/lib/auth'
import { createErrorResponse, createSuccessResponse } from '@/lib/api'

/**
 * GET /api/macrocycles/[id]/mesocycles - Get all mesocycles for a macrocycle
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

    // Verify macrocycle exists
    const macrocycle = await prisma.macrocycle.findUnique({
      where: { id: macrocycleId },
      include: { athlete: true },
    })

    if (!macrocycle) {
      return createErrorResponse(404, 'Macrocycle not found')
    }

    const mesocycles = await prisma.mesocycle.findMany({
      where: { macrocycleId },
      include: {
        microcycles: {
          orderBy: { weekNumber: 'asc' },
        },
      },
      orderBy: {
        startDate: 'asc',
      },
    })

    return createSuccessResponse(mesocycles)
  } catch (error) {
    console.error('[MESOCYCLES] Get error:', error)
    return createErrorResponse(500, 'Internal server error')
  }
}

/**
 * POST /api/macrocycles/[id]/mesocycles - Create a new mesocycle
 */
export async function POST(request: NextRequest, { params }: { params: { id: string } }) {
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

    // Verify macrocycle exists
    const macrocycle = await prisma.macrocycle.findUnique({
      where: { id: macrocycleId },
    })

    if (!macrocycle) {
      return createErrorResponse(404, 'Macrocycle not found')
    }

    // Authorization - must be coach
    if (!['SUPER_ADMIN', 'ORGANIZATION_ADMIN', 'HEAD_COACH', 'ASSISTANT_COACH'].includes(payload.role)) {
      return createErrorResponse(403, 'Insufficient permissions')
    }

    const { name, phase, startDate, endDate, focus } = body

    if (!name || !phase || !startDate || !endDate) {
      return createErrorResponse(400, 'Missing required fields: name, phase, startDate, endDate')
    }

    if (new Date(startDate) >= new Date(endDate)) {
      return createErrorResponse(400, 'End date must be after start date')
    }

    // Validate dates are within macrocycle bounds
    if (new Date(startDate) < new Date(macrocycle.startDate)) {
      return createErrorResponse(400, 'Start date cannot be before macrocycle start date')
    }

    if (new Date(endDate) > new Date(macrocycle.endDate)) {
      return createErrorResponse(400, 'End date cannot be after macrocycle end date')
    }

    const mesocycle = await prisma.mesocycle.create({
      data: {
        name,
        phase,
        startDate: new Date(startDate),
        endDate: new Date(endDate),
        focus,
        macrocycle: { connect: { id: macrocycleId } },
      },
      include: {
        microcycles: true,
      },
    })

    return createSuccessResponse(mesocycle, 201)
  } catch (error) {
    console.error('[MESOCYCLES] Create error:', error)
    return createErrorResponse(500, 'Internal server error')
  }
}
