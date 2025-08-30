<?php

namespace Database\Factories;

use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends \Illuminate\Database\Eloquent\Factories\Factory<\App\Models\Customization>
 */
class CustomizationFactory extends Factory
{
    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        $outfitTypes = ['dress', 'blouse', 'skirt', 'trousers'];
        $outfitType = $this->faker->randomElement($outfitTypes);
        
        return [
            'user_id' => \App\Models\User::factory(),
            'name' => $this->faker->words(2, true),
            'outfit_type' => $outfitType,
            'status' => $this->faker->randomElement(['draft', 'in_progress', 'completed']),
            'sleeves' => $outfitType === 'dress' || $outfitType === 'blouse' ? $this->faker->randomElement(['cap', 'long', 'short', 'bell']) : null,
            'neckline' => $outfitType === 'dress' || $outfitType === 'blouse' ? $this->faker->randomElement(['v-neck', 'round', 'sweetheart', 'boat']) : null,
            'corset' => $outfitType === 'dress' ? $this->faker->randomElement(['boned', 'overbust', 'underbust']) : null,
            'color' => $this->faker->hexColor(),
            'measurements' => [
                'bust' => $this->faker->numberBetween(32, 42),
                'waist' => $this->faker->numberBetween(24, 34),
                'hips' => $this->faker->numberBetween(34, 44),
                'length' => $this->faker->numberBetween(50, 70),
            ],
            'fabric_data' => [
                'name' => $this->faker->randomElement(['Silk', 'Cotton', 'Wool', 'Velvet']),
                'description' => $this->faker->sentence(),
                'tags' => $this->faker->randomElements(['Smooth', 'Soft', 'Elegant', 'Durable'], 2),
                'image_link' => $this->faker->imageUrl(),
                'isCustom' => false
            ],
            'notes' => $this->faker->optional()->paragraph(),
        ];
    }
}
