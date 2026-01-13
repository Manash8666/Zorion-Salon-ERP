import prisma from '~/server/utils/prisma'
import { requireAuth } from '~/server/utils/auth'
import { invoiceSchema } from '~/server/utils/validators'

export default defineEventHandler(async (event) => {
    requireAuth(event)

    const body = await readBody(event)
    const { appointmentId, discount = 0, paymentMethod, paymentStatus } = invoiceSchema.parse(body)

    // Fetch appointment with services
    const appointment = await prisma.appointment.findUnique({
        where: { id: appointmentId },
        include: {
            services: true,
            customer: true,
            stylist: { select: { commissionRate: true } }
        }
    })

    if (!appointment) {
        throw createError({
            statusCode: 404,
            message: 'Appointment not found'
        })
    }

    // Check if invoice already exists
    const existing = await prisma.invoice.findUnique({
        where: { appointmentId }
    })

    if (existing) {
        throw createError({
            statusCode: 400,
            message: 'Invoice already exists for this appointment'
        })
    }

    // Calculate subtotal
    const subtotal = appointment.services.reduce((sum, s) => sum + s.price, 0)
    const total = subtotal - discount

    // Generate invoice number
    const today = new Date()
    const invoiceNumber = `INV-${today.getFullYear()}${(today.getMonth() + 1).toString().padStart(2, '0')}${today.getDate().toString().padStart(2, '0')}-${Date.now().toString().slice(-6)}`

    // Create invoice
    const invoice = await prisma.invoice.create({
        data: {
            invoiceNumber,
            customerId: appointment.customerId,
            appointmentId,
            subtotal,
            discount,
            total,
            paymentMethod,
            paymentStatus: paymentStatus || 'PENDING',
            paidAt: paymentStatus === 'PAID' ? new Date() : null
        },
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

    return {
        success: true,
        data: { invoice }
    }
})
