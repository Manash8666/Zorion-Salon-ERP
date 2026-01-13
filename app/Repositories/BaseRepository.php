<?php

declare(strict_types=1);

namespace App\Repositories;

use App\Contracts\RepositoryInterface;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Support\Facades\Cache;

/**
 * Base Repository
 * 
 * Abstract repository providing common data access functionality
 * with optional caching support and query optimization.
 */
abstract class BaseRepository implements RepositoryInterface
{
    /**
     * The model instance
     */
    protected Model $model;

    /**
     * Relationships to eager load
     *
     * @var array<string>
     */
    protected array $with = [];

    /**
     * Order by configuration
     *
     * @var array{column: string, direction: string}
     */
    protected array $orderBy = ['column' => 'id', 'direction' => 'asc'];

    /**
     * Cache TTL in seconds (0 = no cache)
     */
    protected int $cacheTTL = 0;

    /**
     * Cache key prefix
     */
    protected string $cachePrefix = '';

    /**
     * Constructor
     */
    public function __construct()
    {
        $this->model = $this->makeModel();
        $this->cachePrefix = $this->getCachePrefix();
    }

    /**
     * Make model instance
     *
     * @return Model
     */
    abstract protected function makeModel(): Model;

    /**
     * Get cache prefix for this repository
     *
     * @return string
     */
    protected function getCachePrefix(): string
    {
        return strtolower(class_basename($this->model)) . '_';
    }

    /**
     * {@inheritDoc}
     */
    public function all(array $columns = ['*']): Collection
    {
        return $this->executeQuery(function () use ($columns) {
            return $this->applyQueryModifiers()
                ->get($columns);
        }, 'all_' . implode('_', $columns));
    }

    /**
     * {@inheritDoc}
     */
    public function paginate(int $perPage = 15, array $columns = ['*']): LengthAwarePaginator
    {
        return $this->applyQueryModifiers()
            ->paginate($perPage, $columns);
    }

    /**
     * {@inheritDoc}
     */
    public function find(int $id, array $columns = ['*']): ?Model
    {
        return $this->executeQuery(function () use ($id, $columns) {
            return $this->applyQueryModifiers()
                ->find($id, $columns);
        }, 'find_' . $id);
    }

    /**
     * {@inheritDoc}
     */
    public function findOrFail(int $id, array $columns = ['*']): Model
    {
        return $this->applyQueryModifiers()
            ->findOrFail($id, $columns);
    }

    /**
     * {@inheritDoc}
     */
    public function findBy(string $field, mixed $value, array $columns = ['*']): Collection
    {
        return $this->executeQuery(function () use ($field, $value, $columns) {
            return $this->applyQueryModifiers()
                ->where($field, $value)
                ->get($columns);
        }, 'findBy_' . $field . '_' . $value);
    }

    /**
     * {@inheritDoc}
     */
    public function findOneBy(string $field, mixed $value, array $columns = ['*']): ?Model
    {
        return $this->executeQuery(function () use ($field, $value, $columns) {
            return $this->applyQueryModifiers()
                ->where($field, $value)
                ->first($columns);
        }, 'findOneBy_' . $field . '_' . $value);
    }

    /**
     * {@inheritDoc}
     */
    public function create(array $attributes): Model
    {
        $model = $this->model->create($attributes);
        $this->clearCache();

        return $model;
    }

    /**
     * {@inheritDoc}
     */
    public function update(int $id, array $attributes): bool
    {
        $result = $this->findOrFail($id)->update($attributes);
        $this->clearCache();

        return $result;
    }

    /**
     * {@inheritDoc}
     */
    public function delete(int $id): bool
    {
        $result = $this->findOrFail($id)->delete();
        $this->clearCache();

        return (bool) $result;
    }

    /**
     * {@inheritDoc}
     */
    public function search(array $criteria, array $columns = ['*']): Collection
    {
        $query = $this->applyQueryModifiers();

        foreach ($criteria as $field => $value) {
            if (is_array($value)) {
                $query->whereIn($field, $value);
            } else {
                $query->where($field, 'LIKE', "%{$value}%");
            }
        }

        return $query->get($columns);
    }

    /**
     * {@inheritDoc}
     */
    public function with(array $relations): self
    {
        $this->with = $relations;

        return $this;
    }

    /**
     * {@inheritDoc}
     */
    public function orderBy(string $column, string $direction = 'asc'): self
    {
        $this->orderBy = ['column' => $column, 'direction' => $direction];

        return $this;
    }

    /**
     * Apply query modifiers (eager loading, ordering)
     *
     * @return Builder
     */
    protected function applyQueryModifiers(): Builder
    {
        $query = $this->model->newQuery();

        if (!empty($this->with)) {
            $query->with($this->with);
        }

        $query->orderBy($this->orderBy['column'], $this->orderBy['direction']);

        return $query;
    }

    /**
     * Execute query with optional caching
     *
     * @param callable $callback
     * @param string $cacheKey
     * @return mixed
     */
    protected function executeQuery(callable $callback, string $cacheKey): mixed
    {
        if ($this->cacheTTL <= 0) {
            return $callback();
        }

        $fullCacheKey = $this->cachePrefix . $cacheKey;

        return Cache::remember($fullCacheKey, $this->cacheTTL, $callback);
    }

    /**
     * Clear all cache for this repository
     *
     * @return void
     */
    protected function clearCache(): void
    {
        if ($this->cacheTTL > 0) {
            Cache::tags([$this->cachePrefix])->flush();
        }
    }

    /**
     * Reset query modifiers
     *
     * @return void
     */
    protected function resetQueryModifiers(): void
    {
        $this->with = [];
        $this->orderBy = ['column' => 'id', 'direction' => 'asc'];
    }
}
