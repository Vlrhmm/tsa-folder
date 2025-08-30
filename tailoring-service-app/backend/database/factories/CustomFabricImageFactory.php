<?php

namespace Database\Factories;

use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends \Illuminate\Database\Eloquent\Factories\Factory<\App\Models\CustomFabricImage>
 */
class CustomFabricImageFactory extends Factory
{
    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        $fileName = $this->faker->word() . '.jpg';
        
        return [
            'user_id' => \App\Models\User::factory(),
            'original_name' => $fileName,
            'stored_name' => 'fabric_' . $this->faker->uuid() . '.jpg',
            'file_path' => 'public/custom-fabrics/1/' . $fileName,
            'file_size' => $this->faker->numberBetween(100000, 5000000), // 100KB to 5MB
            'mime_type' => 'image/jpeg',
        ];
    }
}
