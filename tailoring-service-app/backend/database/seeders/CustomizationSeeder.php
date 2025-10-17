<?php

namespace Database\Seeders;

use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;
use App\Models\Customization;
use App\Models\User;
use App\Models\Fabric;

class CustomizationSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $customers = User::where('user_type', 'customer')->get();
        $fabrics = Fabric::all();

        if ($customers->isEmpty() || $fabrics->isEmpty()) {
            $this->command->warn('No customers or fabrics found. Please run UserSeeder and FabricSeeder first.');
            return;
        }

        $customizations = [
            // Alice's customizations
            [
                'user_id' => $customers->where('email', 'alice@customer.com')->first()?->id,
                'name' => 'Wedding Guest Dress',
                'outfit_type' => 'dress',
                'status' => 'completed',
                'sleeves' => 'short',
                'neckline' => 'round',
                'corset' => 'no',
                'color' => '#FF69B4',
                'measurements' => json_encode([
                    'bust' => '36',
                    'waist' => '28',
                    'hips' => '38',
                    'length' => '42'
                ]),
                'fabric_data' => json_encode($fabrics->where('name', 'Silk')->first()),
                'notes' => 'Need this for my friend\'s wedding in June. Prefer light pink color.'
            ],
            [
                'user_id' => $customers->where('email', 'alice@customer.com')->first()?->id,
                'name' => 'Summer Blouse',
                'outfit_type' => 'blouse',
                'status' => 'in_progress',
                'sleeves' => 'sleeveless',
                'neckline' => 'v-neck',
                'corset' => null,
                'color' => '#87CEEB',
                'measurements' => json_encode([
                    'bust' => '36',
                    'waist' => '28',
                    'shoulder' => '15',
                    'length' => '24'
                ]),
                'fabric_data' => json_encode($fabrics->where('name', 'Jersey')->first()),
                'notes' => 'Casual summer wear, breathable fabric preferred.'
            ],
            // Bob's customizations
            [
                'user_id' => $customers->where('email', 'bob@customer.com')->first()?->id,
                'name' => 'Business Trousers',
                'outfit_type' => 'trousers',
                'status' => 'completed',
                'sleeves' => null,
                'neckline' => null,
                'corset' => null,
                'color' => '#2F4F4F',
                'measurements' => json_encode([
                    'waist' => '34',
                    'inseam' => '32',
                    'hips' => '40',
                    'thigh' => '24'
                ]),
                'fabric_data' => json_encode($fabrics->where('name', 'Wool')->first()),
                'notes' => 'For office wear, need professional look.'
            ],
            // Carol's customizations
            [
                'user_id' => $customers->where('email', 'carol@customer.com')->first()?->id,
                'name' => 'Evening Gown',
                'outfit_type' => 'dress',
                'status' => 'completed',
                'sleeves' => 'long',
                'neckline' => 'sweetheart',
                'corset' => 'yes',
                'color' => '#8B008B',
                'measurements' => json_encode([
                    'bust' => '34',
                    'waist' => '26',
                    'hips' => '36',
                    'length' => '60'
                ]),
                'fabric_data' => json_encode($fabrics->where('name', 'Velvet')->first()),
                'notes' => 'For charity gala event. Need elegant and sophisticated design.'
            ],
            // Daniel's customizations
            [
                'user_id' => $customers->where('email', 'daniel@customer.com')->first()?->id,
                'name' => 'Casual Trousers',
                'outfit_type' => 'trousers',
                'status' => 'draft',
                'sleeves' => null,
                'neckline' => null,
                'corset' => null,
                'color' => '#4169E1',
                'measurements' => json_encode([
                    'waist' => '32',
                    'inseam' => '30',
                    'hips' => '38',
                    'thigh' => '22'
                ]),
                'fabric_data' => json_encode($fabrics->where('name', 'Denim')->first()),
                'notes' => 'Comfortable fit for weekend wear.'
            ],
            // Eva's customizations
            [
                'user_id' => $customers->where('email', 'eva@customer.com')->first()?->id,
                'name' => 'Cocktail Dress',
                'outfit_type' => 'dress',
                'status' => 'completed',
                'sleeves' => 'sleeveless',
                'neckline' => 'halter',
                'corset' => 'yes',
                'color' => '#FF1493',
                'measurements' => json_encode([
                    'bust' => '32',
                    'waist' => '24',
                    'hips' => '34',
                    'length' => '38'
                ]),
                'fabric_data' => json_encode($fabrics->where('name', 'Satin')->first()),
                'notes' => 'For cocktail party, want modern and chic design.'
            ],
            [
                'user_id' => $customers->where('email', 'eva@customer.com')->first()?->id,
                'name' => 'Office Skirt',
                'outfit_type' => 'skirt',
                'status' => 'in_progress',
                'sleeves' => null,
                'neckline' => null,
                'corset' => null,
                'color' => '#000000',
                'measurements' => json_encode([
                    'waist' => '24',
                    'hips' => '34',
                    'length' => '24'
                ]),
                'fabric_data' => json_encode($fabrics->where('name', 'Wool')->first()),
                'notes' => 'Professional pencil skirt for work.'
            ],
            // Frank's customization
            [
                'user_id' => $customers->where('email', 'frank@customer.com')->first()?->id,
                'name' => 'Formal Trousers',
                'outfit_type' => 'trousers',
                'status' => 'completed',
                'sleeves' => null,
                'neckline' => null,
                'corset' => null,
                'color' => '#000000',
                'measurements' => json_encode([
                    'waist' => '36',
                    'inseam' => '34',
                    'hips' => '42',
                    'thigh' => '26'
                ]),
                'fabric_data' => json_encode($fabrics->where('name', 'Wool')->first()),
                'notes' => 'Need for formal events and business meetings.'
            ],
            // Grace's customizations
            [
                'user_id' => $customers->where('email', 'grace@customer.com')->first()?->id,
                'name' => 'Casual Blouse',
                'outfit_type' => 'blouse',
                'status' => 'completed',
                'sleeves' => 'short',
                'neckline' => 'round',
                'corset' => null,
                'color' => '#FFB6C1',
                'measurements' => json_encode([
                    'bust' => '34',
                    'waist' => '28',
                    'shoulder' => '14',
                    'length' => '22'
                ]),
                'fabric_data' => json_encode($fabrics->where('name', 'Jersey')->first()),
                'notes' => 'Light and comfortable for everyday wear.'
            ],
            [
                'user_id' => $customers->where('email', 'grace@customer.com')->first()?->id,
                'name' => 'A-Line Skirt',
                'outfit_type' => 'skirt',
                'status' => 'completed',
                'sleeves' => null,
                'neckline' => null,
                'corset' => null,
                'color' => '#8B4513',
                'measurements' => json_encode([
                    'waist' => '28',
                    'hips' => '36',
                    'length' => '26'
                ]),
                'fabric_data' => json_encode($fabrics->where('name', 'Denim')->first()),
                'notes' => 'Casual skirt for daily use.'
            ],
            // Henry's customizations
            [
                'user_id' => $customers->where('email', 'henry@customer.com')->first()?->id,
                'name' => 'Wedding Trousers',
                'outfit_type' => 'trousers',
                'status' => 'in_progress',
                'sleeves' => null,
                'neckline' => null,
                'corset' => null,
                'color' => '#2F4F4F',
                'measurements' => json_encode([
                    'waist' => '33',
                    'inseam' => '31',
                    'hips' => '39',
                    'thigh' => '23'
                ]),
                'fabric_data' => json_encode($fabrics->where('name', 'Wool')->first()),
                'notes' => 'For my wedding ceremony. Need perfect fit!'
            ],
            [
                'user_id' => $customers->where('email', 'henry@customer.com')->first()?->id,
                'name' => 'Casual Shirt (Pattern)',
                'outfit_type' => 'blouse',
                'status' => 'draft',
                'sleeves' => 'long',
                'neckline' => 'collar',
                'corset' => null,
                'color' => '#4682B4',
                'measurements' => json_encode([
                    'bust' => '40',
                    'waist' => '33',
                    'shoulder' => '18',
                    'length' => '28'
                ]),
                'fabric_data' => json_encode($fabrics->where('name', 'Denim')->first()),
                'notes' => 'Exploring options for casual denim shirt.'
            ],
        ];

        foreach ($customizations as $customizationData) {
            if ($customizationData['user_id']) {
                Customization::create($customizationData);
            }
        }
    }
}
