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
        // Create test users (migrated from mockAuth.js)
        $users = [
            [
                'name' => 'John Taylor',
                'email' => 'john@tailor.com',
                'password' => Hash::make('password123'),
                'user_type' => 'tailor',
            ],
            [
                'name' => 'Alice Customer',
                'email' => 'alice@customer.com',
                'password' => Hash::make('password123'),
                'user_type' => 'customer',
            ],
            [
                'name' => 'Bob Smith',
                'email' => 'bob@example.com',
                'password' => Hash::make('password123'),
                'user_type' => 'customer',
            ],
        ];

        foreach ($users as $userData) {
            User::updateOrCreate(
                ['email' => $userData['email']], // Find by email
                $userData // Update or create with this data
            );
        }
    }
}
