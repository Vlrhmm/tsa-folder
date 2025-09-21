#!/bin/bash

# Docker Build Script for Tailoring Service App
# This script helps build and test the Docker containers

set -e

echo "🏗️  Building Tailoring Service Docker Containers"
echo "================================================"

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Function to print colored output
print_status() {
    echo -e "${GREEN}[INFO]${NC} $1"
}

print_warning() {
    echo -e "${YELLOW}[WARN]${NC} $1"
}

print_error() {
    echo -e "${RED}[ERROR]${NC} $1"
}

# Check if .env file exists
if [ ! -f ".env" ]; then
    print_warning "No .env file found, copying from .env.docker"
    cp .env.docker .env
fi

# Detect docker compose command
if command -v docker-compose >/dev/null 2>&1; then
    DOCKER_COMPOSE="docker-compose"
elif command -v docker >/dev/null 2>&1 && docker compose version >/dev/null 2>&1; then
    DOCKER_COMPOSE="docker compose"
else
    print_error "Neither docker-compose nor docker compose found!"
    exit 1
fi

print_status "Using Docker Compose: $DOCKER_COMPOSE"

# Build based on argument
MODE=${1:-development}

if [ "$MODE" = "development" ] || [ "$MODE" = "dev" ]; then
    print_status "Building development containers..."
    $DOCKER_COMPOSE build --no-cache
    print_status "Starting development environment..."
    $DOCKER_COMPOSE up -d

elif [ "$MODE" = "production" ] || [ "$MODE" = "prod" ]; then
    print_status "Building production containers..."
    $DOCKER_COMPOSE -f docker-compose.prod.yml build --no-cache
    print_status "Starting production environment..."
    $DOCKER_COMPOSE -f docker-compose.prod.yml up -d

elif [ "$MODE" = "test" ]; then
    print_status "Building and testing containers..."
    $DOCKER_COMPOSE build --no-cache
    print_status "Testing backend container..."
    $DOCKER_COMPOSE run --rm backend php artisan test || print_error "Backend tests failed"

elif [ "$MODE" = "clean" ]; then
    print_warning "Cleaning up Docker environment..."
    $DOCKER_COMPOSE down -v
    $DOCKER_COMPOSE -f docker-compose.prod.yml down -v 2>/dev/null || true
    docker system prune -f
    print_status "Cleanup complete"

else
    echo "Usage: $0 [development|production|test|clean]"
    echo ""
    echo "Commands:"
    echo "  development (default) - Build and start development environment"
    echo "  production           - Build and start production environment"
    echo "  test                - Build and run tests"
    echo "  clean               - Clean up Docker environment"
    exit 1
fi

# Show container status
echo ""
print_status "Container Status:"
docker ps --format "table {{.Names}}\t{{.Status}}\t{{.Ports}}"

# Show logs if containers are running
if [ "$MODE" != "clean" ]; then
    echo ""
    print_status "Recent logs:"
    if [ "$MODE" = "production" ] || [ "$MODE" = "prod" ]; then
        $DOCKER_COMPOSE -f docker-compose.prod.yml logs --tail=10
    else
        $DOCKER_COMPOSE logs --tail=10
    fi

    echo ""
    print_status "Build complete! Check the logs above for any errors."
    print_status "Frontend: http://localhost:3000 (dev) or http://localhost (prod)"
    print_status "Backend: http://localhost:8000 (dev) or http://localhost:8080 (prod)"
    print_status "Health: Add /api/health to the backend URL"
fi