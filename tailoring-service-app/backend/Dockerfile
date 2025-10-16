# Backend Dockerfile for Laravel application
FROM php:8.2-fpm AS base

# Install system dependencies and essential PHP extensions only
RUN apt-get update && apt-get install -y \
    git \
    curl \
    libpng-dev \
    libonig-dev \
    libzip-dev \
    zip \
    unzip \
    sqlite3 \
    libsqlite3-dev \
    && docker-php-ext-install \
    pdo_sqlite \
    mbstring \
    zip \
    && apt-get clean \
    && rm -rf /var/lib/apt/lists/*

# Install Composer
COPY --from=composer:latest /usr/bin/composer /usr/bin/composer

# Configure composer to avoid running scripts during install
ENV COMPOSER_ALLOW_SUPERUSER=1
ENV COMPOSER_NO_INTERACTION=1

# Development stage
FROM base AS development
WORKDIR /var/www/html

# Copy composer files first
COPY composer.json composer.lock ./

# Install PHP dependencies with dev packages for development
RUN composer install --optimize-autoloader --no-scripts --no-interaction

# Copy environment file and create basic Laravel structure
COPY .env.docker .env
COPY artisan ./
COPY bootstrap/ ./bootstrap/
COPY config/ ./config/
COPY database/ ./database/
COPY routes/ ./routes/
COPY app/ ./app/
COPY resources/ ./resources/
COPY public/ ./public/
COPY storage/ ./storage/

# Set proper permissions first
RUN chown -R www-data:www-data /var/www/html \
    && chmod -R 755 /var/www/html \
    && chmod -R 775 /var/www/html/storage \
    && chmod -R 775 /var/www/html/bootstrap/cache

# Create database directory and file
RUN mkdir -p /var/www/html/database \
    && touch /var/www/html/database/database.sqlite \
    && chown www-data:www-data /var/www/html/database/database.sqlite

# Run composer scripts after full application is available
RUN composer run-script post-autoload-dump --no-interaction || true

# Generate application key
RUN php artisan key:generate --no-interaction --force

EXPOSE 8000

# Start Laravel's built-in server
CMD ["sh", "-c", "php artisan storage:link --force && php artisan migrate --force && php artisan db:seed --force && php artisan serve --host=0.0.0.0 --port=8000"]

# Production stage
FROM base AS production
WORKDIR /var/www/html

# Copy composer files first
COPY composer.json composer.lock ./

# Install production dependencies only, without scripts initially
RUN composer install --no-dev --optimize-autoloader --no-scripts --no-interaction

# Copy environment file and application structure
COPY .env.docker .env
COPY artisan ./
COPY bootstrap/ ./bootstrap/
COPY config/ ./config/
COPY database/ ./database/
COPY routes/ ./routes/
COPY app/ ./app/
COPY resources/ ./resources/
COPY public/ ./public/
COPY storage/ ./storage/

# Set proper permissions
RUN chown -R www-data:www-data /var/www/html \
    && chmod -R 755 /var/www/html \
    && chmod -R 775 /var/www/html/storage \
    && chmod -R 775 /var/www/html/bootstrap/cache

# Create database directory and file
RUN mkdir -p /var/www/html/database \
    && touch /var/www/html/database/database.sqlite \
    && chown www-data:www-data /var/www/html/database/database.sqlite

# Run composer scripts after full application is available
RUN composer run-script post-autoload-dump --no-interaction || true

# Generate application key
RUN php artisan key:generate --no-interaction --force

# Cache configuration for production performance
RUN php artisan config:cache \
    && php artisan route:cache \
    && php artisan view:cache

EXPOSE 8000

# Start with database setup then serve
CMD ["sh", "-c", "php artisan migrate --force && php artisan db:seed --force && php artisan serve --host=0.0.0.0 --port=8000"]