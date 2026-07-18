<?php

namespace App\Services;

use App\Models\Product;
use App\Models\Review;
use App\Repositories\ReviewRepository;
use Illuminate\Support\Facades\DB;

class ReviewService
{
    public function __construct(protected ReviewRepository $reviewRepository) {}

    public function createForProduct(int $userId, int $productId, array $data): Review
    {
        return Review::create([
            'user_id' => $userId,
            'reviewable_type' => Product::class,
            'reviewable_id' => $productId,
            'rating' => $data['rating'],
            'title' => $data['title'] ?? null,
            'comment' => $data['comment'] ?? null,
            'is_approved' => false,
        ]);
    }

    public function approve(Review $review): Review
    {
        $review->update(['is_approved' => true]);

        $this->recalculateProductRating($review->reviewable_id);

        return $review->refresh();
    }

    public function recalculateProductRating(int $productId): void
    {
        $stats = Review::where('reviewable_type', Product::class)
            ->where('reviewable_id', $productId)
            ->where('is_approved', true)
            ->selectRaw('AVG(rating) as avg_rating, COUNT(*) as total')
            ->first();

        Product::where('id', $productId)->update([
            'average_rating' => round($stats->avg_rating ?? 0, 2),
            'reviews_count' => $stats->total ?? 0,
        ]);
    }
}
