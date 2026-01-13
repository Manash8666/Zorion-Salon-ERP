<?php

declare(strict_types=1);

use Tests\TestCase;

uses(TestCase::class)->in('Feature', 'Unit');

// Custom expectations
expect()->extend('toBePositiveInteger', function () {
    return $this->toBeInt()->toBeGreaterThan(0);
});

expect()->extend('toBeValidEmail', function () {
    return $this->toMatch('/^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/');
});

// Global hooks
function createTestUser(array $attributes = []): \Webkul\Security\Models\User
{
    return \Webkul\Security\Models\User::factory()->create($attributes);
}

function createTestProduct(array $attributes = []): \Webkul\Product\Models\Product
{
    return \Webkul\Product\Models\Product::factory()->create($attributes);
}
