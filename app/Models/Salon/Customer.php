<?php

declare(strict_types=1);

namespace App\Models\Salon;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\SoftDeletes;

/**
 * Customer Model
 * 
 * Represents customers of Zorion Salon
 */
class Customer extends Model
{
    use HasFactory, SoftDeletes;

    /**
     * Table name
     */
    protected $table = 'salon_customers';

    /**
     * Fillable attributes
     *
     * @var array<int, string>
     */
    protected $fillable = [
        'name',
        'phone',
        'email',
        'address',
        'city',
        'date_of_birth',
        'gender',
        'notes',
        'preferred_stylist_id',
        'total_visits',
        'total_spent',
        'loyalty_points',
    ];

    /**
     * Attribute casting
     *
     * @var array<string, string>
     */
    protected $casts = [
        'date_of_birth' => 'date',
        'total_visits' => 'integer',
        'total_spent' => 'decimal:2',
        'loyalty_points' => 'integer',
        'created_at' => 'datetime',
        'updated_at' => 'datetime',
        'deleted_at' => 'datetime',
    ];

    /**
     * Get the preferred stylist
     */
    public function preferredStylist(): BelongsTo
    {
        return $this->belongsTo(Stylist::class, 'preferred_stylist_id');
    }

    /**
     * Get customer appointments
     */
    public function appointments()
    {
        return $this->hasMany(Appointment::class, 'customer_id');
    }

    /**
     * Get recent appointments
     */
    public function recentAppointments(int $limit = 5)
    {
        return $this->appointments()
            ->orderBy('appointment_date', 'desc')
            ->limit($limit);
    }

    /**
     * Get formatted total spent (without GST)
     *
     * @return string
     */
    public function getFormattedTotalSpentAttribute(): string
    {
        return '₹' . number_format((float) $this->total_spent, 2);
    }

    /**
     * Check if customer is a VIP (based on visits or spending)
     *
     * @return bool
     */
    public function getIsVipAttribute(): bool
    {
        return $this->total_visits >= 10 || $this->total_spent >= 10000;
    }
}
