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
        Schema::create('customization_images', function (Blueprint $table) {
            $table->id();
            $table->foreignId('customization_id')->constrained()->onDelete('cascade');
            $table->string('original_name');
            $table->string('stored_name');
            $table->string('file_path', 500);
            $table->integer('file_size'); // in bytes
            $table->string('mime_type', 100);
            $table->integer('upload_order')->default(0);
            $table->timestamp('created_at')->useCurrent();
            
            $table->index('customization_id');
            $table->index(['customization_id', 'upload_order']);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('customization_images');
    }
};
