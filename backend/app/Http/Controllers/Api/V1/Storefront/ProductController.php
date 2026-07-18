<?php

namespace App\Http\Controllers\Api\V1\Storefront;

use App\Http\Controllers\Controller;
use App\Http\Resources\ProductResource;
use App\Repositories\ProductRepository;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class ProductController extends Controller
{
    public function __construct(protected ProductRepository $productRepository) {}

    public function index(Request $request): JsonResponse
    {
        $filters = $request->only([
            'category', 'brand', 'search', 'min_price', 'max_price',
            'in_stock', 'rating', 'featured', 'trending', 'best_seller', 'new_arrival', 'sort',
        ]);

        $perPage = (int) $request->get('per_page', 12);

        $products = $this->productRepository->filtered($filters, $perPage);

        return $this->success([
            'items' => ProductResource::collection($products->items()),
            'pagination' => [
                'current_page' => $products->currentPage(),
                'last_page' => $products->lastPage(),
                'per_page' => $products->perPage(),
                'total' => $products->total(),
            ],
        ]);
    }

    public function show(string $slug): JsonResponse
    {
        $product = $this->productRepository->findBySlug($slug);

        if (! $product || $product->status !== 'active') {
            return $this->error('Product not found.', 404);
        }

        $product->increment('views_count');

        return $this->success(new ProductResource($product));
    }

    public function suggestions(Request $request): JsonResponse
    {
        $request->validate(['q' => ['required', 'string', 'min:1']]);

        $products = $this->productRepository->query()
            ->where('status', 'active')
            ->where('name', 'like', "%{$request->q}%")
            ->limit(8)
            ->get(['id', 'name', 'slug', 'main_image', 'price', 'discount_price']);

        return $this->success(ProductResource::collection($products));
    }
}
