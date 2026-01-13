<?php

declare(strict_types=1);

namespace App\Models\Salon;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\SoftDeletes;

/**
 * Invoice Model for Zorion Salon (Ahmedabad)
 * 
 * Generates invoices WITHOUT GST compliance
 */
class Invoice extends Model
{
    use HasFactory, SoftDeletes;

    /**
     * Table name
     */
    protected $table = 'salon_invoices';

    /**
     * Fillable attributes
     */
    protected $fillable = [
        'invoice_number',
        'appointment_id',
        'customer_id',
        'invoice_date',
        'subtotal',
        'discount_amount',
        'total_amount',
        'payment_method',
        'payment_status',
        'notes',
    ];

    /**
     * Attribute casting
     */
    protected $casts = [
        'invoice_date' => 'date',
        'subtotal' => 'decimal:2',
        'discount_amount' => 'decimal:2',
        'total_amount' => 'decimal:2',
        'created_at' => 'datetime',
        'updated_at' => 'datetime',
        'deleted_at' => 'datetime',
    ];

    /**
     * Get the appointment
     */
    public function appointment(): BelongsTo
    {
        return $this->belongsTo(Appointment::class);
    }

    /**
     * Get the customer
     */
    public function customer(): BelongsTo
    {
        return $this->belongsTo(Customer::class);
    }

    /**
     * Generate invoice number
     */
    public static function generateInvoiceNumber(): string
    {
        $prefix = 'ZOR-AHM-'; // Zorion Ahmedabad
        $year = now()->format('Y');
        $month = now()->format('m');

        $lastInvoice = self::whereYear('created_at', now()->year)
            ->whereMonth('created_at', now()->month)
            ->orderBy('id', 'desc')
            ->first();

        $sequence = $lastInvoice ? ((int) substr($lastInvoice->invoice_number, -4)) + 1 : 1;

        return $prefix . $year . $month . '-' . str_pad((string) $sequence, 4, '0', STR_PAD_LEFT);
    }

    /**
     * Calculate total (subtotal - discount, NO GST)
     */
    public function calculateTotal(): float
    {
        return max(0, $this->subtotal - $this->discount_amount);
    }

    /**
     * Get formatted total
     */
    public function getFormattedTotalAttribute(): string
    {
        return '₹' . number_format((float) $this->total_amount, 2);
    }

    /**
     * Check if invoice is paid
     */
    public function isPaid(): bool
    {
        return $this->payment_status === 'paid';
    }

    /**
     * Mark as paid
     */
    public function markAsPaid(string $paymentMethod): bool
    {
        return $this->update([
            'payment_status' => 'paid',
            'payment_method' => $paymentMethod,
        ]);
    }
}
