# Zorion Salon ERP

A modern, **offline-first** salon management system built with Nuxt 3, Supabase, and PWA capabilities. Works seamlessly offline with automatic cloud synchronization when online.

## Features

✨ **Modern Stack**
- Nuxt 3 with Vue 3 Composition API
- TypeScript for type safety
- **Supabase** for cloud database & real-time sync (FREE tier)
- **Dexie.js** (IndexedDB) for offline-first local storage
- Tailwind CSS for beautiful UI
- PWA with full offline capabilities

🔐 **Authentication & Authorization**
- Supabase Auth with JWT
- **8-User Role System**:
  - 1 Owner (full access)
  - 1 Admin (business management)
  - 1 Reception (front desk)
  - 5 Employees (service delivery)
- Row-level security (RLS) for data protection
- Role-specific dashboards and permissions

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

🔄 **Offline-First**
- Full offline functionality - works without internet
- Automatic background sync when online
- Conflict resolution for concurrent edits
- Real-time updates across devices
- Queue offline operations

## Prerequisites

- Node.js 18+ and npm
- **Supabase account** (free tier) - [Sign up here](https://supabase.com)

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

### 3. Set up Supabase

1. Create a free account at [supabase.com](https://supabase.com)
2. Create a new project
3. Run SQL migrations from `supabase/migrations/` in order:
   - `01_schema.sql`
   - `02_rls_policies.sql`
   - `03_seed.sql`

See detailed instructions in [`supabase/README.md`](./supabase/README.md)

### 4. Set up environment variables

Copy the example environment file:

```bash
copy .env.example .env
```

Edit `.env` and add your Supabase credentials:

```env
VITE_SUPABASE_URL="https://your-project.supabase.co"
VITE_SUPABASE_ANON_KEY="your-anon-key-here"
SUPABASE_URL="https://your-project.supabase.co"
SUPABASE_ANON_KEY="your-anon-key-here"
```

## Development

Start the development server:

```bash
npm run dev
```

Visit `http://localhost:3000` in your browser.

## Default Users

After running seed migration (`03_seed.sql`), 8 users are available:

| Email | Password | Role | Commission |
|-------|----------|------|------------|
| owner@zorion.com | 12345 | Owner | - |
| admin@zorion.com | 12345 | Admin | - |
| reception@zorion.com | 12345 | Reception | - |
| priya@zorion.com | 12345 | Employee | 30% |
| raj@zorion.com | 12345 | Employee | 25% |
| neha@zorion.com | 12345 | Employee | 28% |
| vikram@zorion.com | 12345 | Employee | 27% |
| kavita@zorion.com | 12345 | Employee | 26% |

⚠️ **Change these passwords immediately in production!**

## Project Structure

```
zorion-salon-erp/
├── lib/                # Core libraries
│   ├── supabase-config.ts   # Supabase client
│   ├── local-db.ts          # Dexie.js offline DB
│   ├── sync-engine.ts       # Bidirectional sync
│   └── permissions.ts       # Role-based access
├── stores/             # Pinia stores
│   └── auth-store.ts        # Authentication state
├── components/         # Vue components
│   └── SyncStatus.vue       # Offline/sync indicator
├── pages/              # Nuxt pages (routes)
├── middleware/         # Route middleware
│   └── auth.ts             # Auth & role protection
├── supabase/
│   ├── migrations/         # SQL migration files
│   └── README.md           # Supabase setup guide
└── public/            # Static assets
```

## Offline Functionality

### How It Works

1. **Local-First**: All data is stored in IndexedDB (via Dexie.js)
2. **Background Sync**: Changes sync to Supabase when online
3. **Real-Time**: Live updates via Supabase Realtime
4. **Conflict Resolution**: Last-write-wins with timestamps

### Testing Offline Mode

1. Open Chrome DevTools → Network tab
2. Enable "Offline" mode
3. Use the app normally (book appointments, create invoices)
4. Re-enable network
5. Watch automatic sync occur

## API Architecture

All data operations go through service layers that handle:
- ✅ Read from local DB first (instant response)
- ✅ Queue mutations when offline
- ✅ Sync to Supabase when online
- ✅ Receive real-time updates from other users

## Role-Based Access Control

### Owner
- Full system access
- User management (all users)
- Financial reports
- System configuration

### Admin
- Staff management (except Owner)
- Service & pricing
- Inventory management
- Business reports

### Reception
- Appointment booking
- Customer management
- Invoice generation
- View schedules

### Employee
- View own appointments
- Mark appointments complete
- View assigned customers
- Own commission reports

## Tech Stack

- **Frontend**: Nuxt 3, Vue 3, TypeScript
- **Styling**: Tailwind CSS
- **State Management**: Pinia
- **Cloud Database**: Supabase (PostgreSQL)
- **Local Database**: Dexie.js (IndexedDB)
- **Authentication**: Supabase Auth + JWT
- **Validation**: Zod
- **PWA**: @vite-pwa/nuxt
- **Real-time**: Supabase Realtime

## Free Tier Limits

### Supabase Free Tier
- ✅ 500MB database
- ✅ 1GB file storage
- ✅ 50,000 monthly active users
- ✅ Unlimited API requests
- ✅ Real-time subscriptions

Perfect for single salon operations!

## Building for Production

```bash
npm run build
npm run preview
```

## License

MIT

## Support

For support, email support@zorion.com or visit our salon in Ahmedabad.

---

Built with ❤️ for Zorion Salon, Ahmedabad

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
