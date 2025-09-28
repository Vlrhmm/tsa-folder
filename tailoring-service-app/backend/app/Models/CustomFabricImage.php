<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Support\Facades\Storage;

class CustomFabricImage extends Model
{
    use HasFactory;
    public $timestamps = false;
    
    protected $fillable = [
        'user_id',
        'original_name',
        'stored_name',
        'file_path',
        'file_size',
        'mime_type',
    ];

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function getUrlAttribute(): string
    {
        return Storage::disk('public')->url($this->file_path);
    }

    protected static function boot()
    {
        parent::boot();

        static::deleting(function ($image) {
            // Use the public disk and remove the 'public/' prefix from path
            $pathOnPublicDisk = str_replace('public/', '', $image->file_path);
            Storage::disk('public')->delete($pathOnPublicDisk);
        });
    }
}
