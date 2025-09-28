<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Support\Facades\Storage;

class CustomizationImage extends Model
{
    public $timestamps = false;

    protected $fillable = [
        'customization_id',
        'original_name',
        'stored_name',
        'file_path',
        'file_size',
        'mime_type',
        'upload_order',
    ];

    protected $appends = ['url'];

    public function customization(): BelongsTo
    {
        return $this->belongsTo(Customization::class);
    }

    public function getUrlAttribute(): string
    {
        // Use custom API route to serve images (bypasses storage security restrictions)
        $pathParts = explode('/', $this->file_path);
        if (count($pathParts) >= 4 && $pathParts[0] === 'customizations') {
            $userId = $pathParts[1];
            $customizationId = $pathParts[2];
            $filename = $pathParts[3];
            return (config('app.asset_url') ?: config('app.url')) . "/api/images/{$userId}/{$customizationId}/{$filename}";
        }

        // Fallback to storage URL if path doesn't match expected format
        $relativePath = Storage::disk('public')->url($this->file_path);
        return $relativePath;
    }

    protected static function boot()
    {
        parent::boot();

        static::deleting(function ($image) {
            Storage::delete($image->file_path);
        });
    }
}
