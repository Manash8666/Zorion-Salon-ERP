import prisma from '~/server/utils/prisma'
import { requireRole } from '~/server/utils/auth'
import { serviceSchema } from '~/server/utils/validators'

export default defineEventHandler(async (event) => {
    requireRole(event, ['ADMIN'])

    const id = getRouterParam(event, 'id')
    const body = await readBody(event)
    const data = serviceSchema.partial().parse(body)

    const service = await prisma.service.update({
        where: { id },
        data
    })

    return {
        success: true,
        data: { service }
    }
})
