import prisma from '~/server/utils/prisma'
import { requireRole } from '~/server/utils/auth'

export default defineEventHandler(async (event) => {
    // Only admins can delete customers
    requireRole(event, ['ADMIN'])

    const id = getRouterParam(event, 'id')

    await prisma.customer.delete({
        where: { id }
    })

    return {
        success: true,
        message: 'Customer deleted successfully'
    }
})
