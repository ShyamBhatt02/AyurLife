<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class ProductResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'category' => new CategoryResource($this->whenLoaded('category')),
            'subcategory' => new CategoryResource($this->whenLoaded('subcategory')),
            'brand' => new BrandResource($this->whenLoaded('brand')),
            'name' => $this->name,
            'slug' => $this->slug,
            'sku' => $this->sku,
            'short_description' => $this->short_description,
            'description' => $this->description,
            'benefits' => $this->benefits,
            'ingredients' => $this->ingredients,
            'usage_instructions' => $this->usage_instructions,
            'side_effects' => $this->side_effects,
            'faqs' => $this->faqs,
            'price' => (float) $this->price,
            'discount_price' => $this->discount_price ? (float) $this->discount_price : null,
            'effective_price' => (float) ($this->discount_price ?? $this->price),
            'discount_percentage' => $this->discount_price
                ? (int) round((($this->price - $this->discount_price) / $this->price) * 100)
                : 0,
            'stock' => $this->stock,
            'in_stock' => $this->stock > 0,
            'weight' => $this->weight,
            'weight_unit' => $this->weight_unit,
            'form' => $this->form,
            'pack_size' => $this->pack_size,
            'shelf_life' => $this->shelf_life,
            'main_image' => $this->main_image,
            'images' => ProductImageResource::collection($this->whenLoaded('images')),
            'is_featured' => $this->is_featured,
            'is_trending' => $this->is_trending,
            'is_best_seller' => $this->is_best_seller,
            'is_new_arrival' => $this->is_new_arrival,
            'status' => $this->status,
            'seo_title' => $this->seo_title,
            'seo_description' => $this->seo_description,
            'tags' => $this->tags,
            'average_rating' => (float) $this->average_rating,
            'reviews_count' => $this->reviews_count,
            'reviews' => ReviewResource::collection($this->whenLoaded('reviews')),
            'created_at' => $this->created_at,
        ];
    }
}
