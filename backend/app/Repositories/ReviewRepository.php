<?php

namespace App\Repositories;

use App\Models\Review;

class ReviewRepository extends BaseRepository
{
    public function __construct(Review $model)
    {
        parent::__construct($model);
    }

    public function forProduct(int $productId)
    {
        return $this->model->where('reviewable_type', \App\Models\Product::class)
            ->where('reviewable_id', $productId)
            ->where('is_approved', true)
            ->with('user:id,name')
            ->latest()
            ->get();
    }
}
