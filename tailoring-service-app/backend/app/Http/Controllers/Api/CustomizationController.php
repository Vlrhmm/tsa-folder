<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Customization;
use App\Models\CustomizationImage;
use Illuminate\Foundation\Auth\Access\AuthorizesRequests;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;

class CustomizationController extends Controller
{
    use AuthorizesRequests;
    public function index(Request $request): JsonResponse
    {
        $this->authorize('viewAny', Customization::class);

        $customizations = Customization::where('user_id', auth()->id())
            ->with(['images'])
            ->when($request->status, function ($query, $status) {
                return $query->where('status', $status);
            })
            ->when($request->outfit_type, function ($query, $outfitType) {
                return $query->where('outfit_type', $outfitType);
            })
            ->orderBy('updated_at', 'desc')
            ->paginate(10);

        return response()->json($customizations);
    }

    public function show(Customization $customization): JsonResponse
    {
        $this->authorize('view', $customization);

        $customization->load(['images']);

        return response()->json($customization);
    }

    public function store(Request $request): JsonResponse
    {
        $this->authorize('create', Customization::class);

        $validated = $this->validateCustomization($request);

        try {
            DB::beginTransaction();

            $customization = Customization::create([
                ...$validated,
                'user_id' => auth()->id(),
            ]);

            $this->handleImageUploads($request, $customization);

            DB::commit();

            return response()->json($customization->load('images'), 201);
        } catch (\Exception $e) {
            DB::rollBack();
            return response()->json(['message' => 'Failed to create customization'], 500);
        }
    }

    public function update(Request $request, Customization $customization): JsonResponse
    {
        \Log::info('customization update:');
        $this->authorize('update', $customization);

        $validated = $this->validateCustomization($request, true);

        try {
            DB::beginTransaction();

            $customization->update($validated);

            // Handle image removals first (before adding new images)
            $this->handleImageRemovals($request, $customization);

            // Then handle new image uploads
            $this->handleImageUploads($request, $customization);

            DB::commit();

            return response()->json($customization->load('images'));
        } catch (\Exception $e) {
            DB::rollBack();
            \Log::error('Failed to update customization', [
                'customization_id' => $customization->id,
                'error' => $e->getMessage(),
                'trace' => $e->getTraceAsString()
            ]);
            return response()->json(['message' => 'Failed to update customization'], 500);
        }
    }

    public function destroy(Customization $customization): JsonResponse
    {
        $this->authorize('delete', $customization);

        try {
            DB::beginTransaction();

            $customization->images()->delete();
            $customization->delete();

            DB::commit();

            return response()->json(['message' => 'Customization deleted successfully']);
        } catch (\Exception $e) {
            DB::rollBack();
            return response()->json(['message' => 'Failed to delete customization'], 500);
        }
    }

    public function uploadImages(Request $request, Customization $customization): JsonResponse
    {
        $this->authorize('update', $customization);

        $request->validate([
            'images' => 'required|array|max:10',
            'images.*' => 'image|mimes:jpeg,png,jpg,gif,webp|max:5120', // 5MB
        ]);

        try {
            $this->handleImageUploads($request, $customization, 'images');
            return response()->json($customization->load('images'));
        } catch (\Exception $e) {
            return response()->json(['message' => 'Failed to upload images'], 500);
        }
    }

    public function deleteImage(Customization $customization, CustomizationImage $image): JsonResponse
    {
        $this->authorize('update', $customization);

        if ($image->customization_id !== $customization->id) {
            return response()->json(['message' => 'Image not found'], 404);
        }

        try {
            $image->delete();
            return response()->json(['message' => 'Image deleted successfully']);
        } catch (\Exception $e) {
            return response()->json(['message' => 'Failed to delete image'], 500);
        }
    }

    private function validateCustomization(Request $request, bool $isUpdate = false): array
    {
        $rules = [
            'name' => $isUpdate ? 'sometimes|string|max:255' : 'required|string|max:255',
            'outfit_type' => $isUpdate ? 'sometimes|' : 'required|' . Rule::in(['dress', 'blouse', 'skirt', 'trousers']),
            'status' => 'sometimes|' . Rule::in(['draft', 'in_progress', 'completed']),
            'sleeves' => 'nullable|string|max:50',
            'neckline' => 'nullable|string|max:50',
            'corset' => 'nullable|string|max:50',
            'color' => $isUpdate ? 'sometimes|string|regex:/^#[0-9A-Fa-f]{6}$/' : 'required|string|regex:/^#[0-9A-Fa-f]{6}$/',
            'notes' => 'nullable|string|max:2000',

            // Handle both array (JSON) and string (FormData) formats
            'measurements' => $isUpdate ? 'sometimes' : 'required',
            'fabric_data' => $isUpdate ? 'sometimes' : 'required',

            // Handle file uploads
            'inspiration_images' => 'sometimes|array|max:10',
            'inspiration_images.*' => 'image|mimes:jpeg,png,jpg,gif,webp|max:5120',

            // Handle image removals
            'removed_image_ids' => 'sometimes|array|max:10',
            'removed_image_ids.*' => 'integer|min:1',
        ];

        $validated = $request->validate($rules);

        // Parse JSON strings to arrays if they come as strings (from FormData)
        if (isset($validated['measurements']) && is_string($validated['measurements'])) {
            $validated['measurements'] = json_decode($validated['measurements'], true);
            if (json_last_error() !== JSON_ERROR_NONE) {
                throw new \InvalidArgumentException('Invalid measurements JSON format');
            }
        }

        if (isset($validated['fabric_data']) && is_string($validated['fabric_data'])) {
            $validated['fabric_data'] = json_decode($validated['fabric_data'], true);
            if (json_last_error() !== JSON_ERROR_NONE) {
                throw new \InvalidArgumentException('Invalid fabric_data JSON format');
            }
        }

        return $validated;
    }

    private function handleImageUploads(Request $request, Customization $customization, string $fieldName = 'inspiration_images'): void
    {
        \Log::info("🔄 [HANDLE IMAGE UPLOADS] Function called", [
            'customization_id' => $customization->id,
            'user_id' => $customization->user_id,
            'field_name' => $fieldName,
            'has_files' => $request->hasFile($fieldName),
            'request_files_count' => $request->hasFile($fieldName) ? count($request->file($fieldName)) : 0
        ]);

        if (!$request->hasFile($fieldName)) {
            \Log::info("❌ [HANDLE IMAGE UPLOADS] No files found in request field: {$fieldName}");
            return;
        }

        $existingCount = $customization->images()->count();
        $files = $request->file($fieldName);
        $newFilesCount = count($files);

        \Log::info("📊 [HANDLE IMAGE UPLOADS] Image counts", [
            'existing_images' => $existingCount,
            'new_files' => $newFilesCount,
            'total_after_upload' => $existingCount + $newFilesCount,
            'max_allowed' => 10
        ]);

        if ($existingCount + $newFilesCount > 10) {
            \Log::error("🚫 [HANDLE IMAGE UPLOADS] Maximum image limit exceeded", [
                'existing' => $existingCount,
                'new' => $newFilesCount,
                'total' => $existingCount + $newFilesCount,
                'limit' => 10
            ]);
            throw new \Exception('Maximum 10 images allowed per customization');
        }

        foreach ($files as $index => $file) {
            $uploadOrder = $existingCount + $index + 1;

            \Log::info("📷 [HANDLE IMAGE UPLOADS] Processing file {$index}", [
                'original_name' => $file->getClientOriginalName(),
                'file_size' => $file->getSize(),
                'mime_type' => $file->getMimeType(),
                'upload_order' => $uploadOrder
            ]);

            $originalName = $file->getClientOriginalName();
            $extension = $file->getClientOriginalExtension();
            $storedName = 'inspiration_' . $uploadOrder . '_' . Str::random(8) . '.' . $extension;

            \Log::info("💾 [HANDLE IMAGE UPLOADS] Storing file", [
                'stored_name' => $storedName,
                'directory' => "customizations/{$customization->user_id}/{$customization->id}"
            ]);

            try {
                $path = $file->storeAs(
                    "customizations/{$customization->user_id}/{$customization->id}",
                    $storedName,
                    'public'
                );

                \Log::info("✅ [HANDLE IMAGE UPLOADS] File stored successfully", [
                    'path' => $path,
                    'stored_name' => $storedName
                ]);

                $imageData = [
                    'customization_id' => $customization->id,
                    'original_name' => $originalName,
                    'stored_name' => $storedName,
                    'file_path' => $path,
                    'file_size' => $file->getSize(),
                    'mime_type' => $file->getMimeType(),
                    'upload_order' => $uploadOrder,
                ];

                \Log::info("🗄️ [HANDLE IMAGE UPLOADS] Creating database record", $imageData);

                $customizationImage = CustomizationImage::create($imageData);

                \Log::info("✅ [HANDLE IMAGE UPLOADS] Database record created", [
                    'image_id' => $customizationImage->id,
                    'customization_id' => $customization->id
                ]);

            } catch (\Exception $e) {
                \Log::error("❌ [HANDLE IMAGE UPLOADS] Failed to process file {$index}", [
                    'original_name' => $originalName,
                    'error' => $e->getMessage(),
                    'trace' => $e->getTraceAsString()
                ]);
                throw $e;
            }
        }

        \Log::info("🎉 [HANDLE IMAGE UPLOADS] Function completed successfully", [
            'customization_id' => $customization->id,
            'files_processed' => $newFilesCount,
            'total_images_now' => $existingCount + $newFilesCount
        ]);
    }

    private function handleImageRemovals(Request $request, Customization $customization): void
    {
        $removedImageIds = $request->input('removed_image_ids', []);

        \Log::info("🗑️ [HANDLE IMAGE REMOVALS] Function called", [
            'customization_id' => $customization->id,
            'user_id' => $customization->user_id,
            'removed_image_ids' => $removedImageIds,
            'removal_count' => count($removedImageIds),
            'raw_request_data' => $request->only(['removed_image_ids']),
            'all_request_keys' => array_keys($request->all())
        ]);

        if (empty($removedImageIds)) {
            \Log::info("❌ [HANDLE IMAGE REMOVALS] No images to remove");
            return;
        }

        // Get existing images that belong to this customization
        $imagesToRemove = $customization->images()
            ->whereIn('id', $removedImageIds)
            ->get();

        \Log::info("📊 [HANDLE IMAGE REMOVALS] Images validation", [
            'requested_removals' => count($removedImageIds),
            'valid_images_found' => $imagesToRemove->count(),
            'valid_image_ids' => $imagesToRemove->pluck('id')->toArray()
        ]);

        if ($imagesToRemove->isEmpty()) {
            \Log::warning("⚠️ [HANDLE IMAGE REMOVALS] No valid images found for removal", [
                'requested_ids' => $removedImageIds,
                'customization_id' => $customization->id
            ]);
            return;
        }

        // Remove each image (model's deleting event will handle file cleanup)
        foreach ($imagesToRemove as $image) {
            \Log::info("🗑️ [HANDLE IMAGE REMOVALS] Removing image", [
                'image_id' => $image->id,
                'original_name' => $image->original_name,
                'stored_name' => $image->stored_name,
                'file_path' => $image->file_path,
                'upload_order' => $image->upload_order
            ]);

            try {
                $image->delete(); // This triggers the model's deleting event for file cleanup

                \Log::info("✅ [HANDLE IMAGE REMOVALS] Image removed successfully", [
                    'image_id' => $image->id,
                    'file_path' => $image->file_path
                ]);
            } catch (\Exception $e) {
                \Log::error("❌ [HANDLE IMAGE REMOVALS] Failed to remove image", [
                    'image_id' => $image->id,
                    'error' => $e->getMessage(),
                    'trace' => $e->getTraceAsString()
                ]);
                throw $e;
            }
        }

        // Resequence upload orders for remaining images
        $this->resequenceUploadOrders($customization);

        \Log::info("🎉 [HANDLE IMAGE REMOVALS] Function completed successfully", [
            'customization_id' => $customization->id,
            'images_removed' => $imagesToRemove->count(),
            'remaining_images' => $customization->images()->count()
        ]);
    }

    private function resequenceUploadOrders(Customization $customization): void
    {
        \Log::info("🔄 [RESEQUENCE UPLOAD ORDERS] Starting resequencing", [
            'customization_id' => $customization->id
        ]);

        $remainingImages = $customization->images()
            ->orderBy('upload_order')
            ->get();

        \Log::info("📊 [RESEQUENCE UPLOAD ORDERS] Found images to resequence", [
            'total_images' => $remainingImages->count(),
            'current_orders' => $remainingImages->pluck('upload_order')->toArray()
        ]);

        foreach ($remainingImages as $index => $image) {
            $newOrder = $index + 1;

            if ($image->upload_order !== $newOrder) {
                \Log::info("🔄 [RESEQUENCE UPLOAD ORDERS] Updating order", [
                    'image_id' => $image->id,
                    'old_order' => $image->upload_order,
                    'new_order' => $newOrder
                ]);

                $image->update(['upload_order' => $newOrder]);
            }
        }

        \Log::info("✅ [RESEQUENCE UPLOAD ORDERS] Resequencing completed", [
            'customization_id' => $customization->id,
            'total_images' => $remainingImages->count(),
            'new_orders' => $remainingImages->fresh()->pluck('upload_order')->toArray()
        ]);
    }
}
