import prisma from '~/server/utils/prisma'
import { requireAuth } from '~/server/utils/auth'

export default defineEventHandler(async (event) => {
    // Get user from JWT token
    const { userId } = requireAuth(event)

    // Fetch user data
    const user = await prisma.user.findUnique({
        where: { id: userId },
        select: {
            id: true,
            name: true,
            email: true,
            role: true,
            phone: true,
            commissionRate: true,
            isActive: true,
            createdAt: true
        }
    })

    if (!user) {
        throw createError({
            statusCode: 404,
            message: 'User not found'
        })
    }

    return {
        success: true,
        data: { user }
    }
})
