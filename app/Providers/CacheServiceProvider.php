<?php

declare(strict_types=1);

namespace App\Providers;

use Illuminate\Support\ServiceProvider;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\DB;

/**
 * Cache Service Provider
 * 
 * Configures application-wide caching strategies and optimization.
 */
class CacheServiceProvider extends ServiceProvider
{
    /**
     * Register services
     *
     * @return void
     */
    public function register(): void
    {
        //
    }

    /**
     * Bootstrap services
     *
     * @return void
     */
    public function boot(): void
    {
        // Enable query caching in non-production environments
        if (!app()->isProduction()) {
            DB::enableQueryLog();
        }

        // Configure cache tags for different models
        $this->configureCacheTags();

        // Set default cache driver
        if (config('cache.default') === 'redis') {
            Cache::extend('redis', function ($app) {
                return Cache::repository(
                    Cache::driver('redis')->getStore()
                );
            });
        }
    }

    /**
     * Configure cache tags for different entities
     *
     * @return void
     */
    protected function configureCacheTags(): void
    {
        // This method can be extended to register cache tag configurations
        // for different models and resources in the application
    }
}
