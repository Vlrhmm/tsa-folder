<?php

namespace Database\Factories;

use App\Models\Customization;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends \Illuminate\Database\Eloquent\Factories\Factory<\App\Models\Order>
 */
class OrderFactory extends Factory
{
    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'customer_id' => User::factory()->create(['user_type' => 'customer'])->id,
            'tailor_id' => User::factory()->create(['user_type' => 'tailor'])->id,
            'customization_id' => Customization::factory()->create()->id,
            'status' => $this->faker->randomElement(['pending', 'accepted', 'in_progress', 'completed', 'cancelled']),
            'quoted_price' => $this->faker->optional(0.7)->randomFloat(2, 50, 1000),
            'agreed_price' => $this->faker->optional(0.5)->randomFloat(2, 50, 1000),
            'notes' => $this->faker->optional()->sentence(),
            'due_date' => $this->faker->optional()->dateTimeBetween('now', '+60 days'),
            'completed_at' => null,
        ];
    }

    /**
     * Indicate that the order is pending.
     */
    public function pending(): static
    {
        return $this->state(fn (array $attributes) => [
            'status' => 'pending',
            'quoted_price' => null,
            'agreed_price' => null,
            'completed_at' => null,
        ]);
    }

    /**
     * Indicate that the order is accepted.
     */
    public function accepted(): static
    {
        return $this->state(fn (array $attributes) => [
            'status' => 'accepted',
            'quoted_price' => $this->faker->randomFloat(2, 50, 1000),
            'agreed_price' => null,
            'completed_at' => null,
        ]);
    }

    /**
     * Indicate that the order is in progress.
     */
    public function inProgress(): static
    {
        $quotedPrice = $this->faker->randomFloat(2, 50, 1000);
        return $this->state(fn (array $attributes) => [
            'status' => 'in_progress',
            'quoted_price' => $quotedPrice,
            'agreed_price' => $quotedPrice,
            'completed_at' => null,
        ]);
    }

    /**
     * Indicate that the order is completed.
     */
    public function completed(): static
    {
        $quotedPrice = $this->faker->randomFloat(2, 50, 1000);
        return $this->state(fn (array $attributes) => [
            'status' => 'completed',
            'quoted_price' => $quotedPrice,
            'agreed_price' => $quotedPrice,
            'completed_at' => $this->faker->dateTimeBetween('-30 days', 'now'),
        ]);
    }

    /**
     * Indicate that the order is cancelled.
     */
    public function cancelled(): static
    {
        return $this->state(fn (array $attributes) => [
            'status' => 'cancelled',
            'completed_at' => null,
        ]);
    }
}
