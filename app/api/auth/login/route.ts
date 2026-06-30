import { NextRequest } from 'next/server'
import { prisma } from '@/lib/db'
import { comparePassword, generateToken, setAuthCookie, resolveOrganizationId } from '@/lib/auth'
import { loginSchema } from '@/lib/validations'
import { createSuccessResponse, createErrorResponse } from '@/lib/api'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()

    // Validate input
    const validation = loginSchema.safeParse(body)
    if (!validation.success) {
      return createErrorResponse(400, 'Validation error', validation.error.flatten())
    }

    const { email, password } = validation.data

    // Find user by email
    const user = await prisma.user.findUnique({
      where: { email },
      include: {
        organization: true,
      },
    })

    if (!user) {
      return createErrorResponse(401, 'Invalid email or password')
    }

    // Check if user is active
    if (!user.active) {
      return createErrorResponse(403, 'User account is inactive')
    }

    // Compare passwords
    const passwordMatch = await comparePassword(password, user.password)
    if (!passwordMatch) {
      return createErrorResponse(401, 'Invalid email or password')
    }

    const organizationId = await resolveOrganizationId(user.id, user.organizationId)

    // Backfill organizationId for org admins created before this fix
    if (organizationId && !user.organizationId) {
      await prisma.user.update({
        where: { id: user.id },
        data: { organizationId },
      })
    }

    // Generate and set token
    const token = generateToken({
      userId: user.id,
      email: user.email,
      role: user.role,
      organizationId,
    })

    await setAuthCookie(token)

    return createSuccessResponse({
      userId: user.id,
      email: user.email,
      firstName: user.firstName,
      lastName: user.lastName,
      role: user.role,
      organizationId: organizationId ?? null,
      profileImage: user.profileImage,
    })
  } catch (error) {
    console.error('[AUTH] Login error:', error)
    return createErrorResponse(500, 'Internal server error')
  }
}
