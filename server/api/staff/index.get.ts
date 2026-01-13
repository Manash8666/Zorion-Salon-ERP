import prisma from '~/server/utils/prisma'
import { requireRole } from '~/server/utils/auth'

export default defineEventHandler(async (event) => {
    requireRole(event, ['ADMIN'])

    const staff = await prisma.user.findMany({
        select: {
            id: true,
            name: true,
            email: true,
            role: true,
            phone: true,
            commissionRate: true,
            isActive: true,
            createdAt: true,
            _count: {
                select: { appointments: true }
            }
        },
        orderBy: { name: 'asc' }
    })

    return {
        success: true,
        data: { staff }
    }
})
