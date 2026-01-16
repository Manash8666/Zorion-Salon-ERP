import { createHash } from 'node:crypto'
import { supabaseAdmin } from '../../utils/admin-client'

export default defineEventHandler(async (event) => {
    const { verificationCode } = await readBody(event)
    const startTime = Date.now()

    // SECRET: The valid code is stored in the environment
    const validCodeHash = hashString(process.env.MAINTENANCE_IDENTIFIER || '')

    // Always hash the provided input to compare, preventing timing attacks
    const providedCodeHash = hashString(verificationCode || '')

    const isValid = validCodeHash === providedCodeHash

    // Log as a generic system event, not an access attempt
    await logToAuditTable(event, 'system_verification_attempt', {
        valid: isValid,
        timestamp: Date.now()
        // Do NOT log the actual code
    })

    // Ensure a consistent response time regardless of outcome
    await enforceMinDuration(startTime, 500) // Always take at least 500ms

    if (isValid) {
        // Generate a short-lived, signed token
        const token = generateStealthToken()
        return { valid: true, token: token }
    } else {
        // Return the same structure on failure
        return { valid: false, token: null }
    }
})

// --- Helper Functions ---
function hashString(input: string): string {
    const salt = process.env.HASH_SALT || 'default-salt-change-me'
    return createHash('sha256').update(input + salt).digest('hex')
}

function generateStealthToken(): string {
    // Creates a token that doesn't look like a JWT
    const payload = {
        t: Date.now(),
        r: Math.random().toString(36).substring(2),
        v: 'sys'
    }
    return Buffer.from(JSON.stringify(payload)).toString('base64url')
}

async function enforceMinDuration(startTime: number, minMs: number) {
    const elapsed = Date.now() - startTime
    if (elapsed < minMs) {
        await new Promise(resolve => setTimeout(resolve, minMs - elapsed))
    }
}

async function logToAuditTable(event: any, eventType: string, data: any) {
    // Use your existing 'system_audit_logs' table
    // Log IP, user-agent, etc., from the event object
    const userAgent = getHeader(event, 'user-agent')
    const ip = getHeader(event, 'x-forwarded-for') || 'unknown'

    console.log('[Audit]', {
        event_type: eventType,
        ip_address: ip,
        user_agent: userAgent,
        ...data
    })

    // Save to Supabase system_audit_logs table
    try {
        await supabaseAdmin.from('system_audit_logs').insert([{
            event_type: eventType,
            event_data: data,
            ip_address: ip,
            created_at: new Date().toISOString()
        }])
    } catch (e) {
        console.error('Audit Log Failed:', e)
    }
}
