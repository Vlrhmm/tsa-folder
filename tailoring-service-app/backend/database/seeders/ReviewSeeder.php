<?php

namespace Database\Seeders;

use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;
use App\Models\Review;
use App\Models\Order;
use App\Models\Customization;

class ReviewSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        // Get all completed orders
        $completedOrders = Order::where('status', 'completed')->get();

        if ($completedOrders->isEmpty()) {
            $this->command->warn('No completed orders found. Please run OrderSeeder first.');
            return;
        }

        // Define reviews for completed orders
        $reviews = [
            [
                'customization_name' => 'Wedding Guest Dress',
                'rating' => 5,
                'review_text' => 'Absolutely stunning dress! John did an amazing job bringing my vision to life. The fit was perfect and I received so many compliments at the wedding. Highly recommend Elite Custom Tailoring!'
            ],
            [
                'customization_name' => 'Business Trousers',
                'rating' => 5,
                'review_text' => 'Perfect fit and excellent craftsmanship. Michael really knows his stuff when it comes to classic tailoring. The trousers look professional and feel comfortable. Will definitely be back for more!'
            ],
            [
                'customization_name' => 'Evening Gown',
                'rating' => 5,
                'review_text' => 'Emma is a true artist! The evening gown was beyond my expectations. The attention to detail and the quality of work is exceptional. Worth every penny. I felt like a celebrity at the gala event!'
            ],
            [
                'customization_name' => 'Cocktail Dress',
                'rating' => 5,
                'review_text' => 'Modern, chic, and beautifully executed! Emma understood exactly what I wanted and delivered ahead of schedule. The dress fit like a glove and the design was stunning. Love Luxe Atelier!'
            ],
            [
                'customization_name' => 'Formal Trousers',
                'rating' => 4,
                'review_text' => 'Very good quality work. The trousers are well-made and fit nicely. Michael was professional throughout the process. Only minor issue was a small delay, but overall very satisfied.'
            ],
            [
                'customization_name' => 'Casual Blouse',
                'rating' => 5,
                'review_text' => 'Great experience with Sarah! The blouse is exactly what I needed - comfortable, stylish, and perfect for everyday wear. Quick turnaround and reasonable pricing. Highly recommend Modern Stitch Studio!'
            ],
            [
                'customization_name' => 'A-Line Skirt',
                'rating' => 4,
                'review_text' => 'Nice casual skirt. David was accommodating with my request to shorten the length. The denim quality is great. Would have given 5 stars if the initial fitting was more accurate, but happy with the final result.'
            ],
        ];

        foreach ($reviews as $reviewData) {
            $customization = Customization::where('name', $reviewData['customization_name'])->first();

            if ($customization) {
                $order = $completedOrders->firstWhere('customization_id', $customization->id);

                if ($order) {
                    Review::updateOrCreate(
                        ['order_id' => $order->id], // Find by order_id
                        [
                            'user_id' => $order->customer_id,
                            'tailor_id' => $order->tailor_id,
                            'rating' => $reviewData['rating'],
                            'review_text' => $reviewData['review_text']
                        ]
                    );
                }
            }
        }

        // Update tailor ratings and review counts based on reviews
        $this->updateTailorRatings();
    }

    /**
     * Update tailor rating and review_count fields based on their reviews
     */
    private function updateTailorRatings(): void
    {
        $tailors = \App\Models\User::where('user_type', 'tailor')->get();

        foreach ($tailors as $tailor) {
            $averageRating = $tailor->receivedReviews()->avg('rating');
            $reviewCount = $tailor->receivedReviews()->count();

            $tailor->update([
                'rating' => $averageRating ? round($averageRating, 2) : null,
                'review_count' => $reviewCount
            ]);
        }

        $this->command->info('Updated ratings for ' . $tailors->count() . ' tailors');
    }
}
