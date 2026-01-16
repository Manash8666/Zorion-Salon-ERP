import Dexie, { type EntityTable } from 'dexie'

// Define local database types
export interface LocalUser {
    id: string
    name: string
    email?: string
    phone?: string
    password?: string // For offline auth
    role: 'OWNER' | 'ADMIN' | 'RECEPTIONIST' | 'EMPLOYEE'
    authMethod: 'EMAIL' | 'PHONE'
    commissionRate?: number
    isActive: boolean
    createdAt: Date
    updatedAt: Date
    lastSynced?: Date
    _pendingSync?: boolean // Flag for items waiting to sync
    _deleted?: boolean // Soft delete flag
}

export interface LocalCustomer {
    id: string
    name: string
    email?: string
    phone: string
    address?: string
    dateOfBirth?: Date
    notes?: string
    createdAt: Date
    updatedAt: Date
    lastSynced?: Date
    _pendingSync?: boolean
    _deleted?: boolean
}

export interface LocalService {
    id: string
    name: string
    description?: string
    duration: number
    price: number
    category: string
    isActive: boolean
    createdAt: Date
    updatedAt: Date
    lastSynced?: Date
    _pendingSync?: boolean
    _deleted?: boolean
}

export interface LocalAppointment {
    id: string
    customerId: string
    stylistId: string
    appointmentDate: Date
    startTime: Date
    endTime: Date
    status: 'SCHEDULED' | 'COMPLETED' | 'CANCELLED' | 'NO_SHOW'
    notes?: string
    createdAt: Date
    updatedAt: Date
    lastSynced?: Date
    _pendingSync?: boolean
    _deleted?: boolean
}

export interface LocalAppointmentService {
    id: string
    appointmentId: string
    serviceId: string
    price: number
    _pendingSync?: boolean
    _deleted?: boolean
}

export interface LocalInvoice {
    id: string
    invoiceNumber: string
    customerId: string
    appointmentId: string
    subtotal: number
    discount: number
    total: number
    paymentMethod?: 'CASH' | 'CARD' | 'UPI'
    paymentStatus: 'PAID' | 'PENDING' | 'CANCELLED'
    issuedAt: Date
    paidAt?: Date
    createdAt: Date
    updatedAt: Date
    lastSynced?: Date
    _pendingSync?: boolean
    _deleted?: boolean
}

export interface LocalProduct {
    id: string
    name: string
    description?: string
    category: string
    brand?: string
    quantityInStock: number
    unitPrice: number
    reorderLevel: number
    createdAt: Date
    updatedAt: Date
    lastSynced?: Date
    _pendingSync?: boolean
    _deleted?: boolean
}

export interface SyncQueue {
    id?: number
    tableName: string
    operation: 'CREATE' | 'UPDATE' | 'DELETE'
    recordId: string
    data: any
    timestamp: Date
    retryCount: number
    error?: string
}

// Create Dexie database class
class ZorionLocalDB extends Dexie {
    users!: EntityTable<LocalUser, 'id'>
    customers!: EntityTable<LocalCustomer, 'id'>
    services!: EntityTable<LocalService, 'id'>
    appointments!: EntityTable<LocalAppointment, 'id'>
    appointmentServices!: EntityTable<LocalAppointmentService, 'id'>
    invoices!: EntityTable<LocalInvoice, 'id'>
    products!: EntityTable<LocalProduct, 'id'>
    syncQueue!: EntityTable<SyncQueue, 'id'>

    constructor() {
        super('ZorionSalonERP')

        this.version(1).stores({
            users: 'id, email, phone, role, authMethod, isActive, lastSynced, _pendingSync',
            customers: 'id, email, phone, lastSynced, _pendingSync',
            services: 'id, category, isActive, lastSynced, _pendingSync',
            appointments: 'id, customerId, stylistId, appointmentDate, status, lastSynced, _pendingSync',
            appointmentServices: 'id, appointmentId, serviceId, _pendingSync',
            invoices: 'id, invoiceNumber, customerId, appointmentId, paymentStatus, lastSynced, _pendingSync',
            products: 'id, category, quantityInStock, lastSynced, _pendingSync',
            syncQueue: '++id, tableName, timestamp, retryCount',
        })
    }
}

// Export singleton instance
export const localDB = new ZorionLocalDB()

// Helper functions for common operations
export const clearAllData = async () => {
    await localDB.users.clear()
    await localDB.customers.clear()
    await localDB.services.clear()
    await localDB.appointments.clear()
    await localDB.appointmentServices.clear()
    await localDB.invoices.clear()
    await localDB.products.clear()
    await localDB.syncQueue.clear()
}

export const getPendingSyncCount = async () => {
    const counts = await Promise.all([
        localDB.users.filter(u => u._pendingSync === true).count(),
        localDB.customers.filter(c => c._pendingSync === true).count(),
        localDB.services.filter(s => s._pendingSync === true).count(),
        localDB.appointments.filter(a => a._pendingSync === true).count(),
        localDB.appointmentServices.filter(a => a._pendingSync === true).count(),
        localDB.invoices.filter(i => i._pendingSync === true).count(),
        localDB.products.filter(p => p._pendingSync === true).count(),
    ])
    return counts.reduce((sum, count) => sum + count, 0)
}

export const getLastSyncTime = async () => {
    const tables = [
        localDB.users,
        localDB.customers,
        localDB.services,
        localDB.appointments,
        localDB.invoices,
        localDB.products,
    ]

    const lastSyncTimes = await Promise.all(
        tables.map(async (table) => {
            const records = await table.orderBy('lastSynced').reverse().limit(1).toArray()
            return records[0]?.lastSynced || null
        })
    )

    const validTimes = lastSyncTimes.filter((time) => time !== null) as Date[]
    if (validTimes.length === 0) return null

    return new Date(Math.max(...validTimes.map((t) => t.getTime())))
}
