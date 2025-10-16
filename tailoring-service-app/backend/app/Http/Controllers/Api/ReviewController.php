<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Order;
use App\Models\Review;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Validation\ValidationException;

class ReviewController extends Controller
{
    /**
     * Display reviews for a specific tailor.
     */
    public function indexForTailor(int $tailorId): JsonResponse
    {
        $reviews = Review::where('tailor_id', $tailorId)
            ->with(['user:id,name', 'order:id'])
            ->orderBy('created_at', 'desc')
            ->paginate(10);

        return response()->json($reviews);
    }

    /**
     * Get aggregated rating data for a tailor.
     */
    public function getTailorRating(int $tailorId): JsonResponse
    {
        $tailor = User::findOrFail($tailorId);

        return response()->json([
            'average_rating' => $tailor->averageRating(),
            'total_reviews' => $tailor->totalReviews(),
        ]);
    }

    /**
     * Display reviews for the authenticated user (given or received).
     */
    public function index(Request $request): JsonResponse
    {
        $user = Auth::user();
        $type = $request->query('type', 'given'); // 'given' or 'received'

        if ($type === 'received') {
            $reviews = Review::where('tailor_id', $user->id)
                ->with(['user:id,name', 'order:id'])
                ->orderBy('created_at', 'desc')
                ->paginate(10);
        } else {
            $reviews = Review::where('user_id', $user->id)
                ->with(['tailor:id,name', 'order:id'])
                ->orderBy('created_at', 'desc')
                ->paginate(10);
        }

        return response()->json($reviews);
    }

    /**
     * Store a newly created review for an order.
     */
    public function storeForOrder(Request $request, int $orderId): JsonResponse
    {
        $user = Auth::user();

        // Validate input
        $validated = $request->validate([
            'rating' => 'required|integer|min:1|max:5',
            'review_text' => 'nullable|string|max:1000',
        ]);

        // Find the order
        $order = Order::findOrFail($orderId);

        // Authorization: Only the customer who placed the order can review
        if ($order->customer_id !== $user->id) {
            return response()->json([
                'message' => 'You can only review your own orders.'
            ], 403);
        }

        // Check if order is completed
        if ($order->status !== 'completed') {
            return response()->json([
                'message' => 'You can only review completed orders.'
            ], 422);
        }

        // Check if review already exists for this order
        if (Review::where('order_id', $orderId)->exists()) {
            return response()->json([
                'message' => 'This order has already been reviewed.'
            ], 422);
        }

        // Create the review
        $review = Review::create([
            'order_id' => $order->id,
            'user_id' => $user->id,
            'tailor_id' => $order->tailor_id,
            'rating' => $validated['rating'],
            'review_text' => $validated['review_text'] ?? null,
        ]);

        return response()->json([
            'message' => 'Review created successfully.',
            'review' => $review->load(['user:id,name', 'tailor:id,name']),
        ], 201);
    }

    /**
     * Display the specified review.
     */
    public function show(int $id): JsonResponse
    {
        $review = Review::with(['user:id,name', 'tailor:id,name', 'order:id'])
            ->findOrFail($id);

        return response()->json($review);
    }

    /**
     * Update the specified review.
     */
    public function update(Request $request, int $id): JsonResponse
    {
        $user = Auth::user();
        $review = Review::findOrFail($id);

        // Authorization: Only the review owner can update
        if ($review->user_id !== $user->id) {
            return response()->json([
                'message' => 'You can only update your own reviews.'
            ], 403);
        }

        // Validate input
        $validated = $request->validate([
            'rating' => 'sometimes|integer|min:1|max:5',
            'review_text' => 'nullable|string|max:1000',
        ]);

        $review->update($validated);

        return response()->json([
            'message' => 'Review updated successfully.',
            'review' => $review->fresh(['user:id,name', 'tailor:id,name']),
        ]);
    }

    /**
     * Remove the specified review.
     */
    public function destroy(int $id): JsonResponse
    {
        $user = Auth::user();
        $review = Review::findOrFail($id);

        // Authorization: Only the review owner can delete
        if ($review->user_id !== $user->id) {
            return response()->json([
                'message' => 'You can only delete your own reviews.'
            ], 403);
        }

        $review->delete();

        return response()->json([
            'message' => 'Review deleted successfully.'
        ]);
    }
}
