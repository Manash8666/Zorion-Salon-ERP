import { z } from 'zod'

// Auth Schemas
export const loginSchema = z.object({
    email: z.string().email('Invalid email address'),
    password: z.string().min(1, 'Password is required')
})

// Customer Schemas
export const customerSchema = z.object({
    name: z.string().min(2, 'Name must be at least 2 characters'),
    email: z.string().email('Invalid email').optional().nullable(),
    phone: z.string().min(10, 'Phone number must be at least 10 digits'),
    address: z.string().optional().nullable(),
    dateOfBirth: z.string().optional().nullable(),
    notes: z.string().optional().nullable()
})

// Service Schemas
export const serviceSchema = z.object({
    name: z.string().min(2, 'Service name is required'),
    description: z.string().optional().nullable(),
    duration: z.number().int().positive('Duration must be positive'),
    price: z.number().positive('Price must be positive'),
    category: z.string().min(1, 'Category is required'),
    isActive: z.boolean().optional()
})

// Appointment Schemas
export const appointmentSchema = z.object({
    customerId: z.string().uuid('Invalid customer ID'),
    stylistId: z.string().uuid('Invalid stylist ID'),
    appointmentDate: z.string(),
    startTime: z.string(),
    serviceIds: z.array(z.string().uuid()).min(1, 'At least one service is required'),
    notes: z.string().optional().nullable()
})

// Invoice Schemas
export const invoiceSchema = z.object({
    appointmentId: z.string().uuid('Invalid appointment ID'),
    discount: z.number().min(0).optional(),
    paymentMethod: z.enum(['CASH', 'CARD', 'UPI']).optional(),
    paymentStatus: z.enum(['PAID', 'PENDING', 'CANCELLED']).optional()
})

// User Schemas
export const userSchema = z.object({
    name: z.string().min(2, 'Name is required'),
    email: z.string().email('Invalid email'),
    password: z.string().min(5, 'Password must be at least 5 characters'),
    role: z.enum(['ADMIN', 'STYLIST', 'RECEPTIONIST']),
    phone: z.string().optional().nullable(),
    commissionRate: z.number().min(0).max(100).optional().nullable(),
    isActive: z.boolean().optional()
})

// Product Schemas
export const productSchema = z.object({
    name: z.string().min(2, 'Product name is required'),
    description: z.string().optional().nullable(),
    category: z.string().min(1, 'Category is required'),
    brand: z.string().optional().nullable(),
    quantityInStock: z.number().int().min(0),
    unitPrice: z.number().positive('Price must be positive'),
    reorderLevel: z.number().int().min(0).optional()
})
