import { NextRequest } from 'next/server'
import { prisma } from '@/lib/db'
import { getAuthToken, verifyToken } from '@/lib/auth'
import { createAthleteSchema } from '@/lib/validations'
import { createSuccessResponse, createErrorResponse } from '@/lib/api'
import { hashPassword } from '@/lib/auth'

/**
 * GET /api/athletes - List all athletes in organization
 */
export async function GET(request: NextRequest) {
  try {
    const token = await getAuthToken()
    if (!token) {
      return createErrorResponse(401, 'Unauthorized')
    }

    const payload = verifyToken(token)
    if (!payload || !payload.organizationId) {
      return createErrorResponse(401, 'Invalid token or no organization')
    }

    const athletes = await prisma.athlete.findMany({
      where: { organizationId: payload.organizationId },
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
      },
      orderBy: {
        createdAt: 'desc',
      },
    })

    return createSuccessResponse(athletes)
  } catch (error) {
    console.error('[ATHLETES] Get list error:', error)
    return createErrorResponse(500, 'Internal server error')
  }
}

/**
 * POST /api/athletes - Create new athlete
 */
export async function POST(request: NextRequest) {
  try {
    const token = await getAuthToken()
    if (!token) {
      return createErrorResponse(401, 'Unauthorized')
    }

    const payload = verifyToken(token)
    if (!payload || !payload.organizationId) {
      return createErrorResponse(401, 'Invalid token or no organization')
    }

    // Only admins and coaches can create athletes
    if (!['SUPER_ADMIN', 'ORGANIZATION_ADMIN', 'HEAD_COACH', 'ASSISTANT_COACH'].includes(payload.role)) {
      return createErrorResponse(403, 'Insufficient permissions')
    }

    const body = await request.json()

    // Validate input
    const validation = createAthleteSchema.safeParse(body)
    if (!validation.success) {
      return createErrorResponse(400, 'Validation error', validation.error.flatten())
    }

    const { firstName, lastName, email, dateOfBirth, height, weight, sport, position, jerseyNumber } = validation.data

    // Check if user already exists
    const existingUser = await prisma.user.findUnique({
      where: { email },
    })

    if (existingUser) {
      return createErrorResponse(409, 'User with this email already exists')
    }

    // Generate temporary password
    const tempPassword = Math.random().toString(36).slice(-8)
    const hashedPassword = await hashPassword(tempPassword)

    // Create user and athlete
    const athlete = await prisma.athlete.create({
      data: {
        organization: {
          connect: { id: payload.organizationId },
        },
        user: {
          create: {
            email,
            password: hashedPassword,
            firstName,
            lastName,
            role: 'ATHLETE',
            organization: {
              connect: { id: payload.organizationId },
            },
          },
        },
        dateOfBirth: dateOfBirth ? new Date(dateOfBirth) : null,
        height,
        weight,
        sport,
        position,
        jerseyNumber,
      },
      include: {
        user: {
          select: {
            id: true,
            email: true,
            firstName: true,
            lastName: true,
          },
        },
      },
    })

    return createSuccessResponse(
      {
        ...athlete,
        temporaryPassword: tempPassword,
        message: 'Share this temporary password with the athlete',
      },
      201
    )
  } catch (error) {
    console.error('[ATHLETES] Create error:', error)
    return createErrorResponse(500, 'Internal server error')
  }
}
