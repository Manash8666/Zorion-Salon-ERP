<?php

declare(strict_types=1);

namespace App\Contracts;

use Illuminate\Database\Eloquent\Collection;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;

/**
 * Repository Interface
 * 
 * Defines the contract for all repository implementations,
 * ensuring consistent data access patterns across the application.
 */
interface RepositoryInterface
{
    /**
     * Get all records
     *
     * @param array<string> $columns
     * @return Collection
     */
    public function all(array $columns = ['*']): Collection;

    /**
     * Get paginated records
     *
     * @param int $perPage
     * @param array<string> $columns
     * @return LengthAwarePaginator
     */
    public function paginate(int $perPage = 15, array $columns = ['*']): LengthAwarePaginator;

    /**
     * Find a record by ID
     *
     * @param int $id
     * @param array<string> $columns
     * @return Model|null
     */
    public function find(int $id, array $columns = ['*']): ?Model;

    /**
     * Find a record by ID or fail
     *
     * @param int $id
     * @param array<string> $columns
     * @return Model
     * @throws \Illuminate\Database\Eloquent\ModelNotFoundException
     */
    public function findOrFail(int $id, array $columns = ['*']): Model;

    /**
     * Find records by field value
     *
     * @param string $field
     * @param mixed $value
     * @param array<string> $columns
     * @return Collection
     */
    public function findBy(string $field, mixed $value, array $columns = ['*']): Collection;

    /**
     * Find first record by field value
     *
     * @param string $field
     * @param mixed $value
     * @param array<string> $columns
     * @return Model|null
     */
    public function findOneBy(string $field, mixed $value, array $columns = ['*']): ?Model;

    /**
     * Create a new record
     *
     * @param array<string, mixed> $attributes
     * @return Model
     */
    public function create(array $attributes): Model;

    /**
     * Update a record
     *
     * @param int $id
     * @param array<string, mixed> $attributes
     * @return bool
     */
    public function update(int $id, array $attributes): bool;

    /**
     * Delete a record
     *
     * @param int $id
     * @return bool
     */
    public function delete(int $id): bool;

    /**
     * Search records with filters
     *
     * @param array<string, mixed> $criteria
     * @param array<string> $columns
     * @return Collection
     */
    public function search(array $criteria, array $columns = ['*']): Collection;

    /**
     * Get records with relationships
     *
     * @param array<string> $relations
     * @return $this
     */
    public function with(array $relations): self;

    /**
     * Order results
     *
     * @param string $column
     * @param string $direction
     * @return $this
     */
    public function orderBy(string $column, string $direction = 'asc'): self;
}
