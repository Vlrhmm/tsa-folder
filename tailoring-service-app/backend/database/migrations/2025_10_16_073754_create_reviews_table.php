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
        Schema::create('reviews', function (Blueprint $table) {
            $table->id();
            $table->foreignId('order_id')->constrained()->onDelete('cascade');
            $table->foreignId('user_id')->constrained()->onDelete('cascade'); // Customer who wrote the review
            $table->foreignId('tailor_id')->constrained('users')->onDelete('cascade'); // Tailor being reviewed
            $table->tinyInteger('rating')->unsigned(); // 1-5 stars
            $table->text('review_text')->nullable();
            $table->timestamps();

            // Constraints
            $table->unique('order_id'); // One review per order
            $table->index('tailor_id'); // For fast aggregation queries
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('reviews');
    }
};
