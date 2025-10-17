<?php

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use Illuminate\Support\Facades\Storage;
use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\CustomizationController;
use App\Http\Controllers\Api\CustomFabricController;
use App\Http\Controllers\Api\CustomerController;
use App\Http\Controllers\Api\FabricController;
use App\Http\Controllers\Api\LogController;
use App\Http\Controllers\Api\OrderController;
use App\Http\Controllers\Api\ProfileController;
use App\Http\Controllers\Api\ReviewController;
use App\Http\Controllers\Api\SupplierController;
use App\Http\Controllers\Api\TailorController;

/*
|--------------------------------------------------------------------------
| API Routes
|--------------------------------------------------------------------------
|
| Here is where you can register API routes for your application. These
| routes are loaded by the RouteServiceProvider and all of them will
| be assigned to the "api" middleware group. Make something great!
|
*/

// Health check route
Route::get('/health', function () {
    return response()->json([
        'status' => 'OK',
        'timestamp' => now()->toISOString(),
        'version' => '1.0.0'
    ]);
});

// Diagnostic endpoint for troubleshooting server issues
Route::get('/diagnostics', function () {
    try {
        $diagnostics = [
            'php_version' => phpversion(),
            'laravel_version' => app()->version(),
            'app_env' => config('app.env'),
            'app_debug' => config('app.debug'),
            'database_connection' => config('database.default'),
            'jwt_secret_set' => !empty(config('jwt.secret')),
            'jwt_algo' => config('jwt.algo'),
            'extensions' => [
                'pdo' => extension_loaded('pdo'),
                'pdo_sqlite' => extension_loaded('pdo_sqlite'),
                'openssl' => extension_loaded('openssl'),
                'mbstring' => extension_loaded('mbstring'),
                'tokenizer' => extension_loaded('tokenizer'),
                'json' => extension_loaded('json'),
            ],
            'storage_writable' => is_writable(storage_path()),
            'database_accessible' => false,
            'users_count' => 0
        ];

        // Test database connection
        try {
            $diagnostics['users_count'] = \App\Models\User::count();
            $diagnostics['database_accessible'] = true;
        } catch (\Exception $e) {
            $diagnostics['database_error'] = $e->getMessage();
        }

        return response()->json($diagnostics);
    } catch (\Exception $e) {
        return response()->json([
            'error' => 'Diagnostic failed',
            'message' => $e->getMessage()
        ], 500);
    }
});

// Development-only log viewer routes
Route::group(['prefix' => 'logs'], function () {
    Route::get('/', [LogController::class, 'index'])->name('logs.index');
    Route::get('/stats', [LogController::class, 'stats'])->name('logs.stats');
    Route::get('/{requestId}', [LogController::class, 'show'])->name('logs.show');
});

// Authentication routes
Route::group([
    'prefix' => 'auth'
], function () {
    Route::post('login', [AuthController::class, 'login']);
    Route::post('register', [AuthController::class, 'register']);
    
    Route::middleware('auth:api')->group(function () {
        Route::post('logout', [AuthController::class, 'logout']);
        Route::post('refresh', [AuthController::class, 'refresh']);
        Route::get('me', [AuthController::class, 'me']);
    });
});

// Public routes
Route::get('fabrics', [FabricController::class, 'index']);
Route::get('fabrics/{fabric}', [FabricController::class, 'show']);

// Public tailor listings
Route::get('tailors', [TailorController::class, 'index']);
Route::get('tailors/{tailor}', [TailorController::class, 'show']); // Get single tailor details
Route::get('tailors/{tailor}/reviews', [ReviewController::class, 'indexForTailor']); // Get reviews for tailor
Route::get('tailors/{tailor}/rating', [ReviewController::class, 'getTailorRating']); // Get tailor rating

// Protected routes
Route::middleware('auth:api')->group(function () {
    // Customizations
    Route::apiResource('customizations', CustomizationController::class);
    Route::post('customizations/{customization}/images', [CustomizationController::class, 'uploadImages']);
    Route::delete('customizations/{customization}/images/{image}', [CustomizationController::class, 'deleteImage']);

    // Custom fabrics
    Route::get('custom-fabrics', [CustomFabricController::class, 'index']);
    Route::post('custom-fabrics/upload', [CustomFabricController::class, 'upload']);
    Route::delete('custom-fabrics/{customFabricImage}', [CustomFabricController::class, 'destroy']);

    // Orders
    Route::apiResource('orders', OrderController::class);
    Route::post('orders/{order}/accept', [OrderController::class, 'accept']);
    Route::post('orders/{order}/reject', [OrderController::class, 'reject']);
    Route::post('orders/{order}/approve-price', [OrderController::class, 'approvePrice']);

    // Reviews
    Route::get('reviews', [ReviewController::class, 'index']); // Get user's reviews (given/received)
    Route::post('orders/{order}/reviews', [ReviewController::class, 'storeForOrder']); // Create review for order
    Route::get('reviews/{review}', [ReviewController::class, 'show']); // Get single review
    Route::put('reviews/{review}', [ReviewController::class, 'update']); // Update review
    Route::delete('reviews/{review}', [ReviewController::class, 'destroy']); // Delete review

    // Customer Management (for Tailors)
    Route::prefix('customers')->group(function () {
        Route::get('/', [CustomerController::class, 'index']);
        Route::get('/{customer}', [CustomerController::class, 'show']);
        Route::get('/{customer}/orders', [CustomerController::class, 'orders']);
        Route::get('/{customer}/notes', [CustomerController::class, 'getNotes']);
        Route::put('/{customer}/notes', [CustomerController::class, 'updateNotes']);
    });

    // Supplier Management (for Tailors)
    Route::apiResource('suppliers', SupplierController::class);

    // Profile Management
    Route::prefix('profile')->group(function () {
        Route::get('/', [ProfileController::class, 'show']);
        Route::put('/', [ProfileController::class, 'update']);
        Route::post('/profile-image', [ProfileController::class, 'uploadProfileImage']);
        Route::post('/portfolio', [ProfileController::class, 'uploadPortfolioImage']);
        Route::delete('/portfolio/{portfolioImage}', [ProfileController::class, 'deletePortfolioImage']);
        Route::put('/portfolio/reorder', [ProfileController::class, 'reorderPortfolioImages']);
        Route::put('/portfolio/{portfolioImage}/title', [ProfileController::class, 'updatePortfolioImageTitle']);
    });
});

// Public image serving route (for authenticated users to access their images)
Route::get('images/{userId}/{customizationId}/{filename}', function ($userId, $customizationId, $filename) {
    $path = "customizations/{$userId}/{$customizationId}/{$filename}";

    if (!Storage::disk('public')->exists($path)) {
        abort(404);
    }

    return Storage::disk('public')->response($path);
})->where(['filename' => '.*'])->name('customization.image');

// Serve storage files - needed for php artisan serve which doesn't handle symlinks properly
Route::get('storage/{path}', function ($path) {
    $path = urldecode($path);

    if (!Storage::disk('public')->exists($path)) {
        abort(404);
    }

    return Storage::disk('public')->response($path);
})->where('path', '.*')->name('storage.serve');