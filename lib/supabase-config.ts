import { createClient } from '@supabase/supabase-js'

// Supabase configuration
const supabaseUrl = (import.meta as any).env?.VITE_SUPABASE_URL || process.env.SUPABASE_URL || ''
const supabaseAnonKey = (import.meta as any).env?.VITE_SUPABASE_ANON_KEY || process.env.SUPABASE_ANON_KEY || ''

// Create Supabase client
export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
    auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
        storage: typeof window !== 'undefined' ? window.localStorage : undefined,
    },
    realtime: {
        params: {
            eventsPerSecond: 10,
        },
    },
})

// Database types (will be auto-generated from Supabase later)
export interface Database {
    public: {
        Tables: {
            users: {
                Row: {
                    id: string
                    name: string
                    email: string
                    password: string
                    role: 'OWNER' | 'ADMIN' | 'RECEPTIONIST' | 'EMPLOYEE'
                    phone: string | null
                    commission_rate: number | null
                    is_active: boolean
                    created_at: string
                    updated_at: string
                    last_synced: string | null
                }
                Insert: Omit<Database['public']['Tables']['users']['Row'], 'id' | 'created_at' | 'updated_at'>
                Update: Partial<Database['public']['Tables']['users']['Insert']>
            }
            customers: {
                Row: {
                    id: string
                    name: string
                    email: string | null
                    phone: string
                    address: string | null
                    date_of_birth: string | null
                    notes: string | null
                    created_at: string
                    updated_at: string
                    last_synced: string | null
                }
                Insert: Omit<Database['public']['Tables']['customers']['Row'], 'id' | 'created_at' | 'updated_at'>
                Update: Partial<Database['public']['Tables']['customers']['Insert']>
            }
            services: {
                Row: {
                    id: string
                    name: string
                    description: string | null
                    duration: number
                    price: number
                    category: string
                    is_active: boolean
                    created_at: string
                    updated_at: string
                    last_synced: string | null
                }
                Insert: Omit<Database['public']['Tables']['services']['Row'], 'id' | 'created_at' | 'updated_at'>
                Update: Partial<Database['public']['Tables']['services']['Insert']>
            }
            appointments: {
                Row: {
                    id: string
                    customer_id: string
                    stylist_id: string
                    appointment_date: string
                    start_time: string
                    end_time: string
                    status: 'SCHEDULED' | 'COMPLETED' | 'CANCELLED' | 'NO_SHOW'
                    notes: string | null
                    created_at: string
                    updated_at: string
                    last_synced: string | null
                }
                Insert: Omit<Database['public']['Tables']['appointments']['Row'], 'id' | 'created_at' | 'updated_at'>
                Update: Partial<Database['public']['Tables']['appointments']['Insert']>
            }
            appointment_services: {
                Row: {
                    id: string
                    appointment_id: string
                    service_id: string
                    price: number
                }
                Insert: Omit<Database['public']['Tables']['appointment_services']['Row'], 'id'>
                Update: Partial<Database['public']['Tables']['appointment_services']['Insert']>
            }
            invoices: {
                Row: {
                    id: string
                    invoice_number: string
                    customer_id: string
                    appointment_id: string
                    subtotal: number
                    discount: number
                    total: number
                    payment_method: 'CASH' | 'CARD' | 'UPI' | null
                    payment_status: 'PAID' | 'PENDING' | 'CANCELLED'
                    issued_at: string
                    paid_at: string | null
                    created_at: string
                    updated_at: string
                    last_synced: string | null
                }
                Insert: Omit<Database['public']['Tables']['invoices']['Row'], 'id' | 'created_at' | 'updated_at'>
                Update: Partial<Database['public']['Tables']['invoices']['Insert']>
            }
            products: {
                Row: {
                    id: string
                    name: string
                    description: string | null
                    category: string
                    brand: string | null
                    quantity_in_stock: number
                    unit_price: number
                    reorder_level: number
                    created_at: string
                    updated_at: string
                    last_synced: string | null
                }
                Insert: Omit<Database['public']['Tables']['products']['Row'], 'id' | 'created_at' | 'updated_at'>
                Update: Partial<Database['public']['Tables']['products']['Insert']>
            }
        }
    }
}

// Helper to check connection status
export const isOnline = () => {
    return typeof navigator !== 'undefined' ? navigator.onLine : true
}

// Helper to get current user
export const getCurrentUser = async () => {
    const { data: { user } } = await supabase.auth.getUser()
    return user
}

// Helper to sign out
export const signOut = async () => {
    await supabase.auth.signOut()
}
