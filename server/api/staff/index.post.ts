import bcrypt from 'bcrypt'
import prisma from '~/server/utils/prisma'
import { requireRole } from '~/server/utils/auth'
import { userSchema } from '~/server/utils/validators'

export default defineEventHandler(async (event) => {
    requireRole(event, ['ADMIN'])

    const body = await readBody(event)
    const data = userSchema.parse(body)

    // Hash password
    const hashedPassword = await bcrypt.hash(data.password, 10)

    const user = await prisma.user.create({
        data: {
            ...data,
            password: hashedPassword
        },
        select: {
            id: true,
            name: true,
            email: true,
            role: true,
            phone: true,
            commissionRate: true,
            isActive: true,
            createdAt: true
        }
    })

    return {
        success: true,
        data: { user }
    }
})
