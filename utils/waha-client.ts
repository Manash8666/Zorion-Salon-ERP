// @ts-nocheck
import { ref } from 'vue'

class WahaClient {
    private session: string

    constructor(session: string = 'default') {
        this.session = session
    }

    private get baseUrl() {
        const config = useRuntimeConfig()
        return config.public.wahaBase
    }

    // Get current session status
    async getStatus() {
        try {
            const response = await fetch(`${this.baseUrl}/api/sessions/${this.session}`)
            if (!response.ok) throw new Error('Failed to get status')
            return await response.json()
        } catch (error) {
            console.error('WAHA Status Error:', error)
            return { status: 'DISCONNECTED', error: true }
        }
    }

    // Get QR Code as Image Blob
    async getQR() {
        try {
            const response = await fetch(`${this.baseUrl}/api/${this.session}/auth/qr?format=image`)
            if (!response.ok) throw new Error('Failed to get QR')
            return await response.blob()
        } catch (error) {
            console.error('WAHA QR Error:', error)
            return null
        }
    }

    // Send Text Message
    async sendText(phone: string, text: string) {
        try {
            // Format phone: remove +, spaces, dashes
            const chatId = `${phone.replace(/[^0-9]/g, '')}@c.us`

            const response = await fetch(`${this.baseUrl}/api/sendText`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    session: this.session,
                    chatId,
                    text
                })
            })

            if (!response.ok) {
                const err = await response.json()
                throw new Error(err.message || 'Failed to send message')
            }
            return await response.json()
        } catch (error) {
            console.error('WAHA Send Error:', error)
            throw error
        }
    }
}

// Singleton instance
export const waha = new WahaClient()
