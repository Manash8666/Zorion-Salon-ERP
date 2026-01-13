import prisma from '~/server/utils/prisma'
import { requireAuth } from '~/server/utils/auth'

export default defineEventHandler(async (event) => {
    requireAuth(event)

    const query = getQuery(event)
    const status = query.status as string

    const where = status ? { paymentStatus: status as any } : {}

    const invoices = await prisma.invoice.findMany({
        where,
        include: {
            customer: { select: { name: true, phone: true } },
            appointment: {
                include: {
                    stylist: { select: { name: true } }
                }
            }
        },
        orderBy: { createdAt: 'desc' }
    })

    return {
        success: true,
        data: { invoices }
    }
})
