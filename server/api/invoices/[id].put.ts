import prisma from '~/server/utils/prisma'
import { requireAuth } from '~/server/utils/auth'

export default defineEventHandler(async (event) => {
    requireAuth(event)

    const id = getRouterParam(event, 'id')
    const body = await readBody(event)
    const { paymentMethod, paymentStatus } = body

    const data: any = {}

    if (paymentMethod) data.paymentMethod = paymentMethod
    if (paymentStatus) {
        data.paymentStatus = paymentStatus
        if (paymentStatus === 'PAID') {
            data.paidAt = new Date()
        }
    }

    const invoice = await prisma.invoice.update({
        where: { id },
        data,
        include: {
            customer: true,
            appointment: {
                include: {
                    services: { include: { service: true } },
                    stylist: { select: { name: true } }
                }
            }
        }
    })

    return {
        success: true,
        data: { invoice }
    }
})
