import bcrypt from 'bcrypt'
import prisma from '~/server/utils/prisma'
import { signToken } from '~/server/utils/auth'
import { loginSchema } from '~/server/utils/validators'

export default defineEventHandler(async (event) => {
    try {
        // Parse and validate request body
        const body = await readBody(event)
        const { email, password } = loginSchema.parse(body)

        // Find user by email
        const user = await prisma.user.findUnique({
            where: { email },
            select: {
                id: true,
                name: true,
                email: true,
                password: true,
                role: true,
                phone: true,
                commissionRate: true,
                isActive: true
            }
        })

        // Check if user exists and is active
        if (!user) {
            throw createError({
                statusCode: 401,
                message: 'Invalid email or password'
            })
        }

        if (!user.isActive) {
            throw createError({
                statusCode: 403,
                message: 'Account is deactivated. Please contact admin.'
            })
        }

        // Verify password
        const isPasswordValid = await bcrypt.compare(password, user.password)

        if (!isPasswordValid) {
            throw createError({
                statusCode: 401,
                message: 'Invalid email or password'
            })
        }

        // Generate JWT token
        const token = signToken({
            userId: user.id,
            role: user.role
        })

        // Return user data (without password) and token
        const { password: _, ...userWithoutPassword } = user

        return {
            success: true,
            data: {
                user: userWithoutPassword,
                token
            }
        }
    } catch (error: any) {
        if (error.statusCode) {
            throw error
        }

        console.error('Login error:', error)
        throw createError({
            statusCode: 500,
            message: 'An error occurred during login'
        })
    }
})
