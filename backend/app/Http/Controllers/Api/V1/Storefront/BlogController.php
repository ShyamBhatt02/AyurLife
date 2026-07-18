<?php

namespace App\Http\Controllers\Api\V1\Storefront;

use App\Http\Controllers\Controller;
use App\Http\Resources\BlogResource;
use App\Models\Blog;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class BlogController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $query = Blog::where('status', 'published')->with('author')->latest('published_at');

        if ($request->filled('category')) {
            $query->where('category', $request->category);
        }

        $blogs = $query->paginate((int) $request->get('per_page', 9));

        return $this->success([
            'items' => BlogResource::collection($blogs->items()),
            'pagination' => [
                'current_page' => $blogs->currentPage(),
                'last_page' => $blogs->lastPage(),
                'total' => $blogs->total(),
            ],
        ]);
    }

    public function show(string $slug): JsonResponse
    {
        $blog = Blog::where('slug', $slug)->where('status', 'published')->with('author')->first();

        if (! $blog) {
            return $this->error('Blog post not found.', 404);
        }

        return $this->success(new BlogResource($blog));
    }
}
