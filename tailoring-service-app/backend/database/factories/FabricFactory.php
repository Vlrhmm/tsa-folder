<?php

namespace Database\Factories;

use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends \Illuminate\Database\Eloquent\Factories\Factory<\App\Models\Fabric>
 */
class FabricFactory extends Factory
{
    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'name' => $this->faker->word(),
            'description' => $this->faker->paragraph(),
            'image_url' => $this->faker->imageUrl(300, 200),
            'tags' => $this->faker->randomElements(['Smooth', 'Soft', 'Elegant', 'Durable', 'Lightweight', 'Warm'], 3),
            'is_active' => true,
        ];
    }
}
