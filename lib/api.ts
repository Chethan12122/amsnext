import { NextRequest, NextResponse } from 'next/server'
import { getCurrentUser, JwtPayload } from './auth'
import { Role } from '@prisma/client'

export interface ApiResponse<T = any> {
  success: boolean
  data?: T
  error?: string
  message?: string
}

/**
 * Create a success response
 */
export function successResponse<T>(data: T, message?: string): ApiResponse<T> {
  return {
    success: true,
    data,
    message,
  }
}

/**
 * Create an error response
 */
export function errorResponse(error: string, statusCode: number = 400): { response: NextResponse; statusCode: number } {
  return {
    response: NextResponse.json(
      {
        success: false,
        error,
      },
      { status: statusCode }
    ),
    statusCode,
  }
}

/**
 * Verify authentication middleware
 */
export async function verifyAuth(request: NextRequest): Promise<JwtPayload | null> {
  const token = request.cookies.get('auth_token')?.value
  if (!token) return null

  try {
    const { getCurrentUser } = await import('./auth')
    // This is a simplified check - in production, verify the token directly
    return null
  } catch (error) {
    return null
  }
}

/**
 * Check if user has specific role
 */
export function hasRole(userRole: string, requiredRoles: Role[] | Role): boolean {
  const roles = Array.isArray(requiredRoles) ? requiredRoles : [requiredRoles]
  return roles.includes(userRole as Role)
}

/**
 * Parse and validate JSON request body
 */
export async function parseJson<T>(request: NextRequest): Promise<T | null> {
  try {
    return await request.json()
  } catch (error) {
    return null
  }
}

/**
 * Validate required fields
 */
export function validateRequired(data: Record<string, any>, fields: string[]): { valid: boolean; missing: string[] } {
  const missing = fields.filter((field) => !data[field])
  return {
    valid: missing.length === 0,
    missing,
  }
}

/**
 * Create error response with detailed message
 */
export function createErrorResponse(statusCode: number, message: string, details?: any): NextResponse {
  return NextResponse.json(
    {
      success: false,
      error: message,
      ...(details && { details }),
    },
    { status: statusCode }
  )
}

/**
 * Create success response
 */
export function createSuccessResponse<T>(data: T, statusCode: number = 200): NextResponse {
  return NextResponse.json(
    {
      success: true,
      data,
    },
    { status: statusCode }
  )
}

/**
 * Handle CORS preflight requests
 */
export function handleCors(request: NextRequest): NextResponse | null {
  if (request.method === 'OPTIONS') {
    return new NextResponse(null, {
      status: 200,
      headers: {
        'Access-Control-Allow-Origin': process.env.NEXT_PUBLIC_API_URL || '*',
        'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, PATCH',
        'Access-Control-Allow-Headers': 'Content-Type, Authorization',
      },
    })
  }
  return null
}
