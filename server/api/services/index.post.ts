import prisma from '~/server/utils/prisma'
import { requireRole } from '~/server/utils/auth'
import { serviceSchema } from '~/server/utils/validators'

export default defineEventHandler(async (event) => {
    requireRole(event, ['ADMIN'])

    const body = await readBody(event)
    const data = serviceSchema.parse(body)

    const service = await prisma.service.create({
        data
    })

    return {
        success: true,
        data: { service }
    }
})
