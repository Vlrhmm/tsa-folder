<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\CustomFabricImage;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Str;

class CustomFabricController extends Controller
{
    public function upload(Request $request): JsonResponse
    {
        $request->validate([
            'fabric_image' => 'required|image|mimes:jpeg,png,jpg,gif,webp|max:5120|dimensions:min_width=200,min_height=200,max_width=2048,max_height=2048',
            'name' => 'required|string|min:1|max:255',
            'description' => 'nullable|string|max:1000',
        ]);

        try {
            $file = $request->file('fabric_image');
            $originalName = $file->getClientOriginalName();
            $extension = $file->getClientOriginalExtension();
            $storedName = 'fabric_' . Str::random(12) . '.' . $extension;
            
            $path = $file->storeAs(
                "public/custom-fabrics/" . auth()->id(),
                $storedName
            );

            $customFabricImage = CustomFabricImage::create([
                'user_id' => auth()->id(),
                'original_name' => $originalName,
                'stored_name' => $storedName,
                'file_path' => $path,
                'file_size' => $file->getSize(),
                'mime_type' => $file->getMimeType(),
            ]);

            $fabricData = [
                'id' => $customFabricImage->id,
                'name' => $request->name,
                'description' => $request->description ?? '',
                'tags' => ['Custom', 'User Upload'],
                'image_link' => $customFabricImage->url,
                'custom_fabric_image_id' => $customFabricImage->id,
                'isCustom' => true
            ];

            return response()->json($fabricData, 201);
        } catch (\Exception $e) {
            return response()->json(['message' => 'Failed to upload fabric image'], 500);
        }
    }

    public function index(): JsonResponse
    {
        $customFabrics = CustomFabricImage::where('user_id', auth()->id())
            ->orderBy('created_at', 'desc')
            ->get()
            ->map(function ($image) {
                return [
                    'id' => $image->id,
                    'name' => pathinfo($image->original_name, PATHINFO_FILENAME),
                    'description' => 'Custom fabric upload',
                    'tags' => ['Custom', 'User Upload'],
                    'image_link' => $image->url,
                    'custom_fabric_image_id' => $image->id,
                    'isCustom' => true,
                    'uploaded_at' => $image->created_at
                ];
            });

        return response()->json($customFabrics);
    }

    public function destroy(CustomFabricImage $customFabricImage): JsonResponse
    {
        if ($customFabricImage->user_id !== auth()->id()) {
            return response()->json(['message' => 'Unauthorized'], 403);
        }

        try {
            $customFabricImage->delete();
            return response()->json(['message' => 'Custom fabric image deleted successfully']);
        } catch (\Exception $e) {
            return response()->json(['message' => 'Failed to delete fabric image'], 500);
        }
    }
}
