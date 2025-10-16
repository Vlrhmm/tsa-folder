# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Structure

The project is now organized into separate frontend and backend directories:

```
tailoring-service-app/
├── frontend/           # React application
│   ├── src/           # React source code
│   ├── public/        # Static assets
│   ├── package.json   # Frontend dependencies
│   └── ...            # Frontend config files
├── backend/           # Laravel API
│   ├── app/           # Laravel application
│   ├── database/      # Migrations, seeders
│   ├── routes/        # API routes
│   ├── composer.json  # Backend dependencies
│   └── ...            # Laravel files
└── package.json       # Root package.json for orchestration
```

## Quick Commands

### Root Level Commands (Recommended)
- `npm run dev` - Start both frontend and backend concurrently
- `npm run dev:frontend` - Start only React development server
- `npm run dev:backend` - Start only Laravel API server
- `npm run build` - Build production frontend bundle
- `npm run lint` - Run ESLint for code quality
- `npm run install:all` - Install all dependencies (root, frontend, backend)
- `npm run test` - Run backend tests
- `npm run migrate` - Run database migrations

### Frontend Development (from root or cd frontend/)
- `npm run dev` - Start Vite development server with hot reload
- `npm run build` - Build production bundle
- `npm run lint` - Run ESLint
- `npm run preview` - Preview production build

### Backend Development (from root or cd backend/)
- `php artisan serve --port=8000` - Start Laravel development server
- `php artisan migrate` - Run database migrations
- `php artisan test` - Run PHPUnit tests
- `composer install` - Install PHP dependencies

## Architecture Overview

This is a **full-stack tailoring service platform** with a clear separation between frontend and backend:

### Frontend (React SPA)
- **Framework**: React 19 + Vite, Tailwind CSS v4
- **Architecture**: Pages & Partials pattern for component organization
- **Authentication**: Context-based auth with role-based routing (tailor vs customer)
- **Routing**: React Router DOM v7 with protected routes

#### Directory Structure
```
src/
├── pages/           # Route destinations (LoginPage, DashboardPage, etc.)
├── partials/        # Reusable UI components
│   ├── ui/         # Basic building blocks (Button, Input, etc.)
│   ├── cards/      # Display components (TailorCard, CustomizationCard)
│   ├── layout/     # Layout components (Header, Sidebar, Layout)
├── components/      # Legacy components and utilities
├── context/         # React Context providers (AuthContext)
├── data/           # Mock data and services
```

### Backend (Laravel API)
- **Framework**: Laravel 12 with PHP 8.2+
- **Authentication**: JWT-based API authentication (tymon/jwt-auth)
- **Database**: SQLite (database.sqlite)
- **Location**: All backend code is in `backend/` directory

## Development Workflow

### Starting Development
1. **Full-stack development**: `npm run dev` (starts both frontend and backend)
2. **Frontend only**: `npm run dev:frontend`
3. **Backend only**: `npm run dev:backend`

### User Roles & Test Accounts
The app supports two user types with different interfaces:

**Tailor Account**: `john@tailor.com` / `password123`
- Business dashboard with revenue tracking
- Customer and order management
- Design viewer (read-only)

**Customer Account**: `alice@customer.com` / `password123`
- Browse tailors with ratings and search
- Custom design tool with fabric selection
- Order tracking and management

### Architecture Patterns

#### Pages & Partials Pattern
- **Pages**: Handle routing, data fetching, and page-level state
- **Partials**: Focused, reusable components with single responsibilities
- **UI Components**: Generic, configurable building blocks

#### Component Organization
- Always prefer editing existing components over creating new ones
- Follow the established Pages & Partials pattern
- UI components should be generic and reusable
- Layout components handle navigation and structure

### Key Features
- **Custom Design System**: Outfit creation with fabric selection, measurements, colors
- **Role-based Interface**: Different experiences for tailors vs customers
- **Responsive Design**: Works on desktop, tablet, and mobile
- **Mock Authentication**: Full auth system without backend dependency (frontend)
- **JWT Authentication**: Secure API authentication (backend)

## Database & Migrations

The Laravel backend uses SQLite with these key tables:
- Users with user_type field (tailor/customer)
- Standard Laravel auth tables (cache, jobs)

To add new migrations: `cd backend && php artisan make:migration create_table_name`

## Important Notes

### Frontend Context
- The app currently uses mock authentication with localStorage for frontend auth
- Both user types share the same `DashboardLayout` component with conditional rendering
- Customization data is managed locally in component state

### API Integration Points
- JWT authentication setup is ready for frontend integration
- User seeding available for test accounts
- API routes configured in `backend/routes/api.php`

### Development Considerations
- Frontend runs on Vite dev server (default port 5173)
- Backend API runs on port 8000
- Use `concurrently` for running both simultaneously
- ESLint configuration enforces code quality standards

## Docker Development

The project includes Docker containerization for both development and production environments.

### Docker Commands

#### Development (with hot reload)
- `docker-compose up` - Start both frontend and backend in development mode
- `docker-compose up frontend` - Start only frontend container
- `docker-compose up backend` - Start only backend container
- `docker-compose down` - Stop all containers
- `docker-compose build` - Rebuild containers after changes

#### Production
- `docker-compose -f docker-compose.prod.yml up` - Start production containers
- `docker-compose -f docker-compose.prod.yml up -d` - Start in detached mode

### Container Architecture

#### Frontend Container
- **Development**: Vite dev server with hot reload on port 3000 (mapped from 5173)
- **Production**: Nginx serving static build on port 80
- **API Proxy**: Configured to proxy `/api` requests to backend container

#### Backend Container
- **Development**: Laravel Artisan server on port 8000 with volume mounts
- **Production**: Optimized Laravel server with cached routes/config
- **Database**: SQLite with persistent volumes
- **Environment**: Docker-specific `.env.docker` configuration

### Docker Environment Files
- `backend/.env.docker` - Backend environment variables for containers
- `frontend/.env.docker` - Frontend environment variables for containers
- Both configured for container-to-container communication

### Port Mappings
- **Development**:
  - Frontend: `localhost:3000` → container port 5173
  - Backend API: `localhost:8000` → container port 8000
- **Production**:
  - Frontend: `localhost:80` → container port 80
  - Backend API: `localhost:8080` → container port 8000

### Volumes & Persistence
- Backend database and storage are persisted with Docker volumes
- Development containers mount source code for hot reload
- Production containers copy optimized builds

### Docker Notes
- All containers use multi-stage builds for optimization
- CORS configured for container-to-container communication
- `.dockerignore` files exclude unnecessary files from build context
- Network isolation with dedicated `tailoring-network`
- assume both frontend and backend servers are always on
- both frontend and backend servers are running in docker containers