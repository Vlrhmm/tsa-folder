<?php

namespace Database\Seeders;

use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;
use App\Models\Order;
use App\Models\User;
use App\Models\Customization;
use Carbon\Carbon;

class OrderSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $tailors = User::where('user_type', 'tailor')->get();
        $customizations = Customization::all();

        if ($tailors->isEmpty() || $customizations->isEmpty()) {
            $this->command->warn('No tailors or customizations found. Please run UserSeeder and CustomizationSeeder first.');
            return;
        }

        // Define orders for each customization
        $orders = [
            // Alice's Wedding Guest Dress - completed
            [
                'customization_name' => 'Wedding Guest Dress',
                'tailor_email' => 'john@tailor.com',
                'status' => 'completed',
                'quoted_price' => 450.00,
                'agreed_price' => 450.00,
                'notes' => 'Customer was very specific about the design. Delivery completed on time.',
                'due_date' => Carbon::now()->subDays(15)->format('Y-m-d'),
                'completed_at' => Carbon::now()->subDays(20)
            ],
            // Alice's Summer Blouse - in progress
            [
                'customization_name' => 'Summer Blouse',
                'tailor_email' => 'sarah@tailor.com',
                'status' => 'in_progress',
                'quoted_price' => 180.00,
                'agreed_price' => 175.00,
                'notes' => 'Customer requested minor adjustment to neckline. Working on it.',
                'due_date' => Carbon::now()->addDays(7)->format('Y-m-d'),
                'completed_at' => null
            ],
            // Bob's Business Trousers - completed
            [
                'customization_name' => 'Business Trousers',
                'tailor_email' => 'michael@tailor.com',
                'status' => 'completed',
                'quoted_price' => 220.00,
                'agreed_price' => 220.00,
                'notes' => 'Perfect fit. Customer very satisfied.',
                'due_date' => Carbon::now()->subDays(30)->format('Y-m-d'),
                'completed_at' => Carbon::now()->subDays(35)
            ],
            // Carol's Evening Gown - completed
            [
                'customization_name' => 'Evening Gown',
                'tailor_email' => 'emma@tailor.com',
                'status' => 'completed',
                'quoted_price' => 1250.00,
                'agreed_price' => 1200.00,
                'notes' => 'High-end evening gown with intricate details. Customer loved the final product.',
                'due_date' => Carbon::now()->subDays(10)->format('Y-m-d'),
                'completed_at' => Carbon::now()->subDays(12)
            ],
            // Eva's Cocktail Dress - completed
            [
                'customization_name' => 'Cocktail Dress',
                'tailor_email' => 'emma@tailor.com',
                'status' => 'completed',
                'quoted_price' => 550.00,
                'agreed_price' => 550.00,
                'notes' => 'Modern chic design as requested. Completed ahead of schedule.',
                'due_date' => Carbon::now()->subDays(25)->format('Y-m-d'),
                'completed_at' => Carbon::now()->subDays(28)
            ],
            // Eva's Office Skirt - in progress
            [
                'customization_name' => 'Office Skirt',
                'tailor_email' => 'sarah@tailor.com',
                'status' => 'in_progress',
                'quoted_price' => 150.00,
                'agreed_price' => 145.00,
                'notes' => 'Professional pencil skirt. First fitting completed, final adjustments in progress.',
                'due_date' => Carbon::now()->addDays(5)->format('Y-m-d'),
                'completed_at' => null
            ],
            // Frank's Formal Trousers - completed
            [
                'customization_name' => 'Formal Trousers',
                'tailor_email' => 'michael@tailor.com',
                'status' => 'completed',
                'quoted_price' => 280.00,
                'agreed_price' => 280.00,
                'notes' => 'Classic formal trousers. Excellent fit.',
                'due_date' => Carbon::now()->subDays(18)->format('Y-m-d'),
                'completed_at' => Carbon::now()->subDays(20)
            ],
            // Grace's Casual Blouse - completed
            [
                'customization_name' => 'Casual Blouse',
                'tailor_email' => 'sarah@tailor.com',
                'status' => 'completed',
                'quoted_price' => 120.00,
                'agreed_price' => 120.00,
                'notes' => 'Simple and comfortable design. Quick turnaround.',
                'due_date' => Carbon::now()->subDays(40)->format('Y-m-d'),
                'completed_at' => Carbon::now()->subDays(42)
            ],
            // Grace's A-Line Skirt - completed
            [
                'customization_name' => 'A-Line Skirt',
                'tailor_email' => 'david@tailor.com',
                'status' => 'completed',
                'quoted_price' => 160.00,
                'agreed_price' => 155.00,
                'notes' => 'Casual denim skirt. Customer requested slightly shorter length, adjustment made.',
                'due_date' => Carbon::now()->subDays(22)->format('Y-m-d'),
                'completed_at' => Carbon::now()->subDays(24)
            ],
            // Henry's Wedding Trousers - accepted
            [
                'customization_name' => 'Wedding Trousers',
                'tailor_email' => 'john@tailor.com',
                'status' => 'accepted',
                'quoted_price' => 320.00,
                'agreed_price' => 320.00,
                'notes' => 'Wedding trousers. Customer emphasized importance of perfect fit. Starting work next week.',
                'due_date' => Carbon::now()->addDays(14)->format('Y-m-d'),
                'completed_at' => null
            ],
        ];

        foreach ($orders as $orderData) {
            $customization = $customizations->firstWhere('name', $orderData['customization_name']);
            $tailor = $tailors->firstWhere('email', $orderData['tailor_email']);

            if ($customization && $tailor) {
                Order::create([
                    'customer_id' => $customization->user_id,
                    'tailor_id' => $tailor->id,
                    'customization_id' => $customization->id,
                    'status' => $orderData['status'],
                    'quoted_price' => $orderData['quoted_price'],
                    'agreed_price' => $orderData['agreed_price'],
                    'notes' => $orderData['notes'],
                    'due_date' => $orderData['due_date'],
                    'completed_at' => $orderData['completed_at']
                ]);
            }
        }
    }
}
