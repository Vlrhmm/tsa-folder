# Database & Authentication Setup

## Overview
The tailoring service application now uses a full-stack architecture with:
- **Frontend**: React + Vite (port 5174)
- **Backend**: Laravel 11 + PHP (port 8000) 
- **Database**: SQLite with JWT authentication
- **API**: RESTful endpoints with CORS configured

## Quick Start

### 1. Start Both Servers
```bash
# Start both frontend and backend concurrently
npm run dev:full

# Or start them separately:
npm run dev:api      # Laravel backend (port 8000)
npm run dev:frontend # React frontend (port 5174)
```

### 2. Test Users (Pre-seeded)
The database is pre-populated with test users:

| Name | Email | Password | Type |
|------|-------|----------|------|
| John Taylor | john@tailor.com | password123 | tailor |
| Alice Customer | alice@customer.com | password123 | customer |
| Bob Smith | bob@example.com | password123 | customer |

## API Endpoints

### Authentication Routes
- `POST /api/auth/login` - User login
- `POST /api/auth/register` - User registration  
- `POST /api/auth/logout` - User logout
- `GET /api/auth/me` - Get current user profile
- `POST /api/auth/refresh` - Refresh JWT token

### Health Check
- `GET /api/health` - API health status

## Database Schema

### Users Table
```sql
CREATE TABLE users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    email TEXT UNIQUE NOT NULL,
    password TEXT NOT NULL,
    user_type ENUM('customer', 'tailor') DEFAULT 'customer',
    email_verified_at TIMESTAMP NULL,
    remember_token TEXT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

## Authentication Flow

1. **Login**: User submits credentials → Laravel validates → JWT token returned
2. **Token Storage**: Frontend stores JWT in localStorage
3. **API Requests**: All requests include `Authorization: Bearer <token>` header
4. **Token Refresh**: Automatic token refresh on expiration
5. **Logout**: Token removed from storage + API logout call

## Key Files

### Backend (Laravel)
- `api-backend/app/Models/User.php` - User model with JWT implementation
- `api-backend/app/Http/Controllers/Api/AuthController.php` - Authentication logic
- `api-backend/routes/api.php` - API route definitions
- `api-backend/database/database.sqlite` - SQLite database file
- `api-backend/config/cors.php` - CORS configuration

### Frontend (React)
- `src/services/api.js` - API client and authentication service
- `src/context/AuthContext.jsx` - Authentication context provider
- `src/data/mockAuth.js` - ⚠️ **DEPRECATED** (replaced by real API)

## Development Commands

```bash
# Backend commands (from api-backend directory)
php artisan serve --port=8000  # Start Laravel server
php artisan migrate             # Run database migrations
php artisan db:seed            # Seed test data
php artisan jwt:secret         # Generate JWT secret

# Frontend commands (from root directory)
npm run dev                    # Start React dev server
npm run build                  # Build for production
npm run lint                   # Run ESLint

# Full stack commands (from root directory)
npm run dev:full              # Start both servers
```

## Security Features

- ✅ **Password hashing** with bcrypt
- ✅ **JWT tokens** for stateless authentication  
- ✅ **Token expiration** (1 hour default)
- ✅ **CORS protection** configured for frontend domain
- ✅ **Input validation** on all API endpoints
- ✅ **SQL injection protection** via Eloquent ORM

## Troubleshooting

### CORS Issues
If you see CORS errors, ensure:
1. Laravel server is running on port 8000
2. React server port is listed in `api-backend/config/cors.php`

### Database Issues  
```bash
# Reset database
cd api-backend
php artisan migrate:fresh --seed
```

### JWT Token Issues
```bash
# Regenerate JWT secret
cd api-backend
php artisan jwt:secret --force
```