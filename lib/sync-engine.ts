import { supabase, isOnline } from './supabase-config'
import { localDB } from './local-db'
import type {
    LocalUser,
    LocalCustomer,
    LocalService,
    LocalAppointment,
    LocalAppointmentService,
    LocalInvoice,
    LocalProduct,
    SyncQueue
} from './local-db'

// Sync status
export type SyncStatus = 'idle' | 'syncing' | 'error'

class SyncEngine {
    private syncStatus: SyncStatus = 'idle'
    private lastSyncTime: Date | null = null
    private syncInterval: NodeJS.Timeout | null = null
    private realtimeSubscriptions: any[] = []

    constructor() {
        // Auto-sync on network reconnection
        if (typeof window !== 'undefined') {
            window.addEventListener('online', () => this.performSync())
        }
    }

    // Get current sync status
    getStatus(): SyncStatus {
        return this.syncStatus
    }

    getLastSyncTime(): Date | null {
        return this.lastSyncTime
    }

    // Start auto-sync (every 30 seconds when online)
    startAutoSync() {
        if (this.syncInterval) return

        this.syncInterval = setInterval(() => {
            if (isOnline()) {
                this.performSync()
            }
        }, 30000) // 30 seconds
    }

    // Stop auto-sync
    stopAutoSync() {
        if (this.syncInterval) {
            clearInterval(this.syncInterval)
            this.syncInterval = null
        }
    }

    // Main sync function
    async performSync(): Promise<void> {
        if (!isOnline()) {
            console.log('Offline - skipping sync')
            return
        }

        if (this.syncStatus === 'syncing') {
            console.log('Sync already in progress')
            return
        }

        try {
            this.syncStatus = 'syncing'
            console.log('Starting sync...')

            // 1. Push local changes to Supabase
            await this.pushLocalChanges()

            // 2. Pull remote changes from Supabase
            await this.pullRemoteChanges()

            this.syncStatus = 'idle'
            this.lastSyncTime = new Date()
            console.log('Sync completed successfully')

        } catch (error) {
            console.error('Sync error:', error)
            this.syncStatus = 'error'
            throw error
        }
    }

    // Push local changes to Supabase
    private async pushLocalChanges(): Promise<void> {
        // Process sync queue
        const queueItems = await localDB.syncQueue.orderBy('timestamp').toArray()

        for (const item of queueItems) {
            try {
                await this.processSyncQueueItem(item)
                await localDB.syncQueue.delete(item.id!)
            } catch (error) {
                console.error(`Failed to sync item ${item.id}:`, error)
                // Increment retry count
                await localDB.syncQueue.update(item.id!, {
                    retryCount: item.retryCount + 1,
                    error: (error as Error).message,
                })
            }
        }

        // Sync pending records
        await this.syncPendingUsers()
        await this.syncPendingCustomers()
        await this.syncPendingServices()
        await this.syncPendingAppointments()
        await this.syncPendingInvoices()
        await this.syncPendingProducts()
    }

    // Pull remote changes from Supabase
    private async pullRemoteChanges(): Promise<void> {
        const lastSync = this.lastSyncTime || new Date(0)

        // Pull all tables
        await this.pullTable('users', lastSync)
        await this.pullTable('customers', lastSync)
        await this.pullTable('services', lastSync)
        await this.pullTable('appointments', lastSync)
        await this.pullTable('appointment_services', lastSync)
        await this.pullTable('invoices', lastSync)
        await this.pullTable('products', lastSync)
    }

    // Generic pull function for a table
    private async pullTable(tableName: string, since: Date): Promise<void> {
        try {
            const { data, error } = await supabase
                .from(tableName)
                .select('*')
                .gte('updated_at', since.toISOString())

            if (error) throw error

            if (!data || data.length === 0) return

            // Convert and store in local DB
            const localTableName = this.getLocalTableName(tableName)
            const convertedData = data.map(record => this.convertToLocalFormat(tableName, record))

            // Upsert into local DB
            await (localDB as any)[localTableName].bulkPut(convertedData)

            console.log(`Pulled ${data.length} records from ${tableName}`)
        } catch (error) {
            console.error(`Error pulling ${tableName}:`, error)
        }
    }

    // Sync pending users
    private async syncPendingUsers(): Promise<void> {
        const pending = await localDB.users.filter(u => u._pendingSync === true).toArray()

        for (const user of pending) {
            try {
                const supabaseData = this.convertToSupabaseFormat('users', user)

                if (user._deleted) {
                    await supabase.from('users').delete().eq('id', user.id)
                } else {
                    const { error } = await supabase.from('users').upsert(supabaseData)
                    if (error) throw error
                }

                // Mark as synced
                await localDB.users.update(user.id, {
                    _pendingSync: false,
                    lastSynced: new Date(),
                })
            } catch (error) {
                console.error(`Failed to sync user ${user.id}:`, error)
            }
        }
    }

    // Sync pending customers
    private async syncPendingCustomers(): Promise<void> {
        const pending = await localDB.customers.filter(c => c._pendingSync === true).toArray()

        for (const customer of pending) {
            try {
                const supabaseData = this.convertToSupabaseFormat('customers', customer)

                if (customer._deleted) {
                    await supabase.from('customers').delete().eq('id', customer.id)
                } else {
                    const { error } = await supabase.from('customers').upsert(supabaseData)
                    if (error) throw error
                }

                await localDB.customers.update(customer.id, {
                    _pendingSync: false,
                    lastSynced: new Date(),
                })
            } catch (error) {
                console.error(`Failed to sync customer ${customer.id}:`, error)
            }
        }
    }

    // Sync pending services
    private async syncPendingServices(): Promise<void> {
        const pending = await localDB.services.filter(s => s._pendingSync === true).toArray()

        for (const service of pending) {
            try {
                const supabaseData = this.convertToSupabaseFormat('services', service)

                if (service._deleted) {
                    await supabase.from('services').delete().eq('id', service.id)
                } else {
                    const { error } = await supabase.from('services').upsert(supabaseData)
                    if (error) throw error
                }

                await localDB.services.update(service.id, {
                    _pendingSync: false,
                    lastSynced: new Date(),
                })
            } catch (error) {
                console.error(`Failed to sync service ${service.id}:`, error)
            }
        }
    }

    // Sync pending appointments
    private async syncPendingAppointments(): Promise<void> {
        const pending = await localDB.appointments.filter(a => a._pendingSync === true).toArray()

        for (const appointment of pending) {
            try {
                const supabaseData = this.convertToSupabaseFormat('appointments', appointment)

                if (appointment._deleted) {
                    await supabase.from('appointments').delete().eq('id', appointment.id)
                } else {
                    const { error } = await supabase.from('appointments').upsert(supabaseData)
                    if (error) throw error
                }

                await localDB.appointments.update(appointment.id, {
                    _pendingSync: false,
                    lastSynced: new Date(),
                })
            } catch (error) {
                console.error(`Failed to sync appointment ${appointment.id}:`, error)
            }
        }
    }

    // Sync pending invoices
    private async syncPendingInvoices(): Promise<void> {
        const pending = await localDB.invoices.filter(i => i._pendingSync === true).toArray()

        for (const invoice of pending) {
            try {
                const supabaseData = this.convertToSupabaseFormat('invoices', invoice)

                if (invoice._deleted) {
                    await supabase.from('invoices').delete().eq('id', invoice.id)
                } else {
                    const { error } = await supabase.from('invoices').upsert(supabaseData)
                    if (error) throw error
                }

                await localDB.invoices.update(invoice.id, {
                    _pendingSync: false,
                    lastSynced: new Date(),
                })
            } catch (error) {
                console.error(`Failed to sync invoice ${invoice.id}:`, error)
            }
        }
    }

    // Sync pending products
    private async syncPendingProducts(): Promise<void> {
        const pending = await localDB.products.filter(p => p._pendingSync === true).toArray()

        for (const product of pending) {
            try {
                const supabaseData = this.convertToSupabaseFormat('products', product)

                if (product._deleted) {
                    await supabase.from('products').delete().eq('id', product.id)
                } else {
                    const { error } = await supabase.from('products').upsert(supabaseData)
                    if (error) throw error
                }

                await localDB.products.update(product.id, {
                    _pendingSync: false,
                    lastSynced: new Date(),
                })
            } catch (error) {
                console.error(`Failed to sync product ${product.id}:`, error)
            }
        }
    }

    // Process individual sync queue item
    private async processSyncQueueItem(item: SyncQueue): Promise<void> {
        const { tableName, operation, recordId, data } = item

        switch (operation) {
            case 'CREATE':
            case 'UPDATE':
                await supabase.from(tableName).upsert(data)
                break
            case 'DELETE':
                await supabase.from(tableName).delete().eq('id', recordId)
                break
        }
    }

    // Helper: Get local table name from Supabase table name
    private getLocalTableName(supabaseTable: string): string {
        const mapping: Record<string, string> = {
            'users': 'users',
            'customers': 'customers',
            'services': 'services',
            'appointments': 'appointments',
            'appointment_services': 'appointmentServices',
            'invoices': 'invoices',
            'products': 'products',
        }
        return mapping[supabaseTable] || supabaseTable
    }

    // Helper: Convert Supabase format to local format
    private convertToLocalFormat(tableName: string, record: any): any {
        // Convert snake_case to camelCase and convert date strings to Date objects
        const converted: any = {
            id: record.id,
        }

        Object.keys(record).forEach(key => {
            const camelKey = key.replace(/_([a-z])/g, (_, letter) => letter.toUpperCase())
            const value = record[key]

            // Convert date strings to Date objects
            if (typeof value === 'string' && (key.includes('date') || key.includes('at') || key === 'time')) {
                converted[camelKey] = new Date(value)
            } else {
                converted[camelKey] = value
            }
        })

        converted._pendingSync = false
        converted.lastSynced = new Date()

        return converted
    }

    // Helper: Convert local format to Supabase format
    private convertToSupabaseFormat(tableName: string, record: any): any {
        // Convert camelCase to snake_case and convert Date objects to ISO strings
        const converted: any = {}

        Object.keys(record).forEach(key => {
            // Skip internal fields
            if (key.startsWith('_')) return

            const snakeKey = key.replace(/[A-Z]/g, letter => `_${letter.toLowerCase()}`)
            const value = record[key]

            // Convert Date objects to ISO strings
            if (value instanceof Date) {
                converted[snakeKey] = value.toISOString()
            } else if (value !== undefined && value !== null) {
                converted[snakeKey] = value
            }
        })

        converted.updated_at = new Date().toISOString()

        return converted
    }

    // Subscribe to real-time changes
    subscribeToRealtime() {
        const tables = ['users', 'customers', 'services', 'appointments', 'invoices', 'products']

        tables.forEach(table => {
            const subscription = supabase
                .channel(`${table}_changes`)
                .on('postgres_changes',
                    { event: '*', schema: 'public', table },
                    (payload) => this.handleRealtimeChange(table, payload)
                )
                .subscribe()

            this.realtimeSubscriptions.push(subscription)
        })
    }

    // Handle real-time change
    private async handleRealtimeChange(table: string, payload: any) {
        console.log(`Real-time change in ${table}:`, payload)

        const localTableName = this.getLocalTableName(table)
        const localData = this.convertToLocalFormat(table, payload.new || payload.old)

        switch (payload.eventType) {
            case 'INSERT':
            case 'UPDATE':
                await (localDB as any)[localTableName].put(localData)
                break
            case 'DELETE':
                await (localDB as any)[localTableName].delete(payload.old.id)
                break
        }
    }

    // Unsubscribe from real-time
    unsubscribeFromRealtime() {
        this.realtimeSubscriptions.forEach(sub => sub.unsubscribe())
        this.realtimeSubscriptions = []
    }
}

// Export singleton instance
export const syncEngine = new SyncEngine()
