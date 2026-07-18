<?php

namespace App\Repositories;

use App\Models\Product;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Database\Eloquent\Builder;

class ProductRepository extends BaseRepository
{
    public function __construct(Product $model)
    {
        parent::__construct($model);
    }

    public function filtered(array $filters, int $perPage = 15): LengthAwarePaginator
    {
        $query = $this->model->query()->with(['category', 'brand', 'images']);

        $query->when($filters['status'] ?? 'active', fn (Builder $q, $status) => $q->where('status', $status));

        $query->when($filters['category'] ?? null, function (Builder $q, $slug) {
            $q->whereHas('category', fn (Builder $c) => $c->where('slug', $slug));
        });

        $query->when($filters['brand'] ?? null, function (Builder $q, $slug) {
            $q->whereHas('brand', fn (Builder $b) => $b->where('slug', $slug));
        });

        $query->when($filters['search'] ?? null, function (Builder $q, $search) {
            $q->where(function (Builder $sub) use ($search) {
                $sub->where('name', 'like', "%{$search}%")
                    ->orWhere('sku', 'like', "%{$search}%")
                    ->orWhere('short_description', 'like', "%{$search}%");
            });
        });

        $query->when($filters['min_price'] ?? null, fn (Builder $q, $min) => $q->where('price', '>=', $min));
        $query->when($filters['max_price'] ?? null, fn (Builder $q, $max) => $q->where('price', '<=', $max));

        $query->when($filters['in_stock'] ?? null, function (Builder $q) {
            $q->where('stock', '>', 0);
        });

        $query->when($filters['rating'] ?? null, fn (Builder $q, $rating) => $q->where('average_rating', '>=', $rating));

        $query->when($filters['featured'] ?? null, fn (Builder $q) => $q->where('is_featured', true));
        $query->when($filters['trending'] ?? null, fn (Builder $q) => $q->where('is_trending', true));
        $query->when($filters['best_seller'] ?? null, fn (Builder $q) => $q->where('is_best_seller', true));
        $query->when($filters['new_arrival'] ?? null, fn (Builder $q) => $q->where('is_new_arrival', true));

        $sort = $filters['sort'] ?? 'latest';
        match ($sort) {
            'price_asc' => $query->orderBy('price', 'asc'),
            'price_desc' => $query->orderBy('price', 'desc'),
            'rating' => $query->orderBy('average_rating', 'desc'),
            'name' => $query->orderBy('name', 'asc'),
            default => $query->latest(),
        };

        return $query->paginate($perPage);
    }

    public function findBySlug(string $slug): ?Product
    {
        return $this->model->with(['category', 'subcategory', 'brand', 'images', 'reviews' => fn ($q) => $q->where('is_approved', true)->with('user:id,name')])
            ->where('slug', $slug)
            ->first();
    }
}
