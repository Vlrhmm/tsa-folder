# Docker Setup Guide

This document provides instructions for running the Tailoring Service App using Docker.

## Prerequisites

- Docker Engine 20.10+
- Docker Compose 2.0+

## Environment Configuration

Copy the Docker environment template:
```bash
cp .env.docker .env
```

Customize the `.env` file with your own secrets and configuration:
- Generate new `APP_KEY`: `php artisan key:generate --show`
- Generate new `JWT_SECRET`: Random 64-character string
- Update URLs for your domain in production

## Development Mode

Start the full development stack:
```bash
docker-compose up
```

Start individual services:
```bash
# Frontend only
docker-compose up frontend

# Backend only
docker-compose up backend
```

### Development URLs
- Frontend: http://localhost:3000
- Backend API: http://localhost:8000
- Health Check: http://localhost:8000/api/health

## Production Mode

Build and start production containers:
```bash
docker-compose -f docker-compose.prod.yml up -d
```

### Production URLs
- Frontend: http://localhost:80
- Backend API: http://localhost:8080
- Health Check: http://localhost:8080/api/health

## Container Features

### Health Checks
- Backend: `/api/health` endpoint with 30s intervals
- Frontend: Root path availability check
- Startup dependencies enforced via health conditions

### Volume Persistence
- Backend database: `backend-database` volume
- Backend storage: `backend-storage` volume
- Automatic database migration and seeding on startup

### Auto-restart
- All containers restart automatically unless manually stopped
- Handles temporary failures and system reboots

## Commands

### Development
```bash
# View logs
docker-compose logs -f

# Rebuild containers
docker-compose build

# Stop all services
docker-compose down

# Clean up volumes (⚠️ destroys data)
docker-compose down -v
```

### Production
```bash
# View logs
docker-compose -f docker-compose.prod.yml logs -f

# Update containers
docker-compose -f docker-compose.prod.yml up -d --build

# Stop production services
docker-compose -f docker-compose.prod.yml down
```

## Troubleshooting

### Container won't start
1. Check logs: `docker-compose logs [service-name]`
2. Verify port availability: `netstat -tulpn | grep :[port]`
3. Ensure `.env` file exists and contains required variables

### Database issues
1. Remove database volume: `docker-compose down -v`
2. Restart with fresh database: `docker-compose up`

### Network connectivity
- Frontend-backend communication uses Docker internal networking
- CORS is configured for container-to-container communication
- External access via mapped ports only

## Security Notes

- Never commit real secrets to version control
- Use strong, unique secrets in production
- Keep Docker images updated for security patches
- Consider using Docker secrets in production environments