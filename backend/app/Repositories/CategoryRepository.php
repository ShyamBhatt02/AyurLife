<?php

namespace App\Repositories;

use App\Models\Category;

class CategoryRepository extends BaseRepository
{
    public function __construct(Category $model)
    {
        parent::__construct($model);
    }

    public function findBySlug(string $slug): ?Category
    {
        return $this->model->where('slug', $slug)->first();
    }

    public function topLevel()
    {
        return $this->model->whereNull('parent_id')->where('status', 'active')->orderBy('sort_order')->with('children')->get();
    }
}
