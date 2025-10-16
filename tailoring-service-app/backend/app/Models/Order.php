<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasOne;

class Order extends Model
{
    use HasFactory;

    protected $fillable = [
        'customer_id',
        'tailor_id',
        'customization_id',
        'status',
        'quoted_price',
        'agreed_price',
        'notes',
        'due_date',
        'completed_at',
    ];

    protected $casts = [
        'quoted_price' => 'decimal:2',
        'agreed_price' => 'decimal:2',
        'due_date' => 'date',
        'completed_at' => 'datetime',
    ];

    public function customer(): BelongsTo
    {
        return $this->belongsTo(User::class, 'customer_id');
    }

    public function tailor(): BelongsTo
    {
        return $this->belongsTo(User::class, 'tailor_id');
    }

    public function customization(): BelongsTo
    {
        return $this->belongsTo(Customization::class);
    }

    public function review(): HasOne
    {
        return $this->hasOne(Review::class);
    }
}
