<?php

declare(strict_types=1);

namespace App\Services;

use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Event;
use Throwable;

/**
 * Base Service
 * 
 * Abstract service class providing common functionality for business logic,
 * including transaction management, event dispatching, and error handling.
 */
abstract class BaseService
{
    /**
     * Execute operation within database transaction
     *
     * @param callable $callback
     * @return mixed
     * @throws Throwable
     */
    protected function executeInTransaction(callable $callback): mixed
    {
        return DB::transaction(function () use ($callback) {
            try {
                $result = $callback();
                $this->afterTransaction($result);

                return $result;
            } catch (Throwable $e) {
                $this->handleTransactionError($e);
                throw $e;
            }
        });
    }

    /**
     * Execute operation with error handling
     *
     * @param callable $callback
     * @param string|null $errorMessage
     * @return mixed
     */
    protected function executeWithErrorHandling(callable $callback, ?string $errorMessage = null): mixed
    {
        try {
            return $callback();
        } catch (Throwable $e) {
            $this->logError($e, $errorMessage);
            throw $e;
        }
    }

    /**
     * Dispatch an event
     *
     * @param object|string $event
     * @param array<mixed> $payload
     * @return void
     */
    protected function dispatchEvent(object|string $event, array $payload = []): void
    {
        Event::dispatch($event, $payload);
    }

    /**
     * Log error with context
     *
     * @param Throwable $exception
     * @param string|null $message
     * @return void
     */
    protected function logError(Throwable $exception, ?string $message = null): void
    {
        Log::error($message ?? 'Service operation failed', [
            'exception' => get_class($exception),
            'message' => $exception->getMessage(),
            'file' => $exception->getFile(),
            'line' => $exception->getLine(),
            'trace' => $exception->getTraceAsString(),
        ]);
    }

    /**
     * Log info message
     *
     * @param string $message
     * @param array<string, mixed> $context
     * @return void
     */
    protected function logInfo(string $message, array $context = []): void
    {
        Log::info($message, array_merge([
            'service' => static::class,
        ], $context));
    }

    /**
     * Validate data against rules
     *
     * @param array<string, mixed> $data
     * @param array<string, mixed> $rules
     * @return array<string, mixed>
     * @throws \Illuminate\Validation\ValidationException
     */
    protected function validate(array $data, array $rules): array
    {
        return validator($data, $rules)->validate();
    }

    /**
     * Hook executed after successful transaction
     *
     * @param mixed $result
     * @return void
     */
    protected function afterTransaction(mixed $result): void
    {
        // Override in child classes if needed
    }

    /**
     * Handle transaction error
     *
     * @param Throwable $exception
     * @return void
     */
    protected function handleTransactionError(Throwable $exception): void
    {
        $this->logError($exception, 'Transaction failed');
    }
}
