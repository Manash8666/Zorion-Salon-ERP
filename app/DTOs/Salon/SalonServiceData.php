<?php

declare(strict_types=1);

namespace App\DTOs\Salon;

use App\DTOs\BaseDTO;

/**
 * Salon Service Data Transfer Object
 */
readonly class SalonServiceData extends BaseDTO
{
    /**
     * @param string $name
     * @param string $category
     * @param int $duration_minutes
     * @param float $price Price without GST
     * @param string|null $description
     * @param bool $is_active
     * @param int|null $creator_id
     */
    public function __construct(
        public string $name,
        public string $category,
        public int $duration_minutes,
        public float $price,
        public ?string $description = null,
        public bool $is_active = true,
        public ?int $creator_id = null,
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
            name: $data['name'],
            category: $data['category'],
            duration_minutes: (int) $data['duration_minutes'],
            price: (float) $data['price'],
            description: $data['description'] ?? null,
            is_active: $data['is_active'] ?? true,
            creator_id: $data['creator_id'] ?? null,
        );
    }
}
