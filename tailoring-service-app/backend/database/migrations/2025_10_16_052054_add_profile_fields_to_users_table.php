<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::table('users', function (Blueprint $table) {
            // Business information
            $table->string('business_name')->nullable()->after('user_type');
            $table->text('bio')->nullable()->after('business_name');
            $table->string('location')->nullable()->after('bio');
            $table->text('address')->nullable()->after('location');
            $table->string('contact_phone')->nullable()->after('address');

            // Business hours (JSON: {"monday": "9-5", "tuesday": "9-5", ...})
            $table->json('business_hours')->nullable()->after('contact_phone');

            // Experience and specialties
            $table->integer('years_of_experience')->default(0)->after('business_hours');
            $table->json('tags')->nullable()->after('years_of_experience');

            // Rating system (populated by reviews in Phase 3)
            $table->decimal('rating', 3, 2)->default(0.00)->after('tags');
            $table->integer('review_count')->default(0)->after('rating');

            // Profile image
            $table->string('profile_image')->nullable()->after('review_count');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->dropColumn([
                'business_name',
                'bio',
                'location',
                'address',
                'contact_phone',
                'business_hours',
                'years_of_experience',
                'tags',
                'rating',
                'review_count',
                'profile_image'
            ]);
        });
    }
};
