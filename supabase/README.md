# Zorion Salon ERP - Supabase Setup Guide

This directory contains SQL migration scripts for setting up your Supabase database.

## Prerequisites

1. Create a free Supabase account at [supabase.com](https://supabase.com)
2. Create a new project
3. Copy your project URL and anon key

## Setup Steps

### 1. Configure Environment Variables

Update your `.env` file with Supabase credentials:

```env
VITE_SUPABASE_URL="https://your-project.supabase.co"
VITE_SUPABASE_ANON_KEY="your-anon-key-here"
SUPABASE_URL="https://your-project.supabase.co"
SUPABASE_ANON_KEY="your-anon-key-here"
```

### 2. Run Migrations

In your Supabase dashboard, go to **SQL Editor** and run the following scripts in order:

1. **01_schema.sql** - Creates all database tables and indexes
2. **02_rls_policies.sql** - Sets up row-level security for role-based access
3. **03_seed.sql** - Populates initial data (8 users, services, customers, products)

### 3. Enable Realtime (Optional)

For live sync functionality, enable realtime on tables:

1. Go to **Database** > **Replication**
2. Enable replication for these tables:
   - users
   - customers
   - services
   - appointments
   - invoices
   - products

### 4. Test Connection

Run the Nuxt dev server and try logging in with default credentials:

**Owner Account:**
- Email: `owner@zorion.com`
- Password: `12345`

**Admin Account:**
- Email: `admin@zorion.com`
- Password: `12345`

**Reception Account:**
- Email: `reception@zorion.com`
- Password: `12345`

**Employee Accounts:**
- `priya@zorion.com` / `12345` (30% commission)
- `raj@zorion.com` / `12345` (25% commission)
- `neha@zorion.com` / `12345` (28% commission)
- `vikram@zorion.com` / `12345` (27% commission)
- `kavita@zorion.com` / `12345` (26% commission)

## Migration Files

- **01_schema.sql** - Database schema with tables, indexes, triggers
- **02_rls_policies.sql** - Row-level security policies for role-based access control
- **03_seed.sql** - Initial data (users, services, customers, inventory)

## Security Notes

⚠️ **IMPORTANT**: Change all default passwords immediately in production!

The seed data uses bcrypt-hashed password `12345` for demonstration purposes only.

## Supabase Features Used

- **PostgreSQL Database** - Main data store
- **Row Level Security (RLS)** - Role-based access control
- **Realtime** - Live data synchronization
- **Auth** - User authentication
- **Storage** (future) - File uploads for customer photos

## Database Schema

```
users (8 predefined users)
├── Owner (1)
├── Admin (1)
├── Reception (1)
└── Employees (5 stylists with commission rates)

customers
services (haircuts, coloring, treatments, styling, makeup)
appointments
└── appointment_services (junction table)
invoices
products (inventory management)
```

## Troubleshooting

**Connection Failed:**
- Verify Supabase URL and anon key in `.env`
- Check Supabase project is active
- Ensure tables are created (run migrations)

**RLS Blocking Queries:**
- Verify user is authenticated
- Check user role is set correctly
- Review RLS policies in `02_rls_policies.sql`

**Realtime Not Working:**
- Enable replication on required tables
- Check browser console for subscription errors
- Verify Supabase realtime is enabled for your project

## Support

For Supabase-specific issues, visit [Supabase Documentation](https://supabase.com/docs)
