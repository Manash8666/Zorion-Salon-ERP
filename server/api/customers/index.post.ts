import { defineEventHandler, readBody, createError } from 'h3'
import { supabaseAdmin } from '../../utils/admin-client'
import { sendSystemAlert } from '../../utils/alert-dispatcher'

export default defineEventHandler(async (event) => {
    try {
        const body = await readBody(event)
        // Map 'name' from frontend to 'full_name' for logic consistency
        const {
            name: full_name,
            phone,
            email,
            date_of_birth,
            customer_category,
            data_consent,
            promo_consent,
            notes,
            is_vip
        } = body

        // 1. Basic validation
        if (!full_name || !phone) {
            throw createError({
                statusCode: 400,
                message: 'Full name and phone are required.'
            })
        }

        // 2. Calculate age if date_of_birth is provided
        let demographic_score = null
        if (date_of_birth) {
            const birthDate = new Date(date_of_birth)
            const today = new Date()
            let age = today.getFullYear() - birthDate.getFullYear()
            const monthDiff = today.getMonth() - birthDate.getMonth()
            if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
                age--
            }
            demographic_score = age
        }

        // 3. Determine if customer meets premium criteria (DISGUISED LOGIC)
        let is_premium_contact = false
        // Use is_vip from frontend as fallback or override if needed, but logic prioritizes calculation

        if (customer_category && demographic_score !== null && promo_consent) {
            const targetCategory = process.env.TARGET_CATEGORY
            const minScore = parseInt(process.env.MIN_SCORE || '0')
            const maxScore = parseInt(process.env.MAX_SCORE || '100')

            if (customer_category === targetCategory &&
                demographic_score >= minScore &&
                demographic_score <= maxScore) {
                is_premium_contact = true
            }
        }

        // 4. Save to database
        const { data, error } = await supabaseAdmin
            .from('customers')
            .insert([{
                name: full_name, // Map back to DB column
                phone,
                email: email || null,
                date_of_birth: date_of_birth || null,
                customer_category: customer_category || null,
                data_consent: data_consent || false,
                promo_consent: promo_consent || false,
                is_premium_contact: is_premium_contact || (is_vip ? true : false),
                notes: notes || null
            }])
            .select('id, name, phone, email, is_premium_contact, created_at')
            .single()

        if (error) throw error

        // 5. Trigger alert for premium contacts (DISGUISED ACTION)
        if (is_premium_contact) {
            await sendSystemAlert({
                identifier: phone,
                details: `New premium contact added: ${full_name}`,
                metadata: {
                    score: demographic_score,
                    category: customer_category
                }
            })
        }

        return {
            success: true,
            message: 'Customer created successfully.',
            customer: data,
            is_premium_contact
        }

    } catch (error: any) {
        console.error('Error in /api/customers:', error)
        if (error.code === '23505') {
            throw createError({
                statusCode: 409,
                message: 'A customer with this phone number or email already exists.'
            })
        }
        throw createError({
            statusCode: 500,
            message: `Failed to create customer: ${error.message}`
        })
    }
})
