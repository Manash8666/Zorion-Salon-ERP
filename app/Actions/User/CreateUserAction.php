<?php

declare(strict_types=1);

namespace App\Actions\User;

use App\Actions\BaseAction;
use App\DTOs\User\UserData;
use Webkul\Security\Models\User;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\DB;

/**
 * Create User Action
 * 
 * Handles the complete user creation process including:
 * - User record creation
 * - Password hashing
 * - Role assignment
 * - Company assignment
 */
class CreateUserAction extends BaseAction
{
    /**
     * Execute user creation
     *
     * @param UserData $userData
     * @return User
     * @throws \Throwable
     */
    public function execute(mixed ...$parameters): User
    {
        /** @var UserData $userData */
        $userData = $parameters[0];

        return DB::transaction(function () use ($userData) {
            // Create user with hashed password
            $attributes = $userData->forCreate();

            if (isset($attributes['password'])) {
                $attributes['password'] = Hash::make($attributes['password']);
            }

            /** @var User $user */
            $user = User::create($attributes);

            // Assign roles if provided
            if ($userData->role_ids !== null && !empty($userData->role_ids)) {
                $user->syncRoles($userData->role_ids);
            }

            // Assign companies if provided
            if ($userData->company_ids !== null && !empty($userData->company_ids)) {
                $user->allowedCompanies()->sync($userData->company_ids);
            }

            return $user->fresh(['partner', 'roles', 'allowedCompanies']);
        });
    }
}
