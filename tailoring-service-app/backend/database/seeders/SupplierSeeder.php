<?php

namespace Database\Seeders;

use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;
use App\Models\Supplier;
use App\Models\User;

class SupplierSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        // Get all tailors
        $tailors = User::where('user_type', 'tailor')->get();

        // Common suppliers for all tailors
        $commonSuppliers = [
            ['name' => 'Premium Fabrics Inc', 'contact_person' => 'Robert Wilson', 'email' => 'robert@premiumfabrics.com', 'phone' => '+1 (800) 555-0101', 'address' => '100 Textile Way, New York, NY 10005', 'website' => 'https://premiumfabrics.com', 'notes' => 'High-quality silk and velvet supplier. Minimum order: $500'],
            ['name' => 'Global Textiles Supply', 'contact_person' => 'Maria Garcia', 'email' => 'maria@globaltextiles.com', 'phone' => '+1 (800) 555-0202', 'address' => '250 Commerce Blvd, Los Angeles, CA 90012', 'website' => 'https://globaltextiles.com', 'notes' => 'Wide variety of cotton and linen. Fast delivery.'],
            ['name' => 'Luxury Materials Co', 'contact_person' => 'James Anderson', 'email' => 'james@luxurymaterials.com', 'phone' => '+1 (800) 555-0303', 'address' => '75 Fashion District, San Francisco, CA 94103', 'website' => 'https://luxurymaterials.com', 'notes' => 'Specialty fabrics including cashmere and fine wool'],
        ];

        // Specialty suppliers for specific tailors
        $specialtySuppliers = [
            ['name' => 'Eco-Friendly Fabrics', 'contact_person' => 'Sarah Green', 'email' => 'sarah@ecofabrics.com', 'phone' => '+1 (800) 555-0404', 'address' => '320 Sustainable Way, Portland, OR 97201', 'website' => 'https://ecofabrics.com', 'notes' => 'Organic cotton, bamboo, and recycled materials'],
            ['name' => 'Vintage Textile Warehouse', 'contact_person' => 'Charles Brooks', 'email' => 'charles@vintagetextile.com', 'phone' => '+1 (800) 555-0505', 'address' => '450 Heritage Lane, Boston, MA 02101', 'website' => 'https://vintagetextile.com', 'notes' => 'Hard-to-find vintage and period fabrics'],
            ['name' => 'Modern Denim Depot', 'contact_person' => 'Mike Rodriguez', 'email' => 'mike@denimdepot.com', 'phone' => '+1 (800) 555-0606', 'address' => '555 Industrial Pkwy, Austin, TX 78701', 'website' => 'https://denimdepot.com', 'notes' => 'Premium denim and workwear materials'],
            ['name' => 'Couture Collections', 'contact_person' => 'Isabella Martinez', 'email' => 'isabella@couturecollections.com', 'phone' => '+1 (800) 555-0707', 'address' => '88 Luxury Ave, Beverly Hills, CA 90211', 'website' => 'https://couturecollections.com', 'notes' => 'High-end evening wear fabrics. By appointment only.'],
            ['name' => 'Button & Trim Wholesale', 'contact_person' => 'Tom Harris', 'email' => 'tom@buttontrim.com', 'phone' => '+1 (800) 555-0808', 'address' => '200 Notions Street, Chicago, IL 60601', 'website' => 'https://buttontrim.com', 'notes' => 'Buttons, zippers, and finishing supplies'],
        ];

        foreach ($tailors as $tailor) {
            // Add 2-3 common suppliers to each tailor
            $selectedCommon = collect($commonSuppliers)->random(rand(2, 3));
            foreach ($selectedCommon as $supplier) {
                Supplier::updateOrCreate(
                    [
                        'tailor_id' => $tailor->id,
                        'name' => $supplier['name']
                    ],
                    array_merge(['tailor_id' => $tailor->id], $supplier)
                );
            }

            // Add 1-2 specialty suppliers based on tailor's specialty
            $specialtyCount = rand(1, 2);
            $selectedSpecialty = collect($specialtySuppliers)->random($specialtyCount);
            foreach ($selectedSpecialty as $supplier) {
                Supplier::updateOrCreate(
                    [
                        'tailor_id' => $tailor->id,
                        'name' => $supplier['name']
                    ],
                    array_merge(['tailor_id' => $tailor->id], $supplier)
                );
            }
        }
    }
}
