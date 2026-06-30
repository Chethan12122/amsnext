import { NextRequest } from 'next/server'
import { prisma } from '@/lib/db'
import { getAuthToken, verifyToken } from '@/lib/auth'
import { createErrorResponse, createSuccessResponse } from '@/lib/api'

/**
 * GET /api/mesocycles/[id]/microcycles - Get all microcycles for a mesocycle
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

    // Verify mesocycle exists
    const mesocycle = await prisma.mesocycle.findUnique({
      where: { id: mesocycleId },
    })

    if (!mesocycle) {
      return createErrorResponse(404, 'Mesocycle not found')
    }

    const microcycles = await prisma.microcycle.findMany({
      where: { mesocycleId },
      include: {
        sessions: {
          select: {
            id: true,
            name: true,
            sessionType: true,
            intensity: true,
            date: true,
            duration: true,
          },
        },
      },
      orderBy: {
        weekNumber: 'asc',
      },
    })

    return createSuccessResponse(microcycles)
  } catch (error) {
    console.error('[MICROCYCLES] Get error:', error)
    return createErrorResponse(500, 'Internal server error')
  }
}

/**
 * POST /api/mesocycles/[id]/microcycles - Create a new microcycle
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

    const mesocycleId = params.id
    const body = await request.json()

    // Verify mesocycle exists
    const mesocycle = await prisma.mesocycle.findUnique({
      where: { id: mesocycleId },
      include: { macrocycle: { include: { athlete: true } } },
    })

    if (!mesocycle) {
      return createErrorResponse(404, 'Mesocycle not found')
    }

    // Authorization - must be coach
    if (!['SUPER_ADMIN', 'ORGANIZATION_ADMIN', 'HEAD_COACH', 'ASSISTANT_COACH'].includes(payload.role)) {
      return createErrorResponse(403, 'Insufficient permissions')
    }

    const { weekNumber, startDate, endDate, focus } = body

    if (weekNumber === undefined || !startDate || !endDate) {
      return createErrorResponse(400, 'Missing required fields: weekNumber, startDate, endDate')
    }

    if (new Date(startDate) >= new Date(endDate)) {
      return createErrorResponse(400, 'End date must be after start date')
    }

    // Validate dates are within mesocycle bounds
    if (new Date(startDate) < new Date(mesocycle.startDate)) {
      return createErrorResponse(400, 'Start date cannot be before mesocycle start date')
    }

    if (new Date(endDate) > new Date(mesocycle.endDate)) {
      return createErrorResponse(400, 'End date cannot be after mesocycle end date')
    }

    // Check if week number already exists
    const existingWeek = await prisma.microcycle.findFirst({
      where: {
        mesocycleId,
        weekNumber,
      },
    })

    if (existingWeek) {
      return createErrorResponse(400, 'Week number already exists for this mesocycle')
    }

    const organizationId = mesocycle.macrocycle.athlete.organizationId

    const microcycle = await prisma.microcycle.create({
      data: {
        weekNumber,
        startDate: new Date(startDate),
        endDate: new Date(endDate),
        focus,
        mesocycle: { connect: { id: mesocycleId } },
        organization: { connect: { id: organizationId } },
      },
      include: {
        sessions: true,
      },
    })

    return createSuccessResponse(microcycle, 201)
  } catch (error) {
    console.error('[MICROCYCLES] Create error:', error)
    return createErrorResponse(500, 'Internal server error')
  }
}
