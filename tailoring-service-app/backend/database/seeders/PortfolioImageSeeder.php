<?php

namespace Database\Seeders;

use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;
use App\Models\PortfolioImage;
use App\Models\User;

class PortfolioImageSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $tailors = User::where('user_type', 'tailor')->get();

        if ($tailors->isEmpty()) {
            $this->command->warn('No tailors found. Please run UserSeeder first.');
            return;
        }

        // Portfolio images for each tailor
        $portfolioData = [
            'john@tailor.com' => [
                ['image_path' => 'https://images.unsplash.com/photo-1595777457583-95e059d581b8?w=600', 'title' => 'Custom Wedding Gown', 'order' => 1],
                ['image_path' => 'https://images.unsplash.com/photo-1566174053879-31528523f8ae?w=600', 'title' => 'Bespoke Three-Piece Suit', 'order' => 2],
                ['image_path' => 'https://images.unsplash.com/photo-1594633312681-425c7b97ccd1?w=600', 'title' => 'Formal Evening Dress', 'order' => 3],
                ['image_path' => 'https://images.unsplash.com/photo-1617137968427-85924c800a22?w=600', 'title' => 'Classic Tuxedo', 'order' => 4],
            ],
            'sarah@tailor.com' => [
                ['image_path' => 'https://images.unsplash.com/photo-1551488831-00ddcb6c6bd3?w=600', 'title' => 'Sustainable Business Attire', 'order' => 1],
                ['image_path' => 'https://images.unsplash.com/photo-1583846112607-9f2b8cb70e66?w=600', 'title' => 'Modern Casual Wear', 'order' => 2],
                ['image_path' => 'https://images.unsplash.com/photo-1564859228273-274232fdb516?w=600', 'title' => 'Eco-Friendly Summer Collection', 'order' => 3],
                ['image_path' => 'https://images.unsplash.com/photo-1591047139829-d91aecb6caea?w=600', 'title' => 'Contemporary Office Outfit', 'order' => 4],
            ],
            'michael@tailor.com' => [
                ['image_path' => 'https://images.unsplash.com/photo-1507679799987-c73779587ccf?w=600', 'title' => 'Vintage Suit Restoration', 'order' => 1],
                ['image_path' => 'https://images.unsplash.com/photo-1593030668898-c9eb0c308ea5?w=600', 'title' => 'Classic Double-Breasted Suit', 'order' => 2],
                ['image_path' => 'https://images.unsplash.com/photo-1594938328870-f428b0f3f00d?w=600', 'title' => 'Traditional Formal Wear', 'order' => 3],
                ['image_path' => 'https://images.unsplash.com/photo-1592878904946-b3cd8ae243d0?w=600', 'title' => 'Heritage Style Blazer', 'order' => 4],
            ],
            'emma@tailor.com' => [
                ['image_path' => 'https://images.unsplash.com/photo-1566174053879-31528523f8ae?w=600', 'title' => 'Red Carpet Gown', 'order' => 1],
                ['image_path' => 'https://images.unsplash.com/photo-1594633312681-425c7b97ccd1?w=600', 'title' => 'Luxury Evening Dress', 'order' => 2],
                ['image_path' => 'https://images.unsplash.com/photo-1515372039744-b8f02a3ae446?w=600', 'title' => 'Haute Couture Creation', 'order' => 3],
                ['image_path' => 'https://images.unsplash.com/photo-1539008835657-9e8e9680c956?w=600', 'title' => 'Celebrity Event Attire', 'order' => 4],
            ],
            'david@tailor.com' => [
                ['image_path' => 'https://images.unsplash.com/photo-1551028719-00167b16eac5?w=600', 'title' => 'Custom Denim Jacket', 'order' => 1],
                ['image_path' => 'https://images.unsplash.com/photo-1551488831-00ddcb6c6bd3?w=600', 'title' => 'Urban Streetwear', 'order' => 2],
                ['image_path' => 'https://images.unsplash.com/photo-1525457136159-8878648a7ad0?w=600', 'title' => 'Leather Jacket Custom', 'order' => 3],
                ['image_path' => 'https://images.unsplash.com/photo-1622445275463-afa2ab738c34?w=600', 'title' => 'Modern Casual Outfit', 'order' => 4],
            ],
        ];

        foreach ($portfolioData as $tailorEmail => $images) {
            $tailor = $tailors->firstWhere('email', $tailorEmail);

            if ($tailor) {
                foreach ($images as $imageData) {
                    PortfolioImage::create([
                        'user_id' => $tailor->id,
                        'image_path' => $imageData['image_path'],
                        'title' => $imageData['title'],
                        'order' => $imageData['order']
                    ]);
                }
            }
        }
    }
}
