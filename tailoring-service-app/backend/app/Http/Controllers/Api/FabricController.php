<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Fabric;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class FabricController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $query = Fabric::active();

        if ($request->has('search')) {
            $search = $request->search;
            $query->where(function ($q) use ($search) {
                $q->where('name', 'LIKE', "%{$search}%")
                  ->orWhere('description', 'LIKE', "%{$search}%")
                  ->orWhereJsonContains('tags', $search);
            });
        }

        if ($request->has('tags')) {
            $tags = is_array($request->tags) ? $request->tags : [$request->tags];
            foreach ($tags as $tag) {
                $query->whereJsonContains('tags', $tag);
            }
        }

        $fabrics = $query->orderBy('name')->get();

        return response()->json($fabrics);
    }

    public function show(Fabric $fabric): JsonResponse
    {
        if (!$fabric->is_active) {
            return response()->json(['message' => 'Fabric not found'], 404);
        }

        return response()->json($fabric);
    }
}
