<?php

namespace App\Models;

// use Illuminate\Contracts\Auth\MustVerifyEmail;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use Tymon\JWTAuth\Contracts\JWTSubject;

class User extends Authenticatable implements JWTSubject
{
    /** @use HasFactory<\Database\Factories\UserFactory> */
    use HasFactory, Notifiable;

    /**
     * The attributes that are mass assignable.
     *
     * @var list<string>
     */
    protected $fillable = [
        'name',
        'email',
        'password',
        'user_type',
        'business_name',
        'bio',
        'location',
        'address',
        'contact_phone',
        'business_hours',
        'years_of_experience',
        'tags',
        'profile_image',
    ];

    /**
     * The attributes that should be hidden for serialization.
     *
     * @var list<string>
     */
    protected $hidden = [
        'password',
        'remember_token',
    ];

    /**
     * The accessors to append to the model's array form.
     *
     * @var array
     */
    protected $appends = [
        'profile_image_url',
    ];

    /**
     * The attributes that should be cast.
     *
     * @var array<string, string>
     */
    protected $casts = [
        'email_verified_at' => 'datetime',
        'password' => 'hashed',
        'business_hours' => 'array',
        'tags' => 'array',
        'rating' => 'decimal:2',
    ];

    /**
     * Get the identifier that will be stored in the subject claim of the JWT.
     *
     * @return mixed
     */
    public function getJWTIdentifier()
    {
        return $this->getKey();
    }

    /**
     * Return a key value array, containing any custom claims to be added to the JWT.
     *
     * @return array
     */
    public function getJWTCustomClaims()
    {
        return [
            'user_type' => $this->user_type,
            'name' => $this->name,
            'email' => $this->email
        ];
    }

    public function customizations(): HasMany
    {
        return $this->hasMany(Customization::class);
    }

    public function customFabricImages(): HasMany
    {
        return $this->hasMany(CustomFabricImage::class);
    }

    public function ordersAsTailor(): HasMany
    {
        return $this->hasMany(Order::class, 'tailor_id');
    }

    public function ordersAsCustomer(): HasMany
    {
        return $this->hasMany(Order::class, 'customer_id');
    }

    public function customerNotes(): HasMany
    {
        return $this->hasMany(CustomerNote::class, 'tailor_id');
    }

    public function tailorNotes(): HasMany
    {
        return $this->hasMany(CustomerNote::class, 'customer_id');
    }

    public function suppliers(): HasMany
    {
        return $this->hasMany(Supplier::class, 'tailor_id');
    }

    public function portfolioImages(): HasMany
    {
        return $this->hasMany(PortfolioImage::class)->orderBy('order');
    }

    /**
     * Get reviews received by this tailor.
     */
    public function receivedReviews(): HasMany
    {
        return $this->hasMany(Review::class, 'tailor_id');
    }

    /**
     * Get reviews given by this customer.
     */
    public function givenReviews(): HasMany
    {
        return $this->hasMany(Review::class, 'user_id');
    }

    /**
     * Get the average rating for this tailor.
     */
    public function averageRating(): float
    {
        return (float) $this->receivedReviews()->avg('rating') ?? 0.0;
    }

    /**
     * Get the total number of reviews for this tailor.
     */
    public function totalReviews(): int
    {
        return $this->receivedReviews()->count();
    }

    /**
     * Get the profile image URL attribute.
     */
    public function getProfileImageUrlAttribute(): ?string
    {
        if (!$this->profile_image) {
            return null;
        }

        // If profile_image is already a full URL (starts with http:// or https://), return it as-is
        if (preg_match('/^https?:\/\//', $this->profile_image)) {
            return $this->profile_image;
        }

        // Otherwise, treat it as a local storage path
        return \Illuminate\Support\Facades\Storage::disk('public')->url($this->profile_image);
    }
}
