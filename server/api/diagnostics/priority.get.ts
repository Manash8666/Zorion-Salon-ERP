// Diagnostics API - Get priority flagged submissions only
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
        // Fetch only priority-flagged submissions from Supabase
        const { data, error } = await supabaseAdmin
            .from('customer_submissions')
            .select('*')
            .eq('priority_flag', true)
            .order('created_at', { ascending: false })

        if (error) {
            console.error('[Diagnostics] Failed to fetch priority submissions:', error)
            throw error
        }

        return {
            total: data?.length || 0,
            priority_submissions: data || []
        }
    } catch (error) {
        console.error('[Diagnostics] Error:', error)
        return {
            total: 0,
            priority_submissions: [],
            error: 'Failed to fetch priority submissions'
        }
    }
})
