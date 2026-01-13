import prisma from '~/server/utils/prisma'
import { requireAuth } from '~/server/utils/auth'
import { customerSchema } from '~/server/utils/validators'

export default defineEventHandler(async (event) => {
    requireAuth(event)

    const id = getRouterParam(event, 'id')
    const body = await readBody(event)
    const data = customerSchema.partial().parse(body)

    const customer = await prisma.customer.update({
        where: { id },
        data: {
            ...data,
            dateOfBirth: data.dateOfBirth ? new Date(data.dateOfBirth) : undefined
        }
    })

    return {
        success: true,
        data: { customer }
    }
})
