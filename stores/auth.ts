import { defineStore } from 'pinia'
import type { User } from '@prisma/client'

interface AuthState {
    user: Omit<User, 'password'> | null
    token: string | null
    isAuthenticated: boolean
}

export const useAuthStore = defineStore('auth', {
    state: (): AuthState => ({
        user: null,
        token: null,
        isAuthenticated: false
    }),

    actions: {
        async login(email: string, password: string) {
            try {
                const { data } = await $fetch('/api/auth/login', {
                    method: 'POST',
                    body: { email, password }
                })

                this.user = data.user
                this.token = data.token
                this.isAuthenticated = true

                // Store token in localStorage
                if (process.client) {
                    localStorage.setItem('auth_token', data.token)
                }

                return { success: true }
            } catch (error: any) {
                console.error('Login error:', error)
                return {
                    success: false,
                    message: error.data?.message || 'Login failed'
                }
            }
        },

        async logout() {
            this.user = null
            this.token = null
            this.isAuthenticated = false

            if (process.client) {
                localStorage.removeItem('auth_token')
            }

            await navigateTo('/login')
        },

        async fetchUser() {
            if (!this.token) return

            try {
                const { data } = await $fetch('/api/auth/me', {
                    headers: {
                        Authorization: `Bearer ${this.token}`
                    }
                })

                this.user = data.user
                this.isAuthenticated = true
            } catch (error) {
                console.error('Fetch user error:', error)
                this.logout()
            }
        },

        initAuth() {
            if (process.client) {
                const token = localStorage.getItem('auth_token')
                if (token) {
                    this.token = token
                    this.fetchUser()
                }
            }
        }
    }
})
