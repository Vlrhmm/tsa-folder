<?php

return [

    /*
    |--------------------------------------------------------------------------
    | Cross-Origin Resource Sharing (CORS) Configuration
    |--------------------------------------------------------------------------
    |
    | Here you may configure your settings for cross-origin resource sharing
    | or "CORS". This determines what cross-origin operations may execute
    | in web browsers. You are free to adjust these settings as needed.
    |
    | To learn more: https://developer.mozilla.org/en-US/docs/Web/HTTP/CORS
    |
    */

    'paths' => ['api/*', 'sanctum/csrf-cookie'],

    'allowed_methods' => ['*'],

    'allowed_origins' => [
        'http://localhost:5173', // Vite dev server default
        'http://localhost:5174', // Vite dev server alternate
        'http://127.0.0.1:5173', // Alternative localhost
        'http://127.0.0.1:5174', // Alternative localhost alternate
        'http://localhost:3000',  // Alternative React dev server
        'https://tsa.fuadmuhammed.com', // Production domain
        'http://tsa.fuadmuhammed.com',  // Production domain (HTTP fallback)
    ],

    'allowed_origins_patterns' => [],

    'allowed_headers' => ['*'],

    'exposed_headers' => [],

    'max_age' => 0,

    'supports_credentials' => false,

];