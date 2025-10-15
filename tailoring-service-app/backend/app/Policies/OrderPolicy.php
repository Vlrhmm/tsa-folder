<?php

namespace App\Policies;

use App\Models\Order;
use App\Models\User;
use Illuminate\Auth\Access\Response;

class OrderPolicy
{
    /**
     * Determine whether the user can view any models.
     * Both customers and tailors can view their own orders.
     */
    public function viewAny(User $user): bool
    {
        return true; // Filtered by user type in controller
    }

    /**
     * Determine whether the user can view the model.
     * Customers can view their orders, tailors can view orders for them.
     */
    public function view(User $user, Order $order): bool
    {
        return $user->id === $order->customer_id || $user->id === $order->tailor_id;
    }

    /**
     * Determine whether the user can create models.
     * Only customers can create orders.
     */
    public function create(User $user): bool
    {
        return $user->user_type === 'customer';
    }

    /**
     * Determine whether the user can update the model.
     * Both customers and tailors can update their orders with restrictions.
     */
    public function update(User $user, Order $order): bool
    {
        // Customer can update their own orders (e.g., approve price, cancel)
        if ($user->id === $order->customer_id) {
            return true;
        }

        // Tailor can update orders assigned to them (e.g., accept, update status)
        if ($user->id === $order->tailor_id) {
            return true;
        }

        return false;
    }

    /**
     * Determine whether the user can delete the model.
     * Only customers can delete their own orders if status is pending.
     */
    public function delete(User $user, Order $order): bool
    {
        return $user->id === $order->customer_id && $order->status === 'pending';
    }

    /**
     * Determine whether the user can restore the model.
     */
    public function restore(User $user, Order $order): bool
    {
        return false;
    }

    /**
     * Determine whether the user can permanently delete the model.
     */
    public function forceDelete(User $user, Order $order): bool
    {
        return false;
    }
}
