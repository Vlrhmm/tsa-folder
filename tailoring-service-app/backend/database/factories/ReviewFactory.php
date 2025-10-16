<?php

namespace Database\Factories;

use App\Models\Order;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends \Illuminate\Database\Eloquent\Factories\Factory<\App\Models\Review>
 */
class ReviewFactory extends Factory
{
    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'order_id' => Order::factory(),
            'user_id' => User::factory(['user_type' => 'customer']),
            'tailor_id' => User::factory(['user_type' => 'tailor']),
            'rating' => fake()->numberBetween(1, 5),
            'review_text' => fake()->optional(0.8)->paragraph(),
        ];
    }

    /**
     * Indicate the review has a specific rating.
     */
    public function rating(int $rating): static
    {
        return $this->state(fn (array $attributes) => [
            'rating' => $rating,
        ]);
    }

    /**
     * Indicate the review has no text.
     */
    public function withoutText(): static
    {
        return $this->state(fn (array $attributes) => [
            'review_text' => null,
        ]);
    }
}
