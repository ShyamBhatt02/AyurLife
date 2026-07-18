<?php

namespace App\Http\Controllers\Api\V1\Storefront;

use App\Http\Controllers\Controller;
use App\Http\Resources\BannerResource;
use App\Models\Banner;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class BannerController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $query = Banner::where('status', 'active')->orderBy('sort_order');

        if ($request->filled('position')) {
            $query->where('position', $request->position);
        }

        return $this->success(BannerResource::collection($query->get()));
    }
}
