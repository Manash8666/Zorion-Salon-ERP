<?php

declare(strict_types=1);

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\RateLimiter;
use Symfony\Component\HttpFoundation\Response;

/**
 * Advanced Rate Limit Middleware
 * 
 * Provides tiered rate limiting based on user authentication status
 * and custom limits per endpoint.
 */
class AdvancedRateLimitMiddleware
{
    /**
     * Handle an incoming request.
     *
     * @param \Closure(\Illuminate\Http\Request): (\Symfony\Component\HttpFoundation\Response) $next
     */
    public function handle(Request $request, Closure $next, string $limit = '60'): Response
    {
        $key = $this->resolveRateLimitKey($request);
        $maxAttempts = (int) $limit;
        $decayMinutes = 1;

        if (RateLimiter::tooManyAttempts($key, $maxAttempts)) {
            return response()->json([
                'message' => 'Too many requests. Please try again later.',
                'retry_after' => RateLimiter::availableIn($key),
            ], 429);
        }

        RateLimiter::hit($key, $decayMinutes * 60);

        $response = $next($request);

        $response->headers->set('X-RateLimit-Limit', (string) $maxAttempts);
        $response->headers->set('X-RateLimit-Remaining', (string) RateLimiter::remaining($key, $maxAttempts));

        return $response;
    }

    /**
     * Resolve the rate limit key for the request
     *
     * @param Request $request
     * @return string
     */
    protected function resolveRateLimitKey(Request $request): string
    {
        if ($user = $request->user()) {
            return 'rate-limit:user:' . $user->id;
        }

        return 'rate-limit:ip:' . $request->ip();
    }
}
