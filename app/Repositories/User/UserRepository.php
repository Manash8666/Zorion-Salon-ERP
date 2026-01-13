<?php

declare(strict_types=1);

namespace App\Repositories\User;

use App\Repositories\BaseRepository;
use Webkul\Security\Models\User;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Collection;

/**
 * User Repository
 * 
 * Handles all data access operations for User model.
 */
class UserRepository extends BaseRepository
{
    /**
     * Cache TTL: 1 hour
     */
    protected int $cacheTTL = 3600;

    /**
     * {@inheritDoc}
     */
    protected function makeModel(): Model
    {
        return new User();
    }

    /**
     * Find active users
     *
     * @return Collection
     */
    public function findActive(): Collection
    {
        return $this->executeQuery(
            fn() => $this->model->where('is_active', true)->get(),
            'active_users'
        );
    }

    /**
     * Find user by email
     *
     * @param string $email
     * @return User|null
     */
    public function findByEmail(string $email): ?User
    {
        return $this->findOneBy('email', $email);
    }

    /**
     * Get users by company
     *
     * @param int $companyId
     * @return Collection
     */
    public function findByCompany(int $companyId): Collection
    {
        return $this->executeQuery(
            fn() => $this->model
                ->whereHas('allowedCompanies', fn($q) => $q->where('company_id', $companyId))
                ->get(),
            'company_' . $companyId
        );
    }

    /**
     * Get users by role
     *
     * @param string $roleName
     * @return Collection
     */
    public function findByRole(string $roleName): Collection
    {
        return $this->executeQuery(
            fn() => $this->model
                ->whereHas('roles', fn($q) => $q->where('name', $roleName))
                ->get(),
            'role_' . $roleName
        );
    }
}
