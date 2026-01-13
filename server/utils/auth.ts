import jwt from 'jsonwebtoken'
import type { H3Event } from 'h3'

export interface JWTPayload {
    userId: string
    role: string
}

export const signToken = (payload: JWTPayload, expiresIn = '7d'): string => {
    const config = useRuntimeConfig()
    return jwt.sign(payload, config.jwtSecret, { expiresIn })
}

export const verifyToken = (token: string): JWTPayload => {
    const config = useRuntimeConfig()
    return jwt.verify(token, config.jwtSecret) as JWTPayload
}

export const getUserFromToken = (event: H3Event): JWTPayload | null => {
    const authHeader = getHeader(event, 'authorization')

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
        return null
    }

    const token = authHeader.substring(7)

    try {
        return verifyToken(token)
    } catch (error) {
        return null
    }
}

export const requireAuth = (event: H3Event): JWTPayload => {
    const user = getUserFromToken(event)

    if (!user) {
        throw createError({
            statusCode: 401,
            message: 'Unauthorized - Please login'
        })
    }

    return user
}

export const requireRole = (event: H3Event, allowedRoles: string[]): JWTPayload => {
    const user = requireAuth(event)

    if (!allowedRoles.includes(user.role)) {
        throw createError({
            statusCode: 403,
            message: 'Forbidden - Insufficient permissions'
        })
    }

    return user
}
