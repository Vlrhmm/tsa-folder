<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Order;
use Illuminate\Foundation\Auth\Access\AuthorizesRequests;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;

class OrderController extends Controller
{
    use AuthorizesRequests;

    /**
     * Display a listing of the resource.
     * Customers see their orders, Tailors see orders for them.
     */
    public function index(Request $request): JsonResponse
    {
        $this->authorize('viewAny', Order::class);

        $user = auth()->user();

        $query = Order::with(['customer', 'tailor', 'customization.images']);

        // Filter based on user type
        if ($user->user_type === 'customer') {
            $query->where('customer_id', $user->id);
        } else if ($user->user_type === 'tailor') {
            $query->where('tailor_id', $user->id);
        }

        // Optional status filter
        if ($request->has('status')) {
            $query->where('status', $request->status);
        }

        // Optional date filters
        if ($request->has('from_date')) {
            $query->whereDate('created_at', '>=', $request->from_date);
        }

        if ($request->has('to_date')) {
            $query->whereDate('created_at', '<=', $request->to_date);
        }

        $orders = $query->orderBy('created_at', 'desc')->paginate(15);

        return response()->json($orders);
    }

    /**
     * Store a newly created resource in storage.
     * Customers create orders by submitting a customization to a tailor.
     */
    public function store(Request $request): JsonResponse
    {
        $this->authorize('create', Order::class);

        $validated = $request->validate([
            'tailor_id' => 'required|exists:users,id',
            'customization_id' => 'required|exists:customizations,id',
            'notes' => 'nullable|string|max:2000',
            'due_date' => 'nullable|date|after:today',
        ]);

        try {
            DB::beginTransaction();

            $order = Order::create([
                'customer_id' => auth()->id(),
                'tailor_id' => $validated['tailor_id'],
                'customization_id' => $validated['customization_id'],
                'status' => 'pending',
                'notes' => $validated['notes'] ?? null,
                'due_date' => $validated['due_date'] ?? null,
            ]);

            DB::commit();

            return response()->json($order->load(['customer', 'tailor', 'customization.images']), 201);
        } catch (\Exception $e) {
            DB::rollBack();
            \Log::error('Failed to create order', [
                'error' => $e->getMessage(),
                'user_id' => auth()->id()
            ]);
            return response()->json(['message' => 'Failed to create order'], 500);
        }
    }

    /**
     * Display the specified resource.
     */
    public function show(Order $order): JsonResponse
    {
        $this->authorize('view', $order);

        $order->load(['customer', 'tailor', 'customization.images']);

        return response()->json($order);
    }

    /**
     * Update the specified resource in storage.
     * Tailors can accept/reject and update status, price, and notes.
     */
    public function update(Request $request, Order $order): JsonResponse
    {
        $this->authorize('update', $order);

        $validated = $request->validate([
            'status' => ['sometimes', Rule::in(['pending', 'accepted', 'in_progress', 'completed', 'cancelled'])],
            'quoted_price' => 'nullable|numeric|min:0',
            'agreed_price' => 'nullable|numeric|min:0',
            'notes' => 'nullable|string|max:2000',
            'due_date' => 'nullable|date|after:today',
        ]);

        try {
            DB::beginTransaction();

            // Track if status changed to completed
            if (isset($validated['status']) && $validated['status'] === 'completed' && $order->status !== 'completed') {
                $validated['completed_at'] = now();
            }

            $order->update($validated);

            DB::commit();

            return response()->json($order->load(['customer', 'tailor', 'customization.images']));
        } catch (\Exception $e) {
            DB::rollBack();
            \Log::error('Failed to update order', [
                'order_id' => $order->id,
                'error' => $e->getMessage()
            ]);
            return response()->json(['message' => 'Failed to update order'], 500);
        }
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(Order $order): JsonResponse
    {
        $this->authorize('delete', $order);

        try {
            DB::beginTransaction();

            $order->delete();

            DB::commit();

            return response()->json(['message' => 'Order deleted successfully']);
        } catch (\Exception $e) {
            DB::rollBack();
            \Log::error('Failed to delete order', [
                'order_id' => $order->id,
                'error' => $e->getMessage()
            ]);
            return response()->json(['message' => 'Failed to delete order'], 500);
        }
    }

    /**
     * Accept an order (tailor only).
     */
    public function accept(Request $request, Order $order): JsonResponse
    {
        $this->authorize('update', $order);

        // Only tailors can accept orders
        $user = $request->user();
        if ($user->user_type !== 'tailor' || $user->id !== $order->tailor_id) {
            return response()->json(['message' => 'Only the assigned tailor can accept this order'], 403);
        }

        $validated = $request->validate([
            'quoted_price' => 'required|numeric|min:0',
            'due_date' => 'required|date|after:today',
            'notes' => 'nullable|string|max:2000',
        ]);

        try {
            $order->update([
                'status' => 'accepted',
                'quoted_price' => $validated['quoted_price'],
                'due_date' => $validated['due_date'],
                'notes' => $validated['notes'] ?? $order->notes,
            ]);

            return response()->json($order->load(['customer', 'tailor', 'customization.images']));
        } catch (\Exception $e) {
            \Log::error('Failed to accept order', [
                'order_id' => $order->id,
                'error' => $e->getMessage()
            ]);
            return response()->json(['message' => 'Failed to accept order'], 500);
        }
    }

    /**
     * Reject an order (tailor only).
     */
    public function reject(Request $request, Order $order): JsonResponse
    {
        $this->authorize('update', $order);

        // Only tailors can reject orders
        $user = $request->user();
        if ($user->user_type !== 'tailor' || $user->id !== $order->tailor_id) {
            return response()->json(['message' => 'Only the assigned tailor can reject this order'], 403);
        }

        $validated = $request->validate([
            'notes' => 'nullable|string|max:2000',
        ]);

        try {
            $order->update([
                'status' => 'cancelled',
                'notes' => $validated['notes'] ?? $order->notes,
            ]);

            return response()->json($order->load(['customer', 'tailor', 'customization.images']));
        } catch (\Exception $e) {
            \Log::error('Failed to reject order', [
                'order_id' => $order->id,
                'error' => $e->getMessage()
            ]);
            return response()->json(['message' => 'Failed to reject order'], 500);
        }
    }

    /**
     * Approve quoted price (customer only).
     */
    public function approvePrice(Request $request, Order $order): JsonResponse
    {
        $this->authorize('update', $order);

        // Only customers can approve quoted prices
        $user = $request->user();
        if ($user->user_type !== 'customer' || $user->id !== $order->customer_id) {
            return response()->json(['message' => 'Only the customer can approve the quoted price'], 403);
        }

        if ($order->status !== 'accepted') {
            return response()->json(['message' => 'Order must be in accepted status'], 400);
        }

        try {
            $order->update([
                'agreed_price' => $order->quoted_price,
                'status' => 'in_progress',
            ]);

            return response()->json($order->load(['customer', 'tailor', 'customization.images']));
        } catch (\Exception $e) {
            \Log::error('Failed to approve price', [
                'order_id' => $order->id,
                'error' => $e->getMessage()
            ]);
            return response()->json(['message' => 'Failed to approve price'], 500);
        }
    }
}
