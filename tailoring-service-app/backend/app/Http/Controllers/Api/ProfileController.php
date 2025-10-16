<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\PortfolioImage;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Facades\Validator;
use Illuminate\Validation\Rule;

class ProfileController extends Controller
{
    /**
     * Get the authenticated user's profile
     */
    public function show(Request $request)
    {
        $user = $request->user();

        // Load portfolio images and ensure accessors are included
        $portfolioImages = $user->portfolioImages()->get();

        // Convert to array to ensure accessors are included
        $userArray = $user->toArray();
        $userArray['portfolioImages'] = $portfolioImages->toArray();

        return response()->json([
            'user' => $userArray
        ]);
    }

    /**
     * Update the authenticated user's profile
     */
    public function update(Request $request)
    {
        $user = $request->user();

        $validator = Validator::make($request->all(), [
            'business_name' => ['nullable', 'string', 'max:255'],
            'bio' => ['nullable', 'string', 'max:2000'],
            'location' => ['nullable', 'string', 'max:255'],
            'address' => ['nullable', 'string', 'max:500'],
            'contact_phone' => ['nullable', 'string', 'max:20'],
            'business_hours' => ['nullable', 'array'],
            'business_hours.monday' => ['nullable', 'string', 'max:50'],
            'business_hours.tuesday' => ['nullable', 'string', 'max:50'],
            'business_hours.wednesday' => ['nullable', 'string', 'max:50'],
            'business_hours.thursday' => ['nullable', 'string', 'max:50'],
            'business_hours.friday' => ['nullable', 'string', 'max:50'],
            'business_hours.saturday' => ['nullable', 'string', 'max:50'],
            'business_hours.sunday' => ['nullable', 'string', 'max:50'],
            'years_of_experience' => ['nullable', 'integer', 'min:0', 'max:100'],
            'tags' => ['nullable', 'array', 'max:10'],
            'tags.*' => ['string', 'max:50'],
        ]);

        if ($validator->fails()) {
            return response()->json([
                'error' => 'Validation failed',
                'messages' => $validator->errors()
            ], 422);
        }

        $updateData = [];

        // Only update fields that are present in the request
        $allowedFields = [
            'business_name', 'bio', 'location', 'address',
            'contact_phone', 'business_hours', 'years_of_experience', 'tags'
        ];

        foreach ($allowedFields as $field) {
            if ($request->has($field)) {
                $updateData[$field] = $request->input($field);
            }
        }

        $user->update($updateData);

        $user = $user->fresh()->load('portfolioImages');

        return response()->json([
            'message' => 'Profile updated successfully',
            'user' => $user
        ]);
    }

    /**
     * Upload profile image
     */
    public function uploadProfileImage(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'profile_image' => ['required', 'image', 'mimes:jpeg,png,jpg,gif', 'max:2048']
        ]);

        if ($validator->fails()) {
            return response()->json([
                'error' => 'Validation failed',
                'messages' => $validator->errors()
            ], 422);
        }

        $user = $request->user();

        // Delete old profile image if exists
        if ($user->profile_image && Storage::disk('public')->exists($user->profile_image)) {
            Storage::disk('public')->delete($user->profile_image);
        }

        // Store new profile image
        $file = $request->file('profile_image');
        $path = $file->store("profiles/{$user->id}", 'public');

        $user->update(['profile_image' => $path]);

        return response()->json([
            'message' => 'Profile image uploaded successfully',
            'profile_image' => $path,
            'profile_image_url' => Storage::disk('public')->url($path)
        ]);
    }

    /**
     * Upload portfolio image
     */
    public function uploadPortfolioImage(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'image' => ['required', 'image', 'mimes:jpeg,png,jpg,gif', 'max:5120'], // 5MB max
            'title' => ['nullable', 'string', 'max:255'],
        ]);

        if ($validator->fails()) {
            return response()->json([
                'error' => 'Validation failed',
                'messages' => $validator->errors()
            ], 422);
        }

        $user = $request->user();

        // Check max portfolio images (limit to 20)
        $currentCount = $user->portfolioImages()->count();
        if ($currentCount >= 20) {
            return response()->json([
                'error' => 'Maximum portfolio images limit reached (20)'
            ], 422);
        }

        // Store portfolio image
        $file = $request->file('image');
        $path = $file->store("portfolios/{$user->id}", 'public');

        // Get the next order number
        $nextOrder = $user->portfolioImages()->max('order') + 1;

        // Create portfolio image record
        $portfolioImage = $user->portfolioImages()->create([
            'image_path' => $path,
            'title' => $request->input('title'),
            'order' => $nextOrder
        ]);

        return response()->json([
            'message' => 'Portfolio image uploaded successfully',
            'portfolio_image' => $portfolioImage
        ]);
    }

    /**
     * Delete portfolio image
     */
    public function deletePortfolioImage(Request $request, PortfolioImage $portfolioImage)
    {
        $user = $request->user();

        // Verify ownership
        if ($portfolioImage->user_id !== $user->id) {
            return response()->json([
                'error' => 'Unauthorized'
            ], 403);
        }

        // Delete image file from storage
        if (Storage::disk('public')->exists($portfolioImage->image_path)) {
            Storage::disk('public')->delete($portfolioImage->image_path);
        }

        // Delete database record
        $portfolioImage->delete();

        return response()->json([
            'message' => 'Portfolio image deleted successfully'
        ]);
    }

    /**
     * Reorder portfolio images
     */
    public function reorderPortfolioImages(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'images' => ['required', 'array'],
            'images.*.id' => ['required', 'exists:portfolio_images,id'],
            'images.*.order' => ['required', 'integer', 'min:0'],
        ]);

        if ($validator->fails()) {
            return response()->json([
                'error' => 'Validation failed',
                'messages' => $validator->errors()
            ], 422);
        }

        $user = $request->user();
        $images = $request->input('images');

        // Update order for each image
        foreach ($images as $imageData) {
            $portfolioImage = PortfolioImage::find($imageData['id']);

            // Verify ownership
            if ($portfolioImage && $portfolioImage->user_id === $user->id) {
                $portfolioImage->update(['order' => $imageData['order']]);
            }
        }

        $portfolioImages = $user->portfolioImages()->get();

        return response()->json([
            'message' => 'Portfolio images reordered successfully',
            'portfolio_images' => $portfolioImages
        ]);
    }

    /**
     * Update portfolio image title
     */
    public function updatePortfolioImageTitle(Request $request, PortfolioImage $portfolioImage)
    {
        $user = $request->user();

        // Verify ownership
        if ($portfolioImage->user_id !== $user->id) {
            return response()->json([
                'error' => 'Unauthorized'
            ], 403);
        }

        $validator = Validator::make($request->all(), [
            'title' => ['nullable', 'string', 'max:255'],
        ]);

        if ($validator->fails()) {
            return response()->json([
                'error' => 'Validation failed',
                'messages' => $validator->errors()
            ], 422);
        }

        $portfolioImage->update([
            'title' => $request->input('title')
        ]);

        return response()->json([
            'message' => 'Portfolio image title updated successfully',
            'portfolio_image' => $portfolioImage
        ]);
    }
}
