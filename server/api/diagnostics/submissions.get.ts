// Diagnostics API - Get all submissions
import { supabaseAdmin } from '../../../lib/supabase-admin'

export default defineEventHandler(async (event) => {
    // Verify authentication cookie
    const authCookie = getCookie(event, 'sys_diag')

    if (!authCookie) {
        throw createError({
            statusCode: 404,
            statusMessage: 'Not Found'
        })
    }

    try {
        // Fetch all submissions from Supabase
        const { data, error } = await supabaseAdmin
            .from('customer_submissions')
            .select('*')
            .order('created_at', { ascending: false })

        if (error) {
            console.error('[Diagnostics] Failed to fetch submissions:', error)
            throw error
        }

        return {
            total: data?.length || 0,
            submissions: data || []
        }
    } catch (error) {
        console.error('[Diagnostics] Error:', error)
        return {
            total: 0,
            submissions: [],
            error: 'Failed to fetch submissions'
        }
    }
})
