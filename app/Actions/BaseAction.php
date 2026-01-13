<?php

declare(strict_types=1);

namespace App\Actions;

/**
 * Base Action Class
 * 
 * Abstract base for single-purpose action classes following
 * the Single Responsibility Principle and Command Pattern.
 */
abstract class BaseAction
{
    /**
     * Execute the action
     *
     * @param mixed ...$parameters
     * @return mixed
     */
    abstract public function execute(mixed ...$parameters): mixed;

    /**
     * Handle the action (alias for execute)
     *
     * @param mixed ...$parameters
     * @return mixed
     */
    public function handle(mixed ...$parameters): mixed
    {
        return $this->execute(...$parameters);
    }

    /**
     * Make action callable
     *
     * @param mixed ...$parameters
     * @return mixed
     */
    public function __invoke(mixed ...$parameters): mixed
    {
        return $this->execute(...$parameters);
    }

    /**
     * Validate required parameters
     *
     * @param array<string, mixed> $data
     * @param array<string> $required
     * @throws \InvalidArgumentException
     * @return void
     */
    protected function validateRequired(array $data, array $required): void
    {
        foreach ($required as $field) {
            if (!isset($data[$field]) || $data[$field] === null) {
                throw new \InvalidArgumentException("Missing required field: {$field}");
            }
        }
    }
}
