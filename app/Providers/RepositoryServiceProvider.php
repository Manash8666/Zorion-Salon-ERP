<?php

declare(strict_types=1);

namespace App\Providers;

use App\Repositories\User\UserRepository;
use Illuminate\Support\ServiceProvider;

/**
 * Repository Service Provider
 * 
 * Registers repositories with the container for dependency injection.
 */
class RepositoryServiceProvider extends ServiceProvider
{
    /**
     * Register services
     *
     * @return void
     */
    public function register(): void
    {
        // User Repository
        $this->app->singleton(UserRepository::class, function ($app) {
            return new UserRepository();
        });

        // Add more repository bindings here as they are created
    }

    /**
     * Bootstrap services
     *
     * @return void
     */
    public function boot(): void
    {
        //
    }
}
