<?php

namespace Database\Seeders;

use App\Models\User;
// use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    /**
     * Seed the application's database.
     *
     * Seeders are run in this specific order to maintain referential integrity:
     * 1. UserSeeder - Creates tailors and customers
     * 2. FabricSeeder - Creates fabric catalog
     * 3. SupplierSeeder - Links suppliers to tailors
     * 4. PortfolioImageSeeder - Adds portfolio images for tailors
     * 5. CustomizationSeeder - Creates customer design customizations
     * 6. OrderSeeder - Links customizations to tailors via orders
     * 7. ReviewSeeder - Adds reviews for completed orders
     */
    public function run(): void
    {
        $this->call([
            UserSeeder::class,
            FabricSeeder::class,
            SupplierSeeder::class,
            PortfolioImageSeeder::class,
            CustomizationSeeder::class,
            OrderSeeder::class,
            ReviewSeeder::class,
        ]);

        $this->command->info('');
        $this->command->info('✓ Database seeded successfully with demo data!');
        $this->command->info('');
        $this->command->info('Test Accounts:');
        $this->command->info('─────────────────────────────────────────────');
        $this->command->info('Tailors:');
        $this->command->info('  • john@tailor.com (Elite Custom Tailoring)');
        $this->command->info('  • sarah@tailor.com (Modern Stitch Studio)');
        $this->command->info('  • michael@tailor.com (Classic Couture)');
        $this->command->info('  • emma@tailor.com (Luxe Atelier)');
        $this->command->info('  • david@tailor.com (Urban Threads)');
        $this->command->info('');
        $this->command->info('Customers:');
        $this->command->info('  • alice@customer.com');
        $this->command->info('  • bob@customer.com');
        $this->command->info('  • carol@customer.com');
        $this->command->info('  • eva@customer.com');
        $this->command->info('  • grace@customer.com');
        $this->command->info('  • henry@customer.com');
        $this->command->info('');
        $this->command->info('All passwords: password123');
        $this->command->info('─────────────────────────────────────────────');
    }
}
