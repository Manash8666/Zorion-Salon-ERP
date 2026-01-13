import prisma from '~/server/utils/prisma'
import { requireAuth } from '~/server/utils/auth'
import { customerSchema } from '~/server/utils/validators'

export default defineEventHandler(async (event) => {
    requireAuth(event)

    const body = await readBody(event)
    const data = customerSchema.parse(body)

    const customer = await prisma.customer.create({
        data: {
            ...data,
            dateOfBirth: data.dateOfBirth ? new Date(data.dateOfBirth) : null
        }
    })

    return {
        success: true,
        data: { customer }
    }
})
