<?php

namespace App\Http\Controllers\Api\V1\Storefront;

use App\Http\Controllers\Controller;
use App\Http\Resources\ReviewResource;
use App\Models\Product;
use App\Repositories\ReviewRepository;
use App\Services\ReviewService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class ReviewController extends Controller
{
    public function __construct(
        protected ReviewRepository $reviewRepository,
        protected ReviewService $reviewService,
    ) {}

    public function index(Product $product): JsonResponse
    {
        return $this->success(ReviewResource::collection($this->reviewRepository->forProduct($product->id)));
    }

    public function store(Request $request, Product $product): JsonResponse
    {
        $data = $request->validate([
            'rating' => ['required', 'integer', 'min:1', 'max:5'],
            'title' => ['nullable', 'string', 'max:150'],
            'comment' => ['nullable', 'string', 'max:2000'],
        ]);

        $review = $this->reviewService->createForProduct($request->user()->id, $product->id, $data);

        return $this->success(new ReviewResource($review), 'Review submitted and pending approval.', 201);
    }
}
