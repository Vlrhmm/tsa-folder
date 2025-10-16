<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Supplier;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Validation\Rule;

class SupplierController extends Controller
{
    /**
     * Display a listing of the tailor's suppliers.
     */
    public function index(Request $request)
    {
        $tailor = Auth::user();

        if ($tailor->user_type !== 'tailor') {
            return response()->json(['error' => 'Only tailors can access suppliers'], 403);
        }

        $suppliers = Supplier::where('tailor_id', $tailor->id)
            ->withCount('fabrics')
            ->orderBy('created_at', 'desc')
            ->get()
            ->map(function ($supplier) {
                return [
                    'id' => $supplier->id,
                    'name' => $supplier->name,
                    'contact_person' => $supplier->contact_person,
                    'email' => $supplier->email,
                    'phone' => $supplier->phone,
                    'address' => $supplier->address,
                    'website' => $supplier->website,
                    'notes' => $supplier->notes,
                    'fabrics_count' => $supplier->fabrics_count,
                    'created_at' => $supplier->created_at,
                    'updated_at' => $supplier->updated_at,
                ];
            });

        return response()->json([
            'suppliers' => $suppliers,
            'total' => $suppliers->count(),
        ]);
    }

    /**
     * Store a newly created supplier.
     */
    public function store(Request $request)
    {
        $tailor = Auth::user();

        if ($tailor->user_type !== 'tailor') {
            return response()->json(['error' => 'Only tailors can create suppliers'], 403);
        }

        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'contact_person' => 'nullable|string|max:255',
            'email' => 'nullable|email|max:255',
            'phone' => 'nullable|string|max:50',
            'address' => 'nullable|string',
            'website' => 'nullable|url|max:255',
            'notes' => 'nullable|string',
        ]);

        $supplier = Supplier::create([
            ...$validated,
            'tailor_id' => $tailor->id,
        ]);

        return response()->json([
            'message' => 'Supplier created successfully',
            'supplier' => $supplier,
        ], 201);
    }

    /**
     * Display the specified supplier.
     */
    public function show(Request $request, $id)
    {
        $tailor = Auth::user();

        if ($tailor->user_type !== 'tailor') {
            return response()->json(['error' => 'Only tailors can view supplier details'], 403);
        }

        $supplier = Supplier::where('tailor_id', $tailor->id)
            ->with('fabrics')
            ->findOrFail($id);

        return response()->json([
            'supplier' => [
                'id' => $supplier->id,
                'name' => $supplier->name,
                'contact_person' => $supplier->contact_person,
                'email' => $supplier->email,
                'phone' => $supplier->phone,
                'address' => $supplier->address,
                'website' => $supplier->website,
                'notes' => $supplier->notes,
                'created_at' => $supplier->created_at,
                'updated_at' => $supplier->updated_at,
            ],
            'fabrics' => $supplier->fabrics->map(function ($fabric) {
                return [
                    'id' => $fabric->id,
                    'name' => $fabric->name,
                    'description' => $fabric->description,
                    'image_url' => $fabric->image_url,
                    'is_active' => $fabric->is_active,
                ];
            }),
            'fabrics_count' => $supplier->fabrics->count(),
        ]);
    }

    /**
     * Update the specified supplier.
     */
    public function update(Request $request, $id)
    {
        $tailor = Auth::user();

        if ($tailor->user_type !== 'tailor') {
            return response()->json(['error' => 'Only tailors can update suppliers'], 403);
        }

        $supplier = Supplier::where('tailor_id', $tailor->id)->findOrFail($id);

        $validated = $request->validate([
            'name' => 'sometimes|required|string|max:255',
            'contact_person' => 'nullable|string|max:255',
            'email' => 'nullable|email|max:255',
            'phone' => 'nullable|string|max:50',
            'address' => 'nullable|string',
            'website' => 'nullable|url|max:255',
            'notes' => 'nullable|string',
        ]);

        $supplier->update($validated);

        return response()->json([
            'message' => 'Supplier updated successfully',
            'supplier' => $supplier,
        ]);
    }

    /**
     * Remove the specified supplier.
     */
    public function destroy(Request $request, $id)
    {
        $tailor = Auth::user();

        if ($tailor->user_type !== 'tailor') {
            return response()->json(['error' => 'Only tailors can delete suppliers'], 403);
        }

        $supplier = Supplier::where('tailor_id', $tailor->id)->findOrFail($id);

        $supplier->delete();

        return response()->json([
            'message' => 'Supplier deleted successfully',
        ]);
    }
}
