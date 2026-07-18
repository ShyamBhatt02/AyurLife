<?php

namespace App\Http\Controllers\Api\V1\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\Product\StoreProductRequest;
use App\Http\Requests\Product\UpdateProductRequest;
use App\Http\Resources\ProductResource;
use App\Models\Product;
use App\Repositories\ProductRepository;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;

class ProductController extends Controller
{
    public function __construct(protected ProductRepository $productRepository) {}

    public function index(Request $request): JsonResponse
    {
        $query = Product::withTrashed()->with(['category', 'brand']);

        if ($request->filled('status')) {
            $query->where('status', $request->status);
        }

        if ($request->filled('search')) {
            $query->where(function ($q) use ($request) {
                $q->where('name', 'like', "%{$request->search}%")
                    ->orWhere('sku', 'like', "%{$request->search}%");
            });
        }

        $products = $query->latest()->paginate((int) $request->get('per_page', 15));

        return $this->success([
            'items' => ProductResource::collection($products->items()),
            'pagination' => [
                'current_page' => $products->currentPage(),
                'last_page' => $products->lastPage(),
                'total' => $products->total(),
            ],
        ]);
    }

    public function store(StoreProductRequest $request): JsonResponse
    {
        $data = $request->validated();
        $data['slug'] = $data['slug'] ?? Str::slug($data['name']);

        if ($request->hasFile('main_image')) {
            $data['main_image'] = $request->file('main_image')->store('products', 'public');
        }

        $product = Product::create($data);

        if ($request->hasFile('gallery_images')) {
            foreach ($request->file('gallery_images') as $index => $file) {
                $product->images()->create([
                    'image' => $file->store("products/{$product->id}", 'public'),
                    'sort_order' => $index,
                ]);
            }
        }

        return $this->success(new ProductResource($product->load(['category', 'brand', 'images'])), 'Product created successfully.', 201);
    }

    public function show(Product $product): JsonResponse
    {
        return $this->success(new ProductResource($product->load(['category', 'brand', 'images'])));
    }

    public function update(UpdateProductRequest $request, Product $product): JsonResponse
    {
        $data = $request->validated();

        if ($request->hasFile('main_image')) {
            if ($product->main_image) {
                Storage::disk('public')->delete($product->main_image);
            }
            $data['main_image'] = $request->file('main_image')->store('products', 'public');
        }

        $product->update($data);

        if ($request->hasFile('gallery_images')) {
            foreach ($request->file('gallery_images') as $index => $file) {
                $product->images()->create([
                    'image' => $file->store("products/{$product->id}", 'public'),
                    'sort_order' => $product->images()->count() + $index,
                ]);
            }
        }

        return $this->success(new ProductResource($product->refresh()->load(['category', 'brand', 'images'])), 'Product updated successfully.');
    }

    public function destroy(Product $product): JsonResponse
    {
        $product->delete();

        return $this->success(null, 'Product deleted successfully.');
    }

    public function restore(int $id): JsonResponse
    {
        $product = Product::withTrashed()->findOrFail($id);
        $product->restore();

        return $this->success(new ProductResource($product), 'Product restored successfully.');
    }

    public function forceDelete(int $id): JsonResponse
    {
        $product = Product::withTrashed()->findOrFail($id);

        if ($product->main_image) {
            Storage::disk('public')->delete($product->main_image);
        }

        $product->images->each(fn ($image) => Storage::disk('public')->delete($image->image));
        $product->forceDelete();

        return $this->success(null, 'Product permanently deleted.');
    }

    public function destroyImage(Product $product, int $imageId): JsonResponse
    {
        $image = $product->images()->findOrFail($imageId);
        Storage::disk('public')->delete($image->image);
        $image->delete();

        return $this->success(null, 'Image removed successfully.');
    }
}
