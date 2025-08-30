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
        Schema::create('customizations', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained()->onDelete('cascade');
            $table->string('name');
            $table->enum('outfit_type', ['dress', 'blouse', 'skirt', 'trousers']);
            $table->enum('status', ['draft', 'in_progress', 'completed'])->default('draft');
            
            // Style options (nullable for conditional fields)
            $table->string('sleeves', 50)->nullable();
            $table->string('neckline', 50)->nullable();
            $table->string('corset', 50)->nullable();
            $table->string('color', 7); // hex color
            
            // JSON fields for complex data
            $table->json('measurements');
            $table->json('fabric_data'); // Store fabric object
            $table->text('notes')->nullable();
            
            $table->timestamps();
            
            $table->index(['user_id', 'status']);
            $table->index('outfit_type');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('customizations');
    }
};
