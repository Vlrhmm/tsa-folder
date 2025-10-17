<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class TailorController extends Controller
{
    /**
     * Get list of tailors with filtering, search, and pagination
     *
     * Query Parameters:
     * - search: Search by name or business name
     * - location: Filter by location (partial match)
     * - specialty: Filter by specialty tags (can be multiple)
     * - min_rating: Filter by minimum rating
     * - sort_by: Sort field (rating, review_count, created_at, name)
     * - sort_order: Sort order (asc, desc)
     * - per_page: Items per page (default: 12)
     * - page: Current page number
     */
    public function index(Request $request)
    {
        $validated = $request->validate([
            'search' => 'nullable|string|max:255',
            'location' => 'nullable|string|max:255',
            'specialty' => 'nullable|string|max:100',
            'min_rating' => 'nullable|numeric|min:0|max:5',
            'sort_by' => 'nullable|string|in:rating_desc,rating_asc,reviews_desc,reviews_asc,name_asc,name_desc,newest,oldest',
            'per_page' => 'nullable|integer|min:1|max:50',
            'page' => 'nullable|integer|min:1',
        ]);

        // Start query with only tailors
        $query = User::where('user_type', 'tailor')
            ->with(['portfolioImages' => function ($query) {
                $query->orderBy('order', 'asc');
            }])
            ->withCount(['ordersAsTailor as completed_orders_count' => function ($query) {
                $query->where('status', 'completed');
            }]);

        // Apply search filter (name, business_name, or location)
        if ($request->filled('search')) {
            $search = $validated['search'];
            $query->where(function ($q) use ($search) {
                $q->where('name', 'LIKE', "%{$search}%")
                  ->orWhere('business_name', 'LIKE', "%{$search}%")
                  ->orWhere('location', 'LIKE', "%{$search}%");
            });
        }

        // Apply location filter
        if ($request->filled('location')) {
            $location = $validated['location'];
            $query->where('location', 'LIKE', "%{$location}%");
        }

        // Apply specialty (tags) filter - search for specialty in tags (case-insensitive)
        if ($request->filled('specialty')) {
            $specialty = $validated['specialty'];
            // For SQLite: check if the tags JSON array contains the specialty (case-insensitive)
            $query->whereRaw("LOWER(tags) LIKE ?", ['%' . strtolower($specialty) . '%']);
        }

        // Apply minimum rating filter
        if ($request->filled('min_rating')) {
            $query->where('rating', '>=', $validated['min_rating']);
        }

        // Parse combined sort_by parameter
        $sortBy = $validated['sort_by'] ?? 'rating_desc';

        // Map frontend sort values to database columns
        $sortMapping = [
            'rating_desc' => ['column' => 'rating', 'direction' => 'desc'],
            'rating_asc' => ['column' => 'rating', 'direction' => 'asc'],
            'reviews_desc' => ['column' => 'review_count', 'direction' => 'desc'],
            'reviews_asc' => ['column' => 'review_count', 'direction' => 'asc'],
            'name_asc' => ['column' => 'name', 'direction' => 'asc'],
            'name_desc' => ['column' => 'name', 'direction' => 'desc'],
            'newest' => ['column' => 'created_at', 'direction' => 'desc'],
            'oldest' => ['column' => 'created_at', 'direction' => 'asc'],
        ];

        $sortConfig = $sortMapping[$sortBy] ?? ['column' => 'rating', 'direction' => 'desc'];
        $sortColumn = $sortConfig['column'];
        $sortDirection = $sortConfig['direction'];

        // Handle null ratings - put them at the end when sorting by rating
        if ($sortColumn === 'rating') {
            $query->orderByRaw('CASE WHEN rating IS NULL THEN 1 ELSE 0 END')
                  ->orderBy('rating', $sortDirection);
        } else {
            $query->orderBy($sortColumn, $sortDirection);
        }

        // Add secondary sort by name for consistency (except when already sorting by name)
        if ($sortColumn !== 'name') {
            $query->orderBy('name', 'asc');
        }

        // Paginate results
        $perPage = $validated['per_page'] ?? 12;
        $tailors = $query->paginate($perPage);

        // Format response for frontend compatibility
        $formattedTailors = $tailors->map(function ($tailor) {
            return [
                'id' => $tailor->id,
                'name' => $tailor->name,
                'business_name' => $tailor->business_name,
                'bio' => $tailor->bio,
                'location' => $tailor->location,
                'address' => $tailor->address,
                'contact_phone' => $tailor->contact_phone,
                'years_of_experience' => $tailor->years_of_experience,
                'tags' => $tailor->tags ?? [],
                'specialties' => $tailor->tags ?? [], // Alias for compatibility
                'rating' => $tailor->rating ? round((float)$tailor->rating, 1) : null,
                'review_count' => $tailor->review_count ?? 0,
                'profile_image_url' => $tailor->profile_image_url,
                'portfolio_images' => $tailor->portfolioImages->map(function ($image) {
                    return [
                        'id' => $image->id,
                        'image_url' => $image->image_url,
                        'title' => $image->title,
                        'order' => $image->order,
                    ];
                }),
                'completed_orders_count' => $tailor->completed_orders_count ?? 0,
                'member_since' => $tailor->created_at->format('Y-m-d'),
                'business_hours' => $tailor->business_hours,
            ];
        });

        // Return in format expected by frontend
        return response()->json([
            'data' => $formattedTailors,
            'current_page' => $tailors->currentPage(),
            'last_page' => $tailors->lastPage(),
            'per_page' => $tailors->perPage(),
            'total' => $tailors->total(),
            'from' => $tailors->firstItem(),
            'to' => $tailors->lastItem(),
        ]);
    }

    /**
     * Get single tailor details with full information
     *
     * @param int $id Tailor user ID
     * @return \Illuminate\Http\JsonResponse
     */
    public function show($id)
    {
        $tailor = User::where('user_type', 'tailor')
            ->where('id', $id)
            ->with(['portfolioImages' => function ($query) {
                $query->orderBy('order', 'asc');
            }])
            ->withCount(['ordersAsTailor as completed_orders_count' => function ($query) {
                $query->where('status', 'completed');
            }])
            ->first();

        if (!$tailor) {
            return response()->json([
                'message' => 'Tailor not found'
            ], 404);
        }

        return response()->json([
            'tailor' => [
                'id' => $tailor->id,
                'name' => $tailor->name,
                'business_name' => $tailor->business_name,
                'bio' => $tailor->bio,
                'location' => $tailor->location,
                'address' => $tailor->address,
                'contact_phone' => $tailor->contact_phone,
                'years_of_experience' => $tailor->years_of_experience,
                'tags' => $tailor->tags ?? [],
                'specialties' => $tailor->tags ?? [], // Alias for compatibility
                'rating' => $tailor->rating ? number_format((float)$tailor->rating, 2) : null,
                'review_count' => $tailor->review_count ?? 0,
                'profile_image_url' => $tailor->profile_image_url,
                'portfolio_images' => $tailor->portfolioImages->map(function ($image) {
                    return [
                        'id' => $image->id,
                        'image_url' => $image->image_url,
                        'title' => $image->title,
                        'order' => $image->order,
                    ];
                }),
                'completed_orders_count' => $tailor->completed_orders_count ?? 0,
                'member_since' => $tailor->created_at->format('Y-m-d'),
                'business_hours' => $tailor->business_hours,
            ]
        ]);
    }
}
