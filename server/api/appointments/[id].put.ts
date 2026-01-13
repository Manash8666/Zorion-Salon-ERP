import prisma from '~/server/utils/prisma'
import { requireAuth } from '~/server/utils/auth'

export default defineEventHandler(async (event) => {
    requireAuth(event)

    const id = getRouterParam(event, 'id')
    const body = await readBody(event)
    const { status } = body

    if (!status || !['SCHEDULED', 'COMPLETED', 'CANCELLED', 'NO_SHOW'].includes(status)) {
        throw createError({
            statusCode: 400,
            message: 'Invalid status'
        })
    }

    const appointment = await prisma.appointment.update({
        where: { id },
        data: { status },
        include: {
            customer: true,
            stylist: { select: { name: true, email: true, commissionRate: true } },
            services: { include: { service: true } }
        }
    })

    return {
        success: true,
        data: { appointment }
    }
})
