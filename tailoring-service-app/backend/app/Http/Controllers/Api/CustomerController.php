<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\CustomerNote;
use App\Models\Order;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;

class CustomerController extends Controller
{
    /**
     * Get list of tailor's customers (customers who have placed orders with this tailor)
     */
    public function index(Request $request)
    {
        $tailor = Auth::user();

        if ($tailor->user_type !== 'tailor') {
            return response()->json(['error' => 'Only tailors can access customer lists'], 403);
        }

        // Get unique customers who have placed orders with this tailor
        $customers = User::whereHas('ordersAsCustomer', function ($query) use ($tailor) {
            $query->where('tailor_id', $tailor->id);
        })
        ->with(['ordersAsCustomer' => function ($query) use ($tailor) {
            $query->where('tailor_id', $tailor->id)
                  ->select('id', 'customer_id', 'status', 'created_at', 'agreed_price');
        }])
        ->withCount(['ordersAsCustomer as total_orders' => function ($query) use ($tailor) {
            $query->where('tailor_id', $tailor->id);
        }])
        ->get()
        ->map(function ($customer) use ($tailor) {
            $orders = $customer->ordersAsCustomer;
            $completedOrders = $orders->where('status', 'completed');
            $totalSpent = $completedOrders->sum('agreed_price') ?? 0;
            $lastOrderDate = $orders->max('created_at');

            // Get customer notes for this tailor
            $note = CustomerNote::where('tailor_id', $tailor->id)
                                ->where('customer_id', $customer->id)
                                ->first();

            return [
                'id' => $customer->id,
                'name' => $customer->name,
                'email' => $customer->email,
                'phone' => $customer->phone ?? null,
                'total_orders' => $customer->total_orders,
                'completed_orders' => $completedOrders->count(),
                'pending_orders' => $orders->whereIn('status', ['pending', 'accepted', 'in_progress'])->count(),
                'total_spent' => number_format($totalSpent, 2),
                'total_revenue' => number_format($totalSpent, 2),
                'last_order_date' => $lastOrderDate,
                'has_notes' => $note ? true : false,
                'created_at' => $customer->created_at,
            ];
        });

        return response()->json([
            'customers' => $customers,
            'total' => $customers->count(),
        ]);
    }

    /**
     * Get customer profile details with order history
     */
    public function show(Request $request, $customerId)
    {
        $tailor = Auth::user();

        if ($tailor->user_type !== 'tailor') {
            return response()->json(['error' => 'Only tailors can access customer details'], 403);
        }

        // Verify that this customer has ordered from this tailor
        $hasOrdered = Order::where('tailor_id', $tailor->id)
                           ->where('customer_id', $customerId)
                           ->exists();

        if (!$hasOrdered) {
            return response()->json(['error' => 'Customer not found'], 404);
        }

        $customer = User::with([
            'ordersAsCustomer' => function ($query) use ($tailor) {
                $query->where('tailor_id', $tailor->id)
                      ->with('customization')
                      ->orderBy('created_at', 'desc');
            }
        ])->findOrFail($customerId);

        // Get customer notes
        $note = CustomerNote::where('tailor_id', $tailor->id)
                            ->where('customer_id', $customerId)
                            ->first();

        // Calculate statistics
        $orders = $customer->ordersAsCustomer;
        $totalSpent = $orders->where('status', 'completed')->sum('agreed_price') ?? 0;

        return response()->json([
            'customer' => [
                'id' => $customer->id,
                'name' => $customer->name,
                'email' => $customer->email,
                'created_at' => $customer->created_at,
            ],
            'statistics' => [
                'total_orders' => $orders->count(),
                'completed_orders' => $orders->where('status', 'completed')->count(),
                'pending_orders' => $orders->whereIn('status', ['pending', 'accepted', 'in_progress'])->count(),
                'total_spent' => number_format($totalSpent, 2),
            ],
            'notes' => $note ? [
                'notes' => $note->notes,
                'preferences' => $note->preferences,
                'updated_at' => $note->updated_at,
            ] : null,
        ]);
    }

    /**
     * Get order history for a specific customer
     */
    public function orders(Request $request, $customerId)
    {
        $tailor = Auth::user();

        if ($tailor->user_type !== 'tailor') {
            return response()->json(['error' => 'Only tailors can access customer orders'], 403);
        }

        $orders = Order::where('tailor_id', $tailor->id)
                       ->where('customer_id', $customerId)
                       ->with(['customization', 'customer'])
                       ->orderBy('created_at', 'desc')
                       ->get();

        if ($orders->isEmpty()) {
            return response()->json(['error' => 'No orders found for this customer'], 404);
        }

        return response()->json([
            'orders' => $orders->map(function ($order) {
                return [
                    'id' => $order->id,
                    'status' => $order->status,
                    'quoted_price' => $order->quoted_price,
                    'agreed_price' => $order->agreed_price,
                    'notes' => $order->notes,
                    'due_date' => $order->due_date,
                    'created_at' => $order->created_at,
                    'completed_at' => $order->completed_at,
                    'customization' => $order->customization ? [
                        'id' => $order->customization->id,
                        'outfit_type' => $order->customization->outfit_type,
                        'fabric_id' => $order->customization->fabric_id,
                    ] : null,
                ];
            }),
            'total' => $orders->count(),
        ]);
    }

    /**
     * Get or create customer notes/preferences
     */
    public function getNotes(Request $request, $customerId)
    {
        $tailor = Auth::user();

        if ($tailor->user_type !== 'tailor') {
            return response()->json(['error' => 'Only tailors can access customer notes'], 403);
        }

        // Verify relationship
        $hasOrdered = Order::where('tailor_id', $tailor->id)
                           ->where('customer_id', $customerId)
                           ->exists();

        if (!$hasOrdered) {
            return response()->json(['error' => 'Customer not found'], 404);
        }

        $note = CustomerNote::firstOrCreate(
            [
                'tailor_id' => $tailor->id,
                'customer_id' => $customerId,
            ],
            [
                'notes' => null,
                'preferences' => [],
            ]
        );

        return response()->json([
            'notes' => $note->notes,
            'preferences' => $note->preferences,
            'updated_at' => $note->updated_at,
        ]);
    }

    /**
     * Update customer notes/preferences
     */
    public function updateNotes(Request $request, $customerId)
    {
        $tailor = Auth::user();

        if ($tailor->user_type !== 'tailor') {
            return response()->json(['error' => 'Only tailors can update customer notes'], 403);
        }

        // Verify relationship
        $hasOrdered = Order::where('tailor_id', $tailor->id)
                           ->where('customer_id', $customerId)
                           ->exists();

        if (!$hasOrdered) {
            return response()->json(['error' => 'Customer not found'], 404);
        }

        $validated = $request->validate([
            'notes' => 'nullable|string',
            'preferences' => 'nullable|array',
        ]);

        // Find or create the note record
        $note = CustomerNote::firstOrCreate(
            [
                'tailor_id' => $tailor->id,
                'customer_id' => $customerId,
            ],
            [
                'notes' => null,
                'preferences' => [],
            ]
        );

        // Update only the fields that were provided in the request
        if ($request->has('notes')) {
            $note->notes = $validated['notes'];
        }

        if ($request->has('preferences')) {
            $note->preferences = $validated['preferences'];
        }

        $note->save();
        $note->refresh(); // Refresh to get the latest data

        return response()->json([
            'message' => 'Customer notes updated successfully',
            'notes' => $note->notes,
            'preferences' => $note->preferences,
            'updated_at' => $note->updated_at,
        ]);
    }
}
