import { NextRequest } from 'next/server'
import { prisma } from '@/lib/db'
import { getAuthToken, verifyToken, hashPassword } from '@/lib/auth'
import { createCoachSchema } from '@/lib/validations'
import { createSuccessResponse, createErrorResponse } from '@/lib/api'

/**
 * GET /api/coaches - List all coaches in organization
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

    const coaches = await prisma.coach.findMany({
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
        athletes: {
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

    return createSuccessResponse(coaches)
  } catch (error) {
    console.error('[COACHES] Get list error:', error)
    return createErrorResponse(500, 'Internal server error')
  }
}

/**
 * POST /api/coaches - Create new coach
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

    // Only admins can create coaches
    if (!['SUPER_ADMIN', 'ORGANIZATION_ADMIN'].includes(payload.role)) {
      return createErrorResponse(403, 'Insufficient permissions')
    }

    const body = await request.json()

    // Validate input
    const validation = createCoachSchema.safeParse(body)
    if (!validation.success) {
      return createErrorResponse(400, 'Validation error', validation.error.flatten())
    }

    const { firstName, lastName, email, specialization, certification, yearsOfExperience } = validation.data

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

    // Create user and coach
    const coach = await prisma.coach.create({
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
            role: 'HEAD_COACH',
            organization: {
              connect: { id: payload.organizationId },
            },
          },
        },
        specialization,
        certification,
        yearsOfExperience,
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
        ...coach,
        temporaryPassword: tempPassword,
        message: 'Share this temporary password with the coach',
      },
      201
    )
  } catch (error) {
    console.error('[COACHES] Create error:', error)
    return createErrorResponse(500, 'Internal server error')
  }
}
