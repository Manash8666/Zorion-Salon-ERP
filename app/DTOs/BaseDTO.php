<?php

declare(strict_types=1);

namespace App\DTOs;

use Illuminate\Support\Arr;

/**
 * Base Data Transfer Object
 * 
 * Abstract base class for all DTOs providing common functionality
 * for type-safe data transfer between layers.
 */
abstract class BaseDTO
{
    /**
     * Create DTO from array
     *
     * @param array<string, mixed> $data
     * @return static
     */
    public static function fromArray(array $data): static
    {
        return new static(...$data);
    }

    /**
     * Convert DTO to array
     *
     * @return array<string, mixed>
     */
    public function toArray(): array
    {
        $reflection = new \ReflectionClass($this);
        $properties = $reflection->getProperties(\ReflectionProperty::IS_PUBLIC);

        $data = [];
        foreach ($properties as $property) {
            $name = $property->getName();
            $data[$name] = $this->{$name};
        }

        return $data;
    }

    /**
     * Convert DTO to array excluding null values
     *
     * @return array<string, mixed>
     */
    public function toArrayWithoutNulls(): array
    {
        return array_filter($this->toArray(), fn($value) => $value !== null);
    }

    /**
     * Check if a property exists and is not null
     *
     * @param string $property
     * @return bool
     */
    public function has(string $property): bool
    {
        return property_exists($this, $property) && $this->{$property} !== null;
    }
}
