# Zorion Salon ERP - Ahmedabad

**Modern Enterprise Resource Planning System for Zorion Salon**

Built with Laravel 11 + FilamentPHP 4, tailored specifically for salon operations in Ahmedabad with **NO GST** compliance.

---

## 🎯 Salon-Specific Features

### Core Modules
- **✂️ Service Management**: 17 pre-loaded services (haircuts, coloring, treatments, styling, makeup, nails)
- **📅 Appointment Booking**: Complete booking system with stylist assignment
- **👤 Customer Management**: Track visits, loyalty points, and spending history  
- **💇 Stylist Management**: Commission tracking, specializations, ratings
- **💰 Billing System**: Invoice generation WITHOUT GST (prices in ₹ INR)

### Business Features
- **Customer Loyalty**: Automatic points (₹100 = 1 point)
- **VIP Detection**: Auto-tag customers with 10+ visits or ₹10,000+ spent
- **Stylist Commission**: Configurable commission percentages
- **Appointment Status**: Pending → Confirmed → In Progress → Completed
- **Payment Methods**: Cash, Card, UPI

---

## 🏗️ Architecture Improvements

### Enterprise Patterns
✅ **Repository Pattern**: Clean data access layer with caching  
✅ **Service Layer**: Business logic separation with transactions  
✅ **DTOs**: Type-safe data transfer with readonly properties  
✅ **Action Classes**: Single-purpose operations  

### Code Quality
✅ **PHPStan Level 8**: Maximum static analysis  
✅ **Pest Testing**: Modern testing framework (13 tests)  
✅ **Laravel Pint**: Consistent code formatting  
✅ **Strict Types**: PHP 8.2+ features throughout  

### Security
✅ **Rate Limiting**: Per-user and per-IP protection  
✅ **Security Headers**: XSS, clickjacking prevention  
✅ **Input Sanitization**: Automatic SQL injection protection  

### Performance
✅ **Database Indexes**: Optimized queries on all tables  
✅ **Repository Caching**: Configurable TTL per repository  
✅ **Eager Loading**: N+1 query prevention  

---

## 📦 Installation

### 1. Install Dependencies
```bash
composer install
npm install
```

### 2. Environment Configuration
```bash
cp .env.example .env
php artisan key:generate
```

Configure your database in `.env`:
```env
DB_CONNECTION=mysql
DB_HOST=127.0.0.1
DB_PORT=3306
DB_DATABASE=zorion_salon
DB_USERNAME=root
DB_PASSWORD=
```

### 3. Database Setup
```bash
php artisan migrate
php artisan db:seed --class=ZorionSalonSeeder
```

This seeds:
- ✅ 17 salon services (with Ahmedabad pricing in ₹)
- ✅ 3 stylists (Priya, Rajesh, Neha)

### 4. Create Admin Account
```bash
php artisan erp:install
```

### 5. Start Development
```bash
composer dev
# This runs: server, queue, logs, and vite concurrently
```

---

## 💼 Salon Pricing Examples (NO GST)

| Service | Duration | Price (₹) |
|---------|----------|-----------|
| Men's Haircut | 30 min | 300 |
| Women's Haircut | 45 min | 500 |
| Full Hair Coloring | 120 min | 2,500 |
| Keratin Treatment | 180 min | 4,000 |
| Bridal Makeup | 120 min | 5,000 |
| Hair Spa | 60 min | 800 |
| Pedicure | 45 min | 600 |

**All prices are final - NO GST ADDED**

---

## 🗂️ Database Schema

### Salon Tables
- `salon_services` - Services offered
- `stylists` - Salon staff with commission %
- `salon_customers` - Customer records with loyalty points
- `appointments` - Booking system with status tracking
- `salon_invoices` - Billing WITHOUT GST

---

## 🧪 Testing

### Run Tests
```bash
composer test          # Run Pest tests
composer analyze       # PHPStan analysis
composer insights      # Code quality insights
composer format        # Format code with Pint
```

### Test Coverage
- ✅ UserRepository (7 tests)
- ✅ UserService (6 tests)
- More tests pending for salon features

---

## 📊 Code Statistics

- **Lines of Code**: ~3,500+
- **New Files**: 35+
- **Models**: 9 (5 salon-specific)
- **Repositories**: 2
- **Services**: 2
- **Middleware**: 3
- **Tests**: 13
- **Service Providers**: 3

---

## 🚀 Next Steps

1. **Run migrations** to create salon tables
2. **Seed data** for services and stylists
3. **Install dependencies** (Pest, PHPStan, PHPInsights)
4. **Test appointment booking** workflow
5. **Customize services** for your specific offerings

---

## 📝 License

MIT License - Free and Open Source

---

## 🆘 Support

For technical support or customizations, contact the development team.

**Make Zorion Salon shine! ✨**
