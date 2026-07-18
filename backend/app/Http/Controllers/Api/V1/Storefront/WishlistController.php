<?php

namespace App\Http\Controllers\Api\V1\Storefront;

use App\Http\Controllers\Controller;
use App\Http\Resources\ProductResource;
use App\Repositories\WishlistRepository;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class WishlistController extends Controller
{
    public function __construct(protected WishlistRepository $wishlistRepository) {}

    public function index(Request $request): JsonResponse
    {
        $items = $this->wishlistRepository->forUser($request->user()->id);

        return $this->success(ProductResource::collection($items->pluck('product')->filter()->values()));
    }

    public function store(Request $request, int $productId): JsonResponse
    {
        $this->wishlistRepository->query()->firstOrCreate([
            'user_id' => $request->user()->id,
            'product_id' => $productId,
        ]);

        return $this->success(null, 'Product added to wishlist.', 201);
    }

    public function destroy(Request $request, int $productId): JsonResponse
    {
        $this->wishlistRepository->query()
            ->where('user_id', $request->user()->id)
            ->where('product_id', $productId)
            ->delete();

        return $this->success(null, 'Product removed from wishlist.');
    }
}
