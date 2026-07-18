<?php

namespace App\Http\Controllers\Api\V1\Admin;

use App\Http\Controllers\Controller;
use App\Http\Resources\ReviewResource;
use App\Models\Review;
use App\Services\ReviewService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class ReviewController extends Controller
{
    public function __construct(protected ReviewService $reviewService) {}

    public function index(Request $request): JsonResponse
    {
        $query = Review::with(['user', 'reviewable'])->latest();

        if ($request->filled('status')) {
            $query->where('is_approved', $request->status === 'approved');
        }

        $reviews = $query->paginate((int) $request->get('per_page', 20));

        return $this->success([
            'items' => ReviewResource::collection($reviews->items()),
            'pagination' => [
                'current_page' => $reviews->currentPage(),
                'last_page' => $reviews->lastPage(),
                'total' => $reviews->total(),
            ],
        ]);
    }

    public function approve(Review $review): JsonResponse
    {
        $review = $this->reviewService->approve($review);

        return $this->success(new ReviewResource($review), 'Review approved successfully.');
    }

    public function destroy(Review $review): JsonResponse
    {
        $productId = $review->reviewable_id;
        $review->delete();
        $this->reviewService->recalculateProductRating($productId);

        return $this->success(null, 'Review deleted successfully.');
    }
}
