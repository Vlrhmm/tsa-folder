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

    public function customization(): BelongsTo
    {
        return $this->belongsTo(Customization::class);
    }

    public function getUrlAttribute(): string
    {
        return Storage::url($this->file_path);
    }

    protected static function boot()
    {
        parent::boot();

        static::deleting(function ($image) {
            Storage::delete($image->file_path);
        });
    }
}
