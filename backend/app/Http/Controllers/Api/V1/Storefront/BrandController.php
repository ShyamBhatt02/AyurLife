<?php

namespace App\Http\Controllers\Api\V1\Storefront;

use App\Http\Controllers\Controller;
use App\Http\Resources\BrandResource;
use App\Repositories\BrandRepository;
use Illuminate\Http\JsonResponse;

class BrandController extends Controller
{
    public function __construct(protected BrandRepository $brandRepository) {}

    public function index(): JsonResponse
    {
        return $this->success(BrandResource::collection(
            $this->brandRepository->query()->where('status', 'active')->orderBy('name')->get()
        ));
    }

    public function show(string $slug): JsonResponse
    {
        $brand = $this->brandRepository->findBySlug($slug);

        if (! $brand) {
            return $this->error('Brand not found.', 404);
        }

        return $this->success(new BrandResource($brand));
    }
}
