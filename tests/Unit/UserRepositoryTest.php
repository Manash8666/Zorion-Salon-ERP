<?php

declare(strict_types=1);

use App\Repositories\User\UserRepository;
use Webkul\Security\Models\User;

beforeEach(function () {
    $this->repository = new UserRepository();
});

test('can create user through repository', function () {
    $userData = [
        'name' => 'John Doe',
        'email' => 'john@example.com',
        'password' => 'password123',
        'is_active' => true,
    ];

    $user = $this->repository->create($userData);

    expect($user)->toBeInstanceFile(User::class)
        ->and($user->name)->toBe('John Doe')
        ->and($user->email)->toBe('john@example.com')
        ->and($user->is_active)->toBeTrue();
});

test('can find user by id', function () {
    $user = createTestUser();

    $found = $this->repository->find($user->id);

    expect($found)->toBeInstanceOf(User::class)
        ->and($found->id)->toBe($user->id);
});

test('can find user by email', function () {
    $user = createTestUser(['email' => 'test@example.com']);

    $found = $this->repository->findByEmail('test@example.com');

    expect($found)->toBeInstanceOf(User::class)
        ->and($found->email)->toBe('test@example.com');
});

test('can get active users only', function () {
    createTestUser(['is_active' => true]);
    createTestUser(['is_active' => false]);

    $activeUsers = $this->repository->findActive();

    expect($activeUsers)->toHaveCount(1)
        ->and($activeUsers->first()->is_active)->toBeTrue();
});

test('can update user', function () {
    $user = createTestUser();

    $result = $this->repository->update($user->id, ['name' => 'Updated Name']);

    expect($result)->toBeTrue();
    expect($user->fresh()->name)->toBe('Updated Name');
});

test('can delete user', function () {
    $user = createTestUser();

    $result = $this->repository->delete($user->id);

    expect($result)->toBeTrue();
    expect($this->repository->find($user->id))->toBeNull();
});
