<?php

declare(strict_types=1);

namespace App\DTOs\Salon;

use App\DTOs\BaseDTO;

/**
 * Appointment Data Transfer Object
 */
readonly class AppointmentData extends BaseDTO
{
    /**
     * @param int $customer_id
     * @param int $service_id
     * @param string $appointment_date
     * @param string $appointment_time
     * @param int|null $stylist_id
     * @param int|null $duration_minutes
     * @param float|null $price Price without GST
     * @param string $status
     * @param string|null $notes
     * @param string|null $payment_method
     */
    public function __construct(
        public int $customer_id,
        public int $service_id,
        public string $appointment_date,
        public string $appointment_time,
        public ?int $stylist_id = null,
        public ?int $duration_minutes = null,
        public ?float $price = null,
        public string $status = 'pending',
        public ?string $notes = null,
        public ?string $payment_method = null,
    ) {
    }

    /**
     * Create from request data
     *
     * @param array<string, mixed> $data
     * @return self
     */
    public static function fromRequest(array $data): self
    {
        return new self(
            customer_id: (int) $data['customer_id'],
            service_id: (int) $data['service_id'],
            appointment_date: $data['appointment_date'],
            appointment_time: $data['appointment_time'],
            stylist_id: isset($data['stylist_id']) ? (int) $data['stylist_id'] : null,
            duration_minutes: isset($data['duration_minutes']) ? (int) $data['duration_minutes'] : null,
            price: isset($data['price']) ? (float) $data['price'] : null,
            status: $data['status'] ?? 'pending',
            notes: $data['notes'] ?? null,
            payment_method: $data['payment_method'] ?? null,
        );
    }
}
