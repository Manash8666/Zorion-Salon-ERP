import prisma from '~/server/utils/prisma'
import { requireAuth } from '~/server/utils/auth'

export default defineEventHandler(async (event) => {
    requireAuth(event)

    const query = getQuery(event)
    const date = query.date as string
    const stylistId = query.stylistId as string
    const status = query.status as string

    const where: any = {}

    if (date) {
        const startOfDay = new Date(date)
        startOfDay.setHours(0, 0, 0, 0)
        const endOfDay = new Date(date)
        endOfDay.setHours(23, 59, 59, 999)

        where.appointmentDate = {
            gte: startOfDay,
            lte: endOfDay
        }
    }

    if (stylistId) where.stylistId = stylistId
    if (status) where.status = status

    const appointments = await prisma.appointment.findMany({
        where,
        include: {
            customer: { select: { name: true, phone: true } },
            stylist: { select: { name: true } },
            services: { include: { service: { select: { name: true } } } }
        },
        orderBy: [{ appointmentDate: 'desc' }, { startTime: 'asc' }]
    })

    return {
        success: true,
        data: { appointments }
    }
})
