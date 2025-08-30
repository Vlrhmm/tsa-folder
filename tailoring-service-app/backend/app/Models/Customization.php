<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Customization extends Model
{
    use HasFactory;
    protected $fillable = [
        'user_id',
        'name',
        'outfit_type',
        'status',
        'sleeves',
        'neckline',
        'corset',
        'color',
        'measurements',
        'fabric_data',
        'notes',
    ];

    protected $casts = [
        'measurements' => 'array',
        'fabric_data' => 'array',
    ];

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function images(): HasMany
    {
        return $this->hasMany(CustomizationImage::class)->orderBy('upload_order');
    }
}
