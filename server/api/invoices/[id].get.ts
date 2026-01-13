import prisma from '~/server/utils/prisma'
import { requireAuth } from '~/server/utils/auth'

export default defineEventHandler(async (event) => {
    requireAuth(event)

    const id = getRouterParam(event, 'id')

    const invoice = await prisma.invoice.findUnique({
        where: { id },
        include: {
            customer: true,
            appointment: {
                include: {
                    services: { include: { service: true } },
                    stylist: { select: { name: true, commissionRate: true } }
                }
            }
        }
    })

    if (!invoice) {
        throw createError({
            statusCode: 404,
            message: 'Invoice not found'
        })
    }

    return {
        success: true,
        data: { invoice }
    }
})
