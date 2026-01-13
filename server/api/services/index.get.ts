import prisma from '~/server/utils/prisma'
import { requireAuth } from '~/server/utils/auth'

export default defineEventHandler(async (event) => {
    requireAuth(event)

    const query = getQuery(event)
    const category = query.category as string
    const activeOnly = query.activeOnly === 'true'

    const where = {
        ...(category && { category }),
        ...(activeOnly && { isActive: true })
    }

    const services = await prisma.service.findMany({
        where,
        orderBy: [{ category: 'asc' }, { name: 'asc' }]
    })

    return {
        success: true,
        data: { services }
    }
})
