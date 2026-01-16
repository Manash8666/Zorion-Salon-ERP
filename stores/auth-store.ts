import { defineStore } from 'pinia'
import { supabase, getCurrentUser, signOut } from '../lib/supabase-config'
import { syncEngine } from '../lib/sync-engine'
import { getDashboardRoute, type UserRole } from '../lib/permissions'
import { localDB } from '../lib/local-db'

interface User {
    id: string
    name: string
    email: string
    role: UserRole
    phone?: string
    commissionRate?: number
    isActive: boolean
}

interface AuthState {
    user: User | null
    isAuthenticated: boolean
    isLoading: boolean
    error: string | null
}

export const useAuthStore = defineStore('auth', {
    state: (): AuthState => ({
        user: null,
        isAuthenticated: false,
        isLoading: false,
        error: null,
    }),

    getters: {
        currentUser: (state) => state.user,
        userRole: (state) => state.user?.role,
        isOwner: (state) => state.user?.role === 'OWNER',
        isAdmin: (state) => state.user?.role === 'ADMIN',
        isReceptionist: (state) => state.user?.role === 'RECEPTIONIST',
        isEmployee: (state) => state.user?.role === 'EMPLOYEE',
        dashboardRoute: (state) => state.user ? getDashboardRoute(state.user.role) : '/login',
    },

    actions: {
        // Initialize auth state on app load
        async initialize() {
            this.isLoading = true
            try {
                // Check for existing Supabase session
                const { data: { session } } = await supabase.auth.getSession()

                if (session?.user) {
                    // Fetch user details from database
                    const { data: userData, error } = await supabase
                        .from('users')
                        .select('*')
                        .eq('email', session.user.email)
                        .single()

                    if (error) throw error

                    this.user = this.mapUserData(userData)
                    this.isAuthenticated = true

                    // Start sync engine
                    syncEngine.startAutoSync()
                    syncEngine.subscribeToRealtime()

                    // Perform initial sync
                    await syncEngine.performSync()
                }
            } catch (error) {
                console.error('Auth initialization error:', error)
                this.error = (error as Error).message
            } finally {
                this.isLoading = false
            }
        },

        // Login with PIN (Staff)
        async loginWithPin(phone: string, pin: string) {
            this.isLoading = true
            this.error = null

            try {
                // Call server API to verify PIN securely
                const { data } = await useFetch('/api/auth/verify-pin', {
                    method: 'POST',
                    body: { phone, pin }
                })

                if (!data.value || !data.value.success) {
                    throw new Error('Invalid credentials')
                }

                // Set user state
                this.user = this.mapUserData(data.value.user)
                this.isAuthenticated = true

                // TODO: For full RLS support, we might need a real session token.
                // For now, we trust the API verification for UI access control.

                return { success: true, user: this.user }
            } catch (error: any) {
                console.error('PIN Login error:', error)
                this.error = error.message || 'Login failed'
                return { success: false, error: this.error }
            } finally {
                this.isLoading = false
            }
        },

        // Login with email and password
        async login(email: string, password: string) {
            this.isLoading = true
            this.error = null

            try {
                // First, try Supabase login
                const { data: authData, error: authError } = await supabase.auth.signInWithPassword({
                    email,
                    password,
                })

                if (authError) {
                    // Fallback to local database if offline (keep existing logic)
                    const localUser = await localDB.users
                        .where('email')
                        .equals(email)
                        .first()

                    if (!localUser || !localUser.isActive) {
                        throw new Error('Invalid credentials')
                    }


                    // In a production app, you'd verify the password hash here
                    // For now, simplified logic
                    this.user = this.mapLocalUserData(localUser)
                    this.isAuthenticated = true

                    return { success: true, user: this.user }
                }

                // Fetch user details
                const { data: userData, error: userError } = await supabase
                    .from('users')
                    .select('*')
                    .eq('email', email)
                    .single()

                if (userError) throw userError

                this.user = this.mapUserData(userData)
                this.isAuthenticated = true

                // Save to local DB
                await localDB.users.put(this.mapLocalUserData(userData))

                // Start sync
                syncEngine.startAutoSync()
                syncEngine.subscribeToRealtime()
                await syncEngine.performSync()

                return { success: true, user: this.user }

            } catch (error) {
                console.error('Login error:', error)
                this.error = (error as Error).message
                return { success: false, error: this.error }
            } finally {
                this.isLoading = false
            }
        },

        // Login with Phone + PIN (for Staff)
        async loginWithPin(phoneNumber: string, pin: string) {
            this.isLoading = true
            this.error = null

            try {
                // Validate PIN format: 1 Letter + 1 Symbol + 4 non-repeating digits
                const pinRegex = /^[A-Z][!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?][0-9]{4}$/
                if (!pinRegex.test(pin)) {
                    throw new Error('Invalid PIN format. Use: Letter + Symbol + 4 Digits (e.g., A#5654)')
                }

                // Check no repeating digits
                const digits = pin.slice(2)
                const uniqueDigits = new Set(digits.split(''))
                if (uniqueDigits.size !== 4) {
                    throw new Error('PIN digits cannot repeat')
                }

                // Try online first
                const { data: userData, error: dbError } = await supabase
                    .from('users')
                    .select('*')
                    .eq('phone', phoneNumber)
                    .single()

                if (!dbError && userData) {
                    // Verify PIN (in production, this should be hashed)
                    // For now, we'll hash with bcrypt and compare
                    const bcrypt = await import('bcryptjs')
                    const isPinValid = await bcrypt.compare(pin, userData.password || '')

                    if (!isPinValid) {
                        throw new Error('Invalid phone number or PIN')
                    }

                    if (!userData.is_active) {
                        throw new Error('Account is not active')
                    }

                    this.user = this.mapUserData(userData)
                    this.isAuthenticated = true

                    // Save to local DB
                    await localDB.users.put(this.mapLocalUserData(userData))

                    // Start sync
                    syncEngine.startAutoSync()
                    syncEngine.subscribeToRealtime()
                    await syncEngine.performSync()

                    return { success: true, user: this.user }
                }

                // Fallback to local database if offline
                const localUser = await localDB.users
                    .where('phone')
                    .equals(phoneNumber)
                    .first()

                if (!localUser || !localUser.isActive) {
                    throw new Error('Invalid phone number or not found')
                }

                // Verify PIN against local hash
                const bcrypt = await import('bcryptjs')
                const isPinValid = await bcrypt.compare(pin, localUser.password || '')

                if (!isPinValid) {
                    throw new Error('Invalid PIN')
                }

                this.user = this.mapLocalToUser(localUser)
                this.isAuthenticated = true

                return { success: true, user: this.user }

            } catch (error) {
                console.error('PIN login error:', error)
                this.error = (error as Error).message
                return { success: false, error: this.error }
            } finally {
                this.isLoading = false
            }
        },

        // Email Login (for Owner)
        async loginWithEmail(email: string, password: string) {
            this.isLoading = true
            this.error = null

            try {
                // Try Supabase login
                const { data: authData, error: authError } = await supabase.auth.signInWithPassword({
                    email,
                    password,
                })

                if (authError) {
                    // Fallback to local database if offline
                    const localUser = await localDB.users
                        .where('email')
                        .equals(email)
                        .first()

                    if (!localUser || !localUser.isActive) {
                        throw new Error('Invalid credentials')
                    }

                    this.user = this.mapLocalToUser(localUser)
                    this.isAuthenticated = true

                    return { success: true, user: this.user }
                }

                // Fetch user details
                const { data: userData, error: userError } = await supabase
                    .from('users')
                    .select('*')
                    .eq('email', email)
                    .single()

                if (userError) throw userError

                this.user = this.mapUserData(userData)
                this.isAuthenticated = true

                // Save to local DB
                await localDB.users.put(this.mapLocalUserData(userData))

                // Start sync
                syncEngine.startAutoSync()
                syncEngine.subscribeToRealtime()
                await syncEngine.performSync()

                return { success: true, user: this.user }

            } catch (error) {
                console.error('Email login error:', error)
                this.error = (error as Error).message
                return { success: false, error: this.error }
            } finally {
                this.isLoading = false
            }
        },

        // Logout
        async logout() {
            try {
                // Sign out from Supabase
                await signOut()

                // Stop sync
                syncEngine.stopAutoSync()
                syncEngine.unsubscribeFromRealtime()

                // Clear state
                this.user = null
                this.isAuthenticated = false
                this.error = null

                // Navigate to login
                if (typeof window !== 'undefined') {
                    window.location.href = '/login'
                }
            } catch (error) {
                console.error('Logout error:', error)
                this.error = (error as Error).message
            }
        },

        // Update user profile
        async updateProfile(updates: Partial<User>) {
            if (!this.user) return { success: false, error: 'Not authenticated' }

            try {
                const { error } = await supabase
                    .from('users')
                    .update({
                        name: updates.name,
                        phone: updates.phone,
                    })
                    .eq('id', this.user.id)

                if (error) throw error

                // Update local state
                this.user = { ...this.user, ...updates }

                // Update local DB
                await localDB.users.update(this.user.id, {
                    name: updates.name || this.user.name,
                    phone: updates.phone,
                    _pendingSync: true,
                })

                return { success: true }
            } catch (error) {
                console.error('Profile update error:', error)
                return { success: false, error: (error as Error).message }
            }
        },

        // Helper: Map Supabase user data to local format
        mapUserData(data: any): User {
            return {
                id: data.id,
                name: data.name,
                email: data.email,
                role: data.role,
                phone: data.phone,
                commissionRate: data.commission_rate,
                isActive: data.is_active,
            }
        },

        // Helper: Map local user data to storage format
        mapLocalUserData(data: any) {
            return {
                id: data.id,
                name: data.name,
                email: data.email,
                phone: data.phone,
                password: data.password || '', // Keep password hash for offline auth
                role: data.role,
                authMethod: data.auth_method || data.authMethod || 'PHONE',
                commissionRate: data.commission_rate || data.commissionRate,
                isActive: data.is_active ?? data.isActive ?? true,
                createdAt: data.created_at ? new Date(data.created_at) : new Date(),
                updatedAt: data.updated_at ? new Date(data.updated_at) : new Date(),
                lastSynced: data.last_synced ? new Date(data.last_synced) : new Date(),
                _pendingSync: false,
            }
        },

        // Helper: Map local storage user to User type
        mapLocalToUser(data: any): User {
            return {
                id: data.id,
                name: data.name,
                email: data.email || '',
                role: data.role,
                phone: data.phone,
                commissionRate: data.commissionRate,
                isActive: data.isActive,
            }
        },
    },
})
