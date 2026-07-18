<?php

namespace App\Http\Controllers\Api\V1\Storefront;

use App\Http\Controllers\Controller;
use App\Http\Resources\CategoryResource;
use App\Repositories\CategoryRepository;
use Illuminate\Http\JsonResponse;

class CategoryController extends Controller
{
    public function __construct(protected CategoryRepository $categoryRepository) {}

    public function index(): JsonResponse
    {
        return $this->success(CategoryResource::collection($this->categoryRepository->topLevel()));
    }

    public function show(string $slug): JsonResponse
    {
        $category = $this->categoryRepository->findBySlug($slug);

        if (! $category) {
            return $this->error('Category not found.', 404);
        }

        return $this->success(new CategoryResource($category->load('children')));
    }
}
