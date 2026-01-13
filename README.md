# Zorion Salon ERP

A modern, offline-first salon management system built with Nuxt 3, PostgreSQL, and PWA capabilities.

## Features

✨ **Modern Stack**
- Nuxt 3 with Vue 3 Composition API
- TypeScript for type safety
- PostgreSQL database with Prisma ORM
- Tailwind CSS for beautiful UI
- PWA with offline-first architecture

🔐 **Authentication & Authorization**
- JWT-based authentication
- Role-based access control (Admin, Stylist, Receptionist)
- Secure password hashing with bcrypt

📱 **Core Features**
- **Appointments**: Book and manage appointments with conflict detection
- **Customers**: Complete customer database with history
- **Services**: Service catalog with pricing (INR)
- **Invoices**: Auto-generated invoices with payment tracking
- **Staff**: Manage team members with commission rates
- **Inventory**: Track products and low stock alerts

💰 **Business Features**
- INR currency (no GST calculations)
- Commission tracking for stylists
- Payment methods: Cash, Card, UPI
- Service duration-based scheduling

## Prerequisites

- Node.js 18+ and npm
- PostgreSQL 14+ database

## Installation

### 1. Clone the repository

```bash
git clone <your-repo-url>
cd Zorion-Salon-ERP
```

### 2. Install dependencies

```bash
npm install
```

### 3. Set up environment variables

Copy the example environment file:

```bash
copy .env.example .env
```

Edit `.env` and update the database URL:

```env
DATABASE_URL="postgresql://user:password@localhost:5432/zorion_salon_erp?schema=public"
JWT_SECRET="your-secret-key-change-in-production"
```

### 4. Set up the database

Run Prisma migrations to create the database schema:

```bash
npx prisma migrate dev --name init
```

Generate Prisma client:

```bash
npx prisma generate
```

### 5. Seed the database

Populate with sample data (admin user, services, etc.):

```bash
npx prisma db seed
```

Default admin credentials:
- **Email**: `admin@zorion.com`
- **Password**: `12345`

## Development

Start the development server:

```bash
npm run dev
```

Visit `http://localhost:3000` in your browser.

## Building for Production

```bash
npm run build
npm run preview
```

## Database Management

### View database in Prisma Studio

```bash
npx prisma studio
```

### Create a new migration

```bash
npx prisma migrate dev --name your_migration_name
```

### Reset database (⚠️ destroys all data)

```bash
npx prisma migrate reset
```

## Default Users

After seeding, the following users are available:

| Email | Password | Role | Commission |
|-------|----------|------|------------|
| admin@zorion.com | 12345 | Admin | - |
| priya@zorion.com | 12345 | Stylist | 30% |
| raj@zorion.com | 12345 | Stylist | 25% |
| reception@zorion.com | 12345 | Receptionist | - |

## Project Structure

```
zorion-salon-erp/
├── pages/              # Nuxt pages (routes)
├── components/         # Vue components
├── layouts/            # App layouts
├── stores/             # Pinia stores
├── middleware/         # Route middleware
├── server/
│   ├── api/           # API endpoints
│   └── utils/         # Server utilities
├── prisma/
│   ├── schema.prisma  # Database schema
│   └── seed.ts        # Seed data
└── public/            # Static assets
```

## API Endpoints

### Authentication
- `POST /api/auth/login` - Login
- `POST /api/auth/logout` - Logout
- `GET /api/auth/me` - Get current user

### Customers
- `GET /api/customers` - List customers
- `POST /api/customers` - Create customer
- `GET /api/customers/:id` - Get customer
- `PUT /api/customers/:id` - Update customer
- `DELETE /api/customers/:id` - Delete customer (admin only)

### Services
- `GET /api/services` - List services
- `POST /api/services` - Create service (admin only)
- `PUT /api/services/:id` - Update service (admin only)

### Appointments
- `GET /api/appointments` - List appointments
- `POST /api/appointments` - Create appointment
- `PUT /api/appointments/:id` - Update appointment status

### Invoices
- `GET /api/invoices` - List invoices
- `POST /api/invoices` - Create invoice
- `GET /api/invoices/:id` - Get invoice
- `PUT /api/invoices/:id` - Update payment status

### Staff
- `GET /api/staff` - List staff (admin only)
- `POST /api/staff` - Create staff member (admin only)

## Offline Support

The app is built as a Progressive Web App (PWA) with offline capabilities:

- Service worker caches static assets
- IndexedDB for offline data storage
- Background sync for failed requests
- Installable on desktop and mobile devices

## Tech Stack

- **Frontend**: Nuxt 3, Vue 3, TypeScript
- **Styling**: Tailwind CSS
- **State Management**: Pinia
- **Database**: PostgreSQL
- **ORM**: Prisma
- **Authentication**: JWT, bcrypt
- **Validation**: Zod
- **PWA**: @vite-pwa/nuxt

## License

MIT

## Support

For support, email support@zorion.com or visit our salon in Ahmedabad.

---

Built with ❤️ for Zorion Salon, Ahmedabad
