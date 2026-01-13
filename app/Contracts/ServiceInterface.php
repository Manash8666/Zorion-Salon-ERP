<?php

declare(strict_types=1);

namespace App\Contracts;

/**
 * Service Interface
 * 
 * Base interface for service layer implementations.
 * Services contain business logic and orchestrate operations
 * across multiple repositories and external services.
 */
interface ServiceInterface
{
    /**
     * Handle the service operation
     *
     * @param mixed ...$args
     * @return mixed
     */
    public function handle(mixed ...$args): mixed;
}
