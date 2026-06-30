import { NextRequest } from 'next/server'
import { prisma } from '@/lib/db'
import { getAuthToken, verifyToken } from '@/lib/auth'
import { createErrorResponse, createSuccessResponse } from '@/lib/api'

/**
 * GET /api/athletes/[id]/macrocycles - Get all macrocycles for an athlete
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

    const athleteId = params.id

    // Verify athlete exists and user has access
    const athlete = await prisma.athlete.findUnique({
      where: { id: athleteId },
      include: { user: true },
    })

    if (!athlete) {
      return createErrorResponse(404, 'Athlete not found')
    }

    // Check authorization - user must be admin, the athlete, or their coach
    if (
      payload.userId !== athlete.userId &&
      payload.role !== 'SUPER_ADMIN' &&
      payload.role !== 'ORGANIZATION_ADMIN' &&
      athlete.headCoachId !== payload.userId
    ) {
      return createErrorResponse(403, 'Insufficient permissions')
    }

    const macrocycles = await prisma.macrocycle.findMany({
      where: { athleteId },
      include: {
        mesocycles: {
          include: {
            microcycles: true,
          },
        },
        coach: {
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
      },
      orderBy: {
        startDate: 'desc',
      },
    })

    return createSuccessResponse(macrocycles)
  } catch (error) {
    console.error('[MACROCYCLES] Get error:', error)
    return createErrorResponse(500, 'Internal server error')
  }
}

/**
 * POST /api/athletes/[id]/macrocycles - Create a new macrocycle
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

    const athleteId = params.id
    const body = await request.json()

    // Verify athlete exists
    const athlete = await prisma.athlete.findUnique({
      where: { id: athleteId },
    })

    if (!athlete) {
      return createErrorResponse(404, 'Athlete not found')
    }

    // Authorization - must be coach or admin
    if (!['SUPER_ADMIN', 'ORGANIZATION_ADMIN', 'HEAD_COACH', 'ASSISTANT_COACH'].includes(payload.role)) {
      return createErrorResponse(403, 'Insufficient permissions')
    }

    const { name, description, startDate, endDate, goal } = body

    if (!name || !startDate || !endDate) {
      return createErrorResponse(400, 'Missing required fields: name, startDate, endDate')
    }

    if (new Date(startDate) >= new Date(endDate)) {
      return createErrorResponse(400, 'End date must be after start date')
    }

    // Get coach ID from payload - only coaches can create plans
    let coachId: string | null = null
    
    if (['HEAD_COACH', 'ASSISTANT_COACH'].includes(payload.role)) {
      const coach = await prisma.coach.findUnique({
        where: { userId: payload.userId },
      })
      
      if (!coach) {
        return createErrorResponse(403, 'Could not find coach profile')
      }
      
      coachId = coach.id
    } else if (['SUPER_ADMIN', 'ORGANIZATION_ADMIN'].includes(payload.role)) {
      // For admins, use their coach profile if they have one, otherwise use a default coach
      const coach = await prisma.coach.findUnique({
        where: { userId: payload.userId },
      })
      coachId = coach?.id
    }

    if (!coachId) {
      return createErrorResponse(403, 'Only coaches can create macrocycles')
    }

    const macrocycle = await prisma.macrocycle.create({
      data: {
        name,
        description,
        startDate: new Date(startDate),
        endDate: new Date(endDate),
        goal,
        athlete: { connect: { id: athleteId } },
        coach: { connect: { id: coachId } },
      },
      include: {
        mesocycles: true,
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

    return createSuccessResponse(macrocycle, 201)
  } catch (error) {
    console.error('[MACROCYCLES] Create error:', error)
    return createErrorResponse(500, 'Internal server error')
  }
}
