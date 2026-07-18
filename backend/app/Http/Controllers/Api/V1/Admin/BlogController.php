<?php

namespace App\Http\Controllers\Api\V1\Admin;

use App\Http\Controllers\Controller;
use App\Http\Resources\BlogResource;
use App\Models\Blog;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;

class BlogController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        return $this->success(BlogResource::collection(
            Blog::withTrashed()->with('author')->latest()->paginate((int) $request->get('per_page', 20))
        ));
    }

    public function store(Request $request): JsonResponse
    {
        $data = $this->validated($request);
        $data['slug'] = $data['slug'] ?? Str::slug($data['title']);
        $data['user_id'] = $request->user()->id;

        if ($request->hasFile('featured_image')) {
            $data['featured_image'] = $request->file('featured_image')->store('blogs', 'public');
        }

        if (($data['status'] ?? 'draft') === 'published') {
            $data['published_at'] = now();
        }

        $blog = Blog::create($data);

        return $this->success(new BlogResource($blog), 'Blog post created successfully.', 201);
    }

    public function show(Blog $blog): JsonResponse
    {
        return $this->success(new BlogResource($blog->load('author')));
    }

    public function update(Request $request, Blog $blog): JsonResponse
    {
        $data = $this->validated($request, $blog->id, true);

        if ($request->hasFile('featured_image')) {
            if ($blog->featured_image) {
                Storage::disk('public')->delete($blog->featured_image);
            }
            $data['featured_image'] = $request->file('featured_image')->store('blogs', 'public');
        }

        if (($data['status'] ?? $blog->status) === 'published' && $blog->status !== 'published') {
            $data['published_at'] = now();
        }

        $blog->update($data);

        return $this->success(new BlogResource($blog->refresh()), 'Blog post updated successfully.');
    }

    public function destroy(Blog $blog): JsonResponse
    {
        $blog->delete();

        return $this->success(null, 'Blog post deleted successfully.');
    }

    protected function validated(Request $request, ?int $ignoreId = null, bool $partial = false): array
    {
        $required = $partial ? 'sometimes|required' : 'required';

        return $request->validate([
            'title' => [$required, 'string', 'max:255'],
            'slug' => ['nullable', 'string', 'max:255', Rule::unique('blogs', 'slug')->ignore($ignoreId)],
            'excerpt' => ['nullable', 'string', 'max:500'],
            'content' => [$required, 'string'],
            'featured_image' => ['nullable', 'image', 'max:2048'],
            'category' => ['nullable', 'string', 'max:100'],
            'tags' => ['nullable', 'array'],
            'seo_title' => ['nullable', 'string', 'max:60'],
            'seo_description' => ['nullable', 'string', 'max:160'],
            'status' => [$required, 'in:published,draft'],
        ]);
    }
}
