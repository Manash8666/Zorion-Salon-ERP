<?php

declare(strict_types=1);

namespace App\DTOs\User;

use App\DTOs\BaseDTO;

/**
 * User Data Transfer Object
 * 
 * Type-safe DTO for user data transfer between application layers.
 */
readonly class UserData extends BaseDTO
{
    /**
     * @param string $name
     * @param string $email
     * @param string|null $password
     * @param int|null $partner_id
     * @param string|null $language
     * @param bool $is_active
     * @param int|null $default_company_id
     * @param string|null $resource_permission
     * @param bool $is_default
     * @param array<int>|null $role_ids
     * @param array<int>|null $company_ids
     */
    public function __construct(
        public string $name,
        public string $email,
        public ?string $password = null,
        public ?int $partner_id = null,
        public ?string $language = 'en',
        public bool $is_active = true,
        public ?int $default_company_id = null,
        public ?string $resource_permission = null,
        public bool $is_default = false,
        public ?array $role_ids = null,
        public ?array $company_ids = null,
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
            email: $data['email'],
            password: $data['password'] ?? null,
            partner_id: $data['partner_id'] ?? null,
            language: $data['language'] ?? 'en',
            is_active: $data['is_active'] ?? true,
            default_company_id: $data['default_company_id'] ?? null,
            resource_permission: $data['resource_permission'] ?? null,
            is_default: $data['is_default'] ?? false,
            role_ids: $data['role_ids'] ?? null,
            company_ids: $data['company_ids'] ?? null,
        );
    }

    /**
     * Get data for creating a user
     *
     * @return array<string, mixed>
     */
    public function forCreate(): array
    {
        $data = [
            'name' => $this->name,
            'email' => $this->email,
            'language' => $this->language,
            'is_active' => $this->is_active,
            'is_default' => $this->is_default,
        ];

        if ($this->password !== null) {
            $data['password'] = $this->password;
        }

        if ($this->partner_id !== null) {
            $data['partner_id'] = $this->partner_id;
        }

        if ($this->default_company_id !== null) {
            $data['default_company_id'] = $this->default_company_id;
        }

        if ($this->resource_permission !== null) {
            $data['resource_permission'] = $this->resource_permission;
        }

        return $data;
    }

    /**
     * Get data for updating a user
     *
     * @return array<string, mixed>
     */
    public function forUpdate(): array
    {
        return array_filter($this->forCreate(), fn($value) => $value !== null);
    }
}
