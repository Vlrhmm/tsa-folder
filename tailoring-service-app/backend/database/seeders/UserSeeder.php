<?php

namespace Database\Seeders;

use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;
use App\Models\User;
use Illuminate\Support\Facades\Hash;

class UserSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        // Create tailors with complete profiles
        $tailors = [
            [
                'name' => 'John Taylor',
                'email' => 'john@tailor.com',
                'password' => Hash::make('password123'),
                'user_type' => 'tailor',
                'business_name' => 'Elite Custom Tailoring',
                'bio' => 'Award-winning tailor with over 20 years of experience in bespoke suits and custom dresses. Specializing in wedding gowns and formal wear.',
                'location' => 'New York, NY',
                'address' => '123 Fashion Avenue, New York, NY 10001',
                'contact_phone' => '+1 (212) 555-0123',
                'business_hours' => json_encode([
                    'monday' => '9:00 AM - 6:00 PM',
                    'tuesday' => '9:00 AM - 6:00 PM',
                    'wednesday' => '9:00 AM - 6:00 PM',
                    'thursday' => '9:00 AM - 7:00 PM',
                    'friday' => '9:00 AM - 7:00 PM',
                    'saturday' => '10:00 AM - 4:00 PM',
                    'sunday' => 'Closed'
                ]),
                'years_of_experience' => 20,
                'tags' => json_encode(['Wedding Gowns', 'Formal Wear', 'Bespoke Suits', 'Alterations']),
                'rating' => null, // Will be calculated from reviews
                'review_count' => null,
                'profile_image' => 'https://i.pravatar.cc/300?img=12'
            ],
            [
                'name' => 'Sarah Chen',
                'email' => 'sarah@tailor.com',
                'password' => Hash::make('password123'),
                'user_type' => 'tailor',
                'business_name' => 'Modern Stitch Studio',
                'bio' => 'Contemporary fashion designer specializing in modern casual wear and business attire. Known for sustainable fabrics and eco-friendly practices.',
                'location' => 'San Francisco, CA',
                'address' => '456 Market Street, San Francisco, CA 94102',
                'contact_phone' => '+1 (415) 555-0198',
                'business_hours' => json_encode([
                    'monday' => '10:00 AM - 7:00 PM',
                    'tuesday' => '10:00 AM - 7:00 PM',
                    'wednesday' => '10:00 AM - 7:00 PM',
                    'thursday' => '10:00 AM - 7:00 PM',
                    'friday' => '10:00 AM - 8:00 PM',
                    'saturday' => '11:00 AM - 5:00 PM',
                    'sunday' => 'Closed'
                ]),
                'years_of_experience' => 12,
                'tags' => json_encode(['Casual Wear', 'Business Attire', 'Sustainable Fashion', 'Modern Design']),
                'rating' => null,
                'review_count' => null,
                'profile_image' => 'https://i.pravatar.cc/300?img=47'
            ],
            [
                'name' => 'Michael Rodriguez',
                'email' => 'michael@tailor.com',
                'password' => Hash::make('password123'),
                'user_type' => 'tailor',
                'business_name' => 'Classic Couture',
                'bio' => 'Third-generation tailor bringing traditional craftsmanship to modern designs. Expert in vintage restoration and classic styling.',
                'location' => 'Chicago, IL',
                'address' => '789 Michigan Avenue, Chicago, IL 60611',
                'contact_phone' => '+1 (312) 555-0276',
                'business_hours' => json_encode([
                    'monday' => 'Closed',
                    'tuesday' => '9:00 AM - 5:00 PM',
                    'wednesday' => '9:00 AM - 5:00 PM',
                    'thursday' => '9:00 AM - 5:00 PM',
                    'friday' => '9:00 AM - 6:00 PM',
                    'saturday' => '10:00 AM - 3:00 PM',
                    'sunday' => 'Closed'
                ]),
                'years_of_experience' => 25,
                'tags' => json_encode(['Vintage Restoration', 'Classic Suits', 'Traditional Tailoring', 'Formalwear']),
                'rating' => null,
                'review_count' => null,
                'profile_image' => 'https://i.pravatar.cc/300?img=33'
            ],
            [
                'name' => 'Emma Wilson',
                'email' => 'emma@tailor.com',
                'password' => Hash::make('password123'),
                'user_type' => 'tailor',
                'business_name' => 'Luxe Atelier',
                'bio' => 'High-end fashion atelier specializing in evening wear, cocktail dresses, and red carpet gowns. Featured in Vogue and Harper\'s Bazaar.',
                'location' => 'Los Angeles, CA',
                'address' => '321 Rodeo Drive, Beverly Hills, CA 90210',
                'contact_phone' => '+1 (310) 555-0445',
                'business_hours' => json_encode([
                    'monday' => 'By Appointment',
                    'tuesday' => '10:00 AM - 6:00 PM',
                    'wednesday' => '10:00 AM - 6:00 PM',
                    'thursday' => '10:00 AM - 6:00 PM',
                    'friday' => '10:00 AM - 6:00 PM',
                    'saturday' => '11:00 AM - 4:00 PM',
                    'sunday' => 'By Appointment'
                ]),
                'years_of_experience' => 15,
                'tags' => json_encode(['Evening Wear', 'Red Carpet', 'Luxury Fashion', 'Celebrity Clients']),
                'rating' => null,
                'review_count' => null,
                'profile_image' => 'https://i.pravatar.cc/300?img=48'
            ],
            [
                'name' => 'David Kim',
                'email' => 'david@tailor.com',
                'password' => Hash::make('password123'),
                'user_type' => 'tailor',
                'business_name' => 'Urban Threads',
                'bio' => 'Contemporary tailor focusing on streetwear customization and modern casual pieces. Expert in denim and leather work.',
                'location' => 'Austin, TX',
                'address' => '555 South Congress Ave, Austin, TX 78704',
                'contact_phone' => '+1 (512) 555-0891',
                'business_hours' => json_encode([
                    'monday' => '11:00 AM - 7:00 PM',
                    'tuesday' => '11:00 AM - 7:00 PM',
                    'wednesday' => '11:00 AM - 7:00 PM',
                    'thursday' => '11:00 AM - 8:00 PM',
                    'friday' => '11:00 AM - 8:00 PM',
                    'saturday' => '12:00 PM - 6:00 PM',
                    'sunday' => 'Closed'
                ]),
                'years_of_experience' => 8,
                'tags' => json_encode(['Streetwear', 'Denim', 'Leather Work', 'Custom Jackets']),
                'rating' => null,
                'review_count' => null,
                'profile_image' => 'https://i.pravatar.cc/300?img=51'
            ],
        ];

        // Create customers
        $customers = [
            [
                'name' => 'Alice Customer',
                'email' => 'alice@customer.com',
                'password' => Hash::make('password123'),
                'user_type' => 'customer',
            ],
            [
                'name' => 'Bob Smith',
                'email' => 'bob@customer.com',
                'password' => Hash::make('password123'),
                'user_type' => 'customer',
            ],
            [
                'name' => 'Carol Martinez',
                'email' => 'carol@customer.com',
                'password' => Hash::make('password123'),
                'user_type' => 'customer',
            ],
            [
                'name' => 'Daniel Brown',
                'email' => 'daniel@customer.com',
                'password' => Hash::make('password123'),
                'user_type' => 'customer',
            ],
            [
                'name' => 'Eva Thompson',
                'email' => 'eva@customer.com',
                'password' => Hash::make('password123'),
                'user_type' => 'customer',
            ],
            [
                'name' => 'Frank Johnson',
                'email' => 'frank@customer.com',
                'password' => Hash::make('password123'),
                'user_type' => 'customer',
            ],
            [
                'name' => 'Grace Lee',
                'email' => 'grace@customer.com',
                'password' => Hash::make('password123'),
                'user_type' => 'customer',
            ],
            [
                'name' => 'Henry Davis',
                'email' => 'henry@customer.com',
                'password' => Hash::make('password123'),
                'user_type' => 'customer',
            ],
        ];

        // Seed tailors
        foreach ($tailors as $tailorData) {
            User::updateOrCreate(
                ['email' => $tailorData['email']],
                $tailorData
            );
        }

        // Seed customers
        foreach ($customers as $customerData) {
            User::updateOrCreate(
                ['email' => $customerData['email']],
                $customerData
            );
        }
    }
}
