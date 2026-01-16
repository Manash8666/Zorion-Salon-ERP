import { defineEventHandler, readBody, createError } from 'h3'
import { supabaseAdmin } from '../../utils/admin-client'
import crypto from 'crypto'

export default defineEventHandler(async (event) => {
    const body = await readBody(event)
    const { phone, pin } = body

    if (!phone || !pin) {
        throw createError({
            statusCode: 400,
            statusMessage: 'Phone and PIN are required'
        })
    }

    // 1. Fetch user by phone
    const { data: user, error: userError } = await supabaseAdmin
        .from('users')
        .select('*')
        .eq('phone', phone) // Assumes phone includes +91 or match DB format
        // Format in DB might be +919876543210 or just digits. 
        // PhoneLogin sends +91 prefix.
        .single()

    if (userError || !user) {
        throw createError({
            statusCode: 401,
            statusMessage: 'User not found'
        })
    }

    // 2. Hash the input PIN (SHA-256)
    const hash = crypto.createHash('sha256').update(pin).digest('hex')

    // 3. Compare with stored hash
    if (user.pin_hash !== hash) {
        throw createError({
            statusCode: 401,
            statusMessage: 'Invalid PIN'
        })
    }

    // 4. Return user info (excluding secrets)
    const { pin_hash, password, ...safeUser } = user
    return {
        success: true,
        user: safeUser
    }
})
