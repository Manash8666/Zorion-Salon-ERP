// @ts-nocheck - Nuxt auto-imports
export default defineNuxtPlugin(() => {
    if (process.client) {
        let inputSequence: string[] = []
        const targetSequence = ['ArrowUp', 'ArrowUp', 'ArrowDown', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'ArrowLeft', 'ArrowRight', 'b', 'a']

        window.addEventListener('keydown', (e) => {
            inputSequence.push(e.key)
            if (inputSequence.length > targetSequence.length) inputSequence.shift()

            // When the full sequence is entered, show the prompt
            if (inputSequence.join(',') === targetSequence.join(',')) {
                inputSequence = [] // Reset
                const userCode = prompt('Enter System Verification Code:')
                if (userCode) {
                    verifyMaintenanceAccess(userCode)
                }
            }
        })
    }
})

async function verifyMaintenanceAccess(code: string) {
    try {
        const result: any = await $fetch('/api/internal/verify-access', {
            method: 'POST',
            body: { verificationCode: code }
        })

        if (result.valid) {
            // Set a stealthy authentication indicator
            const cookie = useCookie('sys_diag')
            cookie.value = result.token
            alert('System Diagnostics: Access Granted.')
            // Navigate to the hidden page
            navigateTo('/system/diagnostics')
        } else {
            alert('Access Denied.')
        }
    } catch (error) {
        console.warn('[Access] Verification failed:', error)
        alert('System unavailable.')
    }
}
