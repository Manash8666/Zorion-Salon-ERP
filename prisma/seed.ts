import { PrismaClient } from '@prisma/client'
import bcrypt from 'bcrypt'

const prisma = new PrismaClient()

async function main() {
    console.log('🌱 Seeding database...')

    // Create default admin user
    const hashedPassword = await bcrypt.hash('12345', 10)

    const admin = await prisma.user.upsert({
        where: { email: 'admin@zorion.com' },
        update: {},
        create: {
            name: 'Administrator',
            email: 'admin@zorion.com',
            password: hashedPassword,
            role: 'ADMIN',
            phone: '+91 9876543210',
            isActive: true
        }
    })
    console.log('✅ Created admin user:', admin.email)

    // Create sample stylists
    const stylist1 = await prisma.user.upsert({
        where: { email: 'priya@zorion.com' },
        update: {},
        create: {
            name: 'Priya Sharma',
            email: 'priya@zorion.com',
            password: hashedPassword,
            role: 'STYLIST',
            phone: '+91 9876543211',
            commissionRate: 30, // 30% commission
            isActive: true
        }
    })

    const stylist2 = await prisma.user.upsert({
        where: { email: 'raj@zorion.com' },
        update: {},
        create: {
            name: 'Raj Kumar',
            email: 'raj@zorion.com',
            password: hashedPassword,
            role: 'STYLIST',
            phone: '+91 9876543212',
            commissionRate: 25,
            isActive: true
        }
    })
    console.log('✅ Created stylists')

    // Create receptionist
    const receptionist = await prisma.user.upsert({
        where: { email: 'reception@zorion.com' },
        update: {},
        create: {
            name: 'Receptionist',
            email: 'reception@zorion.com',
            password: hashedPassword,
            role: 'RECEPTIONIST',
            phone: '+91 9876543213',
            isActive: true
        }
    })
    console.log('✅ Created receptionist')

    // Create sample services
    const services = [
        { name: 'Haircut - Men', description: 'Basic men\'s haircut', duration: 30, price: 500, category: 'Haircut' },
        { name: 'Haircut - Women', description: 'Basic women\'s haircut', duration: 45, price: 800, category: 'Haircut' },
        { name: 'Hair Coloring', description: 'Full hair coloring service', duration: 120, price: 2500, category: 'Coloring' },
        { name: 'Hair Spa', description: 'Relaxing hair spa treatment', duration: 60, price: 1500, category: 'Spa' },
        { name: 'Facial', description: 'Deep cleansing facial', duration: 45, price: 1200, category: 'Facial' },
        { name: 'Manicure', description: 'Hand care and nail polish', duration: 30, price: 600, category: 'Nails' },
        { name: 'Pedicure', description: 'Foot care and nail polish', duration: 45, price: 800, category: 'Nails' },
        { name: 'Hair Straightening', description: 'Permanent hair straightening', duration: 180, price: 5000, category: 'Treatment' },
        { name: 'Beard Trim', description: 'Professional beard shaping and trim', duration: 20, price: 300, category: 'Grooming' },
        { name: 'Highlights', description: 'Hair highlights', duration: 90, price: 2000, category: 'Coloring' }
    ]

    for (const service of services) {
        await prisma.service.upsert({
            where: { id: service.name }, // Using name as unique identifier for seed
            update: {},
            create: service
        })
    }
    console.log('✅ Created services')

    // Create sample customers
    const customers = [
        { name: 'Ananya Patel', email: 'ananya@example.com', phone: '+91 9123456780', address: 'Satellite, Ahmedabad' },
        { name: 'Rohan Mehta', email: 'rohan@example.com', phone: '+91 9123456781', address: 'Vastrapur, Ahmedabad' },
        { name: 'Sneha Gupta', email: 'sneha@example.com', phone: '+91 9123456782', address: 'Bodakdev, Ahmedabad' }
    ]

    for (const customer of customers) {
        await prisma.customer.upsert({
            where: { phone: customer.phone },
            update: {},
            create: customer
        })
    }
    console.log('✅ Created sample customers')

    // Create sample products
    const products = [
        { name: 'Shampoo - Loreal', category: 'Hair Care', brand: 'Loreal', quantityInStock: 25, unitPrice: 450, reorderLevel: 10 },
        { name: 'Conditioner - Loreal', category: 'Hair Care', brand: 'Loreal', quantityInStock: 20, unitPrice: 480, reorderLevel: 10 },
        { name: 'Hair Serum', category: 'Hair Care', brand: 'Loreal', quantityInStock: 15, unitPrice: 650, reorderLevel: 5 },
        { name: 'Hair Color - Black', category: 'Coloring', brand: 'Wella', quantityInStock: 30, unitPrice: 350, reorderLevel: 15 },
        { name: 'Hair Color - Brown', category: 'Coloring', brand: 'Wella', quantityInStock: 25, unitPrice: 350, reorderLevel: 15 },
        { name: 'Nail Polish - Red', category: 'Nails', brand: 'OPI', quantityInStock: 40, unitPrice: 250, reorderLevel: 10 },
        { name: 'Face Mask', category: 'Facial', brand: 'Biotique', quantityInStock: 18, unitPrice: 180, reorderLevel: 10 }
    ]

    for (const product of products) {
        await prisma.product.create({
            data: product
        })
    }
    console.log('✅ Created sample products')

    console.log('🎉 Seeding completed successfully!')
}

main()
    .catch((e) => {
        console.error('❌ Seeding failed:', e)
        process.exit(1)
    })
    .finally(async () => {
        await prisma.$disconnect()
    })
