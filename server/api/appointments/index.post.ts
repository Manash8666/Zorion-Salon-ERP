import prisma from '~/server/utils/prisma'
import { requireAuth } from '~/server/utils/auth'
import { appointmentSchema } from '~/server/utils/validators'

export default defineEventHandler(async (event) => {
    requireAuth(event)

    const body = await readBody(event)
    const { customerId, stylistId, appointmentDate, startTime, serviceIds, notes } = appointmentSchema.parse(body)

    // Fetch services to calculate times and prices
    const services = await prisma.service.findMany({
        where: { id: { in: serviceIds } }
    })

    if (services.length !== serviceIds.length) {
        throw createError({
            statusCode: 400,
            message: 'Some services not found'
        })
    }

    // Calculate total duration and end time
    const totalDuration = services.reduce((sum, s) => sum + s.duration, 0)
    const start = new Date(startTime)
    const end = new Date(start.getTime() + totalDuration * 60000)

    // Check for stylist availability (no overlapping appointments)
    const conflictingAppointments = await prisma.appointment.findMany({
        where: {
            stylistId,
            appointmentDate: new Date(appointmentDate),
            status: { in: ['SCHEDULED', 'COMPLETED'] },
            OR: [
                {
                    AND: [
                        { startTime: { lte: start } },
                        { endTime: { gt: start } }
                    ]
                },
                {
                    AND: [
                        { startTime: { lt: end } },
                        { endTime: { gte: end } }
                    ]
                },
                {
                    AND: [
                        { startTime: { gte: start } },
                        { endTime: { lte: end } }
                    ]
                }
            ]
        }
    })

    if (conflictingAppointments.length > 0) {
        throw createError({
            statusCode: 409,
            message: 'Stylist is not available at this time'
        })
    }

    // Create appointment with services
    const appointment = await prisma.appointment.create({
        data: {
            customerId,
            stylistId,
            appointmentDate: new Date(appointmentDate),
            startTime: start,
            endTime: end,
            notes,
            services: {
                create: services.map(service => ({
                    serviceId: service.id,
                    price: service.price
                }))
            }
        },
        include: {
            customer: true,
            stylist: { select: { name: true, email: true } },
            services: { include: { service: true } }
        }
    })

    return {
        success: true,
        data: { appointment }
    }
})
