<?php

declare(strict_types=1);

namespace App\Services\User;

use App\Services\BaseService;
use App\Repositories\User\UserRepository;
use App\Actions\User\CreateUserAction;
use App\Actions\User\UpdateUserAction;
use App\DTOs\User\UserData;
use Webkul\Security\Models\User;
use Illuminate\Database\Eloquent\Collection;

/**
 * User Service
 * 
 * Business logic layer for user operations.
 */
class UserService extends BaseService
{
    /**
     * Constructor
     *
     * @param UserRepository $repository
     * @param CreateUserAction $createAction
     * @param UpdateUserAction $updateAction
     */
    public function __construct(
        protected readonly UserRepository $repository,
        protected readonly CreateUserAction $createAction,
        protected readonly UpdateUserAction $updateAction,
    ) {
    }

    /**
     * Get all users
     *
     * @return Collection
     */
    public function getAllUsers(): Collection
    {
        return $this->repository->with(['partner', 'roles'])->all();
    }

    /**
     * Get active users only
     *
     * @return Collection
     */
    public function getActiveUsers(): Collection
    {
        return $this->repository->with(['partner', 'roles'])->findActive();
    }

    /**
     * Find user by ID
     *
     * @param int $id
     * @return User|null
     */
    public function findUser(int $id): ?User
    {
        return $this->repository
            ->with(['partner', 'roles', 'allowedCompanies'])
            ->find($id);
    }

    /**
     * Find user by email
     *
     * @param string $email
     * @return User|null
     */
    public function findByEmail(string $email): ?User
    {
        return $this->repository->findByEmail($email);
    }

    /**
     * Create a new user
     *
     * @param UserData $userData
     * @return User
     * @throws \Throwable
     */
    public function createUser(UserData $userData): User
    {
        return $this->executeInTransaction(function () use ($userData) {
            $user = $this->createAction->execute($userData);

            $this->logInfo('User created', [
                'user_id' => $user->id,
                'email' => $user->email,
            ]);

            $this->dispatchEvent('user.created', [$user]);

            return $user;
        });
    }

    /**
     * Update existing user
     *
     * @param User $user
     * @param UserData $userData
     * @return User
     * @throws \Throwable
     */
    public function updateUser(User $user, UserData $userData): User
    {
        return $this->executeInTransaction(function () use ($user, $userData) {
            $updatedUser = $this->updateAction->execute($user, $userData);

            $this->logInfo('User updated', [
                'user_id' => $updatedUser->id,
                'email' => $updatedUser->email,
            ]);

            $this->dispatchEvent('user.updated', [$updatedUser]);

            return $updatedUser;
        });
    }

    /**
     * Delete a user
     *
     * @param int $id
     * @return bool
     */
    public function deleteUser(int $id): bool
    {
        $result = $this->repository->delete($id);

        if ($result) {
            $this->logInfo('User deleted', ['user_id' => $id]);
            $this->dispatchEvent('user.deleted', [$id]);
        }

        return $result;
    }

    /**
     * Get users by company
     *
     * @param int $companyId
     * @return Collection
     */
    public function getUsersByCompany(int $companyId): Collection
    {
        return $this->repository
            ->with(['partner', 'roles'])
            ->findByCompany($companyId);
    }
}
