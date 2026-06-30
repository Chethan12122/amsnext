import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/db'
import { hashPassword, generateToken, setAuthCookie } from '@/lib/auth'
import { registerSchema } from '@/lib/validations'
import { createSuccessResponse, createErrorResponse } from '@/lib/api'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()

    // Validate input
    const validation = registerSchema.safeParse(body)
    if (!validation.success) {
      return createErrorResponse(400, 'Validation error', validation.error.flatten())
    }

    const { email, password, firstName, lastName, organizationName } = validation.data

    // Check if user already exists
    const existingUser = await prisma.user.findUnique({
      where: { email },
    })

    if (existingUser) {
      return createErrorResponse(409, 'User with this email already exists')
    }

    // Hash password
    const hashedPassword = await hashPassword(password)

    // Create organization if provided
    let organizationId: string | undefined

    if (organizationName) {
      const organization = await prisma.organization.create({
        data: {
          name: organizationName,
          adminUser: {
            create: {
              email,
              password: hashedPassword,
              firstName,
              lastName,
              role: 'SUPER_ADMIN',
            },
          },
        },
        include: {
          adminUser: true,
        },
      })

      organizationId = organization.id

      // Link admin user to their organization
      await prisma.user.update({
        where: { id: organization.adminUser.id },
        data: { organizationId: organization.id },
      })

      // Set auth cookie
      const token = generateToken({
        userId: organization.adminUser.id,
        email: organization.adminUser.email,
        role: organization.adminUser.role,
        organizationId,
      })

      await setAuthCookie(token)

      return createSuccessResponse(
        {
          userId: organization.adminUser.id,
          email: organization.adminUser.email,
          role: organization.adminUser.role,
          organizationId,
          message: 'Organization and admin user created successfully',
        },
        201
      )
    }

    // Create user without organization (regular athlete/user)
    const user = await prisma.user.create({
      data: {
        email,
        password: hashedPassword,
        firstName,
        lastName,
        role: 'ATHLETE',
      },
    })

    // Generate and set token
    const token = generateToken({
      userId: user.id,
      email: user.email,
      role: user.role,
      organizationId: user.organizationId || undefined,
    })

    await setAuthCookie(token)

    return createSuccessResponse(
      {
        userId: user.id,
        email: user.email,
        role: user.role,
        organizationId: user.organizationId,
      },
      201
    )
  } catch (error) {
    console.error('[AUTH] Register error:', error)
    return createErrorResponse(500, 'Internal server error')
  }
}
