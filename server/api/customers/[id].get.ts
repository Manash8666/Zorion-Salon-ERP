import prisma from '~/server/utils/prisma'
import { requireAuth } from '~/server/utils/auth'

export default defineEventHandler(async (event) => {
    requireAuth(event)

    const id = getRouterParam(event, 'id')

    const customer = await prisma.customer.findUnique({
        where: { id },
        include: {
            appointments: {
                take: 10,
                orderBy: { appointmentDate: 'desc' },
                include: {
                    stylist: { select: { name: true } },
                    services: { include: { service: true } }
                }
            },
            _count: {
                select: { appointments: true, invoices: true }
            }
        }
    })

    if (!customer) {
        throw createError({
            statusCode: 404,
            message: 'Customer not found'
        })
    }

    return {
        success: true,
        data: { customer }
    }
})
