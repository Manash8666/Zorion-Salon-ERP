<?php

declare(strict_types=1);

namespace App\Models\Salon;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\SoftDeletes;
use Webkul\Security\Models\User;

/**
 * Stylist Model
 * 
 * Represents stylists/beauticians working at Zorion Salon
 */
class Stylist extends Model
{
    use HasFactory, SoftDeletes;

    /**
     * Table name
     */
    protected $table = 'stylists';

    /**
     * Fillable attributes
     *
     * @var array<int, string>
     */
    protected $fillable = [
        'user_id',
        'name',
        'phone',
        'email',
        'specialization',
        'experience_years',
        'rating',
        'is_active',
        'profile_image',
        'commission_percentage',
    ];

    /**
     * Attribute casting
     *
     * @var array<string, string>
     */
    protected $casts = [
        'experience_years' => 'integer',
        'rating' => 'decimal:2',
        'is_active' => 'boolean',
        'commission_percentage' => 'decimal:2',
        'created_at' => 'datetime',
        'updated_at' => 'datetime',
        'deleted_at' => 'datetime',
    ];

    /**
     * Get the associated user account
     */
    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    /**
     * Get appointments assigned to this stylist
     */
    public function appointments()
    {
        return $this->hasMany(Appointment::class, 'stylist_id');
    }

    /**
     * Scope for active stylists only
     */
    public function scopeActive($query)
    {
        return $query->where('is_active', true);
    }

    /**
     * Scope by specialization
     */
    public function scopeBySpecialization($query, string $specialization)
    {
        return $query->where('specialization', $specialization);
    }

    /**
     * Get formatted rating
     *
     * @return string
     */
    public function getFormattedRatingAttribute(): string
    {
        return number_format((float) $this->rating, 1) . '/5.0';
    }
}
