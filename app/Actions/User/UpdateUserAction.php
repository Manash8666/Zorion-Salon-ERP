<?php

declare(strict_types=1);

namespace App\Actions\User;

use App\Actions\BaseAction;
use App\DTOs\User\UserData;
use Webkul\Security\Models\User;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\DB;

/**
 * Update User Action
 * 
 * Handles the complete user update process including:
 * - User data updates
 * - Password changes
 * - Role updates
 * - Company assignment updates
 */
class UpdateUserAction extends BaseAction
{
    /**
     * Execute user update
     *
     * @param User $user
     * @param UserData $userData
     * @return User
     * @throws \Throwable
     */
    public function execute(mixed ...$parameters): User
    {
        /** @var User $user */
        $user = $parameters[0];
        /** @var UserData $userData */
        $userData = $parameters[1];

        return DB::transaction(function () use ($user, $userData) {
            // Update user data
            $attributes = $userData->forUpdate();

            // Hash password if provided
            if (isset($attributes['password']) && $attributes['password'] !== null) {
                $attributes['password'] = Hash::make($attributes['password']);
            } else {
                unset($attributes['password']);
            }

            $user->update($attributes);

            // Update roles if provided
            if ($userData->role_ids !== null) {
                $user->syncRoles($userData->role_ids);
            }

            // Update companies if provided
            if ($userData->company_ids !== null) {
                $user->allowedCompanies()->sync($userData->company_ids);
            }

            return $user->fresh(['partner', 'roles', 'allowedCompanies']);
        });
    }
}
