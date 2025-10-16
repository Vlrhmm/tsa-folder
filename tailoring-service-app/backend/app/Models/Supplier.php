<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Supplier extends Model
{
    use HasFactory;

    protected $fillable = [
        'tailor_id',
        'name',
        'contact_person',
        'email',
        'phone',
        'address',
        'notes',
        'website',
    ];

    /**
     * Get the tailor that owns this supplier.
     */
    public function tailor(): BelongsTo
    {
        return $this->belongsTo(User::class, 'tailor_id');
    }

    /**
     * Get the fabrics from this supplier.
     */
    public function fabrics(): HasMany
    {
        return $this->hasMany(Fabric::class);
    }
}
