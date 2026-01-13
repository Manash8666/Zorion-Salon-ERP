<?php

declare(strict_types=1);

namespace App\DTOs\Product;

use App\DTOs\BaseDTO;

/**
 * Product Data Transfer Object
 * 
 * Type-safe DTO for product data transfer between application layers.
 */
readonly class ProductData extends BaseDTO
{
    /**
     * @param string $name
     * @param string $type
     * @param string|null $reference
     * @param string|null $barcode
     * @param float|null $price
     * @param float|null $cost
     * @param string|null $description
     * @param string|null $description_purchase
     * @param string|null $description_sale
     * @param bool $enable_sales
     * @param bool $enable_purchase
     * @param bool $is_favorite
     * @param bool $is_configurable
     * @param int|null $parent_id
     * @param int|null $uom_id
     * @param int|null $uom_po_id
     * @param int|null $category_id
     * @param int|null $company_id
     * @param int|null $creator_id
     * @param array<string>|null $images
     * @param array<int>|null $tag_ids
     * @param float|null $volume
     * @param float|null $weight
     * @param string|null $service_tracking
     */
    public function __construct(
        public string $name,
        public string $type = 'product',
        public ?string $reference = null,
        public ?string $barcode = null,
        public ?float $price = null,
        public ?float $cost = null,
        public ?string $description = null,
        public ?string $description_purchase = null,
        public ?string $description_sale = null,
        public bool $enable_sales = true,
        public bool $enable_purchase = true,
        public bool $is_favorite = false,
        public bool $is_configurable = false,
        public ?int $parent_id = null,
        public ?int $uom_id = null,
        public ?int $uom_po_id = null,
        public ?int $category_id = null,
        public ?int $company_id = null,
        public ?int $creator_id = null,
        public ?array $images = null,
        public ?array $tag_ids = null,
        public ?float $volume = null,
        public ?float $weight = null,
        public ?string $service_tracking = null,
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
            type: $data['type'] ?? 'product',
            reference: $data['reference'] ?? null,
            barcode: $data['barcode'] ?? null,
            price: isset($data['price']) ? (float) $data['price'] : null,
            cost: isset($data['cost']) ? (float) $data['cost'] : null,
            description: $data['description'] ?? null,
            description_purchase: $data['description_purchase'] ?? null,
            description_sale: $data['description_sale'] ?? null,
            enable_sales: $data['enable_sales'] ?? true,
            enable_purchase: $data['enable_purchase'] ?? true,
            is_favorite: $data['is_favorite'] ?? false,
            is_configurable: $data['is_configurable'] ?? false,
            parent_id: $data['parent_id'] ?? null,
            uom_id: $data['uom_id'] ?? null,
            uom_po_id: $data['uom_po_id'] ?? null,
            category_id: $data['category_id'] ?? null,
            company_id: $data['company_id'] ?? null,
            creator_id: $data['creator_id'] ?? null,
            images: $data['images'] ?? null,
            tag_ids: $data['tag_ids'] ?? null,
            volume: isset($data['volume']) ? (float) $data['volume'] : null,
            weight: isset($data['weight']) ? (float) $data['weight'] : null,
            service_tracking: $data['service_tracking'] ?? null,
        );
    }
}
