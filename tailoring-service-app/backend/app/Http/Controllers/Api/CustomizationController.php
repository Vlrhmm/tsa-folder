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
        $this->authorize('update', $customization);
        
        $validated = $this->validateCustomization($request, true);

        try {
            DB::beginTransaction();

            $customization->update($validated);

            if ($request->hasFile('inspiration_images')) {
                $this->handleImageUploads($request, $customization);
            }

            DB::commit();

            return response()->json($customization->load('images'));
        } catch (\Exception $e) {
            DB::rollBack();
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
            'measurements' => $isUpdate ? 'sometimes|array' : 'required|array',
            'fabric_data' => $isUpdate ? 'sometimes|array' : 'required|array',
            'notes' => 'nullable|string|max:2000',
            'inspiration_images' => 'sometimes|array|max:10',
            'inspiration_images.*' => 'image|mimes:jpeg,png,jpg,gif,webp|max:5120',
        ];

        return $request->validate($rules);
    }

    private function handleImageUploads(Request $request, Customization $customization, string $fieldName = 'inspiration_images'): void
    {
        if (!$request->hasFile($fieldName)) {
            return;
        }

        $existingCount = $customization->images()->count();
        $files = $request->file($fieldName);

        if ($existingCount + count($files) > 10) {
            throw new \Exception('Maximum 10 images allowed per customization');
        }

        foreach ($files as $index => $file) {
            $originalName = $file->getClientOriginalName();
            $extension = $file->getClientOriginalExtension();
            $storedName = 'inspiration_' . ($existingCount + $index + 1) . '_' . Str::random(8) . '.' . $extension;
            
            $path = $file->storeAs(
                "public/customizations/{$customization->user_id}/{$customization->id}",
                $storedName
            );

            CustomizationImage::create([
                'customization_id' => $customization->id,
                'original_name' => $originalName,
                'stored_name' => $storedName,
                'file_path' => $path,
                'file_size' => $file->getSize(),
                'mime_type' => $file->getMimeType(),
                'upload_order' => $existingCount + $index + 1,
            ]);
        }
    }
}
