<?php

declare(strict_types=1);

namespace App\Providers;

use App\Http\Middleware\AdvancedRateLimitMiddleware;
use App\Http\Middleware\SecurityHeadersMiddleware;
use App\Http\Middleware\SanitizeInputMiddleware;
use Illuminate\Support\ServiceProvider;
use Illuminate\Routing\Router;

/**
 * Security Service Provider
 * 
 * Registers security-related middleware and configurations.
 */
class SecurityServiceProvider extends ServiceProvider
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
    public function boot(Router $router): void
    {
        // Register middleware aliases
        $router->aliasMiddleware('rate.advanced', AdvancedRateLimitMiddleware::class);
        $router->aliasMiddleware('security.headers', SecurityHeadersMiddleware::class);
        $router->aliasMiddleware('sanitize.input', SanitizeInputMiddleware::class);

        // Apply global middleware
        $router->pushMiddlewareToGroup('web', SecurityHeadersMiddleware::class);
        $router->pushMiddlewareToGroup('api', SecurityHeadersMiddleware::class);
        $router->pushMiddlewareToGroup('api', AdvancedRateLimitMiddleware::class);
    }
}
