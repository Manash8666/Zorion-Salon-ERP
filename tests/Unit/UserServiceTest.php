<?php

declare(strict_types=1);

use App\Services\User\UserService;
use App\DTOs\User\UserData;
use Webkul\Security\Models\User;

beforeEach(function () {
    $this->service = app(UserService::class);
});

test('can create user through service', function () {
    $userData = UserData::fromRequest([
        'name' => 'Jane Doe',
        'email' => 'jane@example.com',
        'password' => 'password123',
        'is_active' => true,
    ]);

    $user = $this->service->createUser($userData);

    expect($user)->toBeInstanceOf(User::class)
        ->and($user->name)->toBe('Jane Doe')
        ->and($user->email)->toBe('jane@example.com');
});

test('can update user through service', function () {
    $user = createTestUser();

    $userData = UserData::fromRequest([
        'name' => 'Updated Name',
        'email' => $user->email,
    ]);

    $updated = $this->service->updateUser($user, $userData);

    expect($updated->name)->toBe('Updated Name');
});

test('can get all users', function () {
    createTestUser();
    createTestUser();

    $users = $this->service->getAllUsers();

    expect($users)->toHaveCount(2);
});

test('can get active users only', function () {
    createTestUser(['is_active' => true]);
    createTestUser(['is_active' => false]);

    $activeUsers = $this->service->getActiveUsers();

    expect($activeUsers)->toHaveCount(1)
        ->and($activeUsers->first()->is_active)->toBeTrue();
});

test('can find user by id', function () {
    $user = createTestUser();

    $found = $this->service->findUser($user->id);

    expect($found)->toBeInstanceOf(User::class)
        ->and($found->id)->toBe($user->id);
});

test('can delete user', function () {
    $user = createTestUser();

    $result = $this->service->deleteUser($user->id);

    expect($result)->toBeTrue();
});
