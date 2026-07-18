<?php

namespace App\Http\Requests\Product;

use Illuminate\Foundation\Http\FormRequest;

class StoreProductRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'category_id' => ['required', 'exists:categories,id'],
            'subcategory_id' => ['nullable', 'exists:categories,id'],
            'brand_id' => ['nullable', 'exists:brands,id'],
            'name' => ['required', 'string', 'max:255'],
            'slug' => ['nullable', 'string', 'max:255', 'unique:products,slug'],
            'sku' => ['required', 'string', 'max:100', 'unique:products,sku'],
            'short_description' => ['nullable', 'string', 'max:500'],
            'description' => ['nullable', 'string'],
            'benefits' => ['nullable', 'array'],
            'ingredients' => ['nullable', 'array'],
            'usage_instructions' => ['nullable', 'string'],
            'side_effects' => ['nullable', 'string'],
            'faqs' => ['nullable', 'array'],
            'price' => ['required', 'numeric', 'min:0'],
            'discount_price' => ['nullable', 'numeric', 'min:0', 'lt:price'],
            'stock' => ['required', 'integer', 'min:0'],
            'weight' => ['nullable', 'numeric', 'min:0'],
            'weight_unit' => ['nullable', 'string', 'max:10'],
            'form' => ['nullable', 'string', 'max:50'],
            'pack_size' => ['nullable', 'string', 'max:100'],
            'shelf_life' => ['nullable', 'string', 'max:100'],
            'main_image' => ['nullable', 'image', 'max:2048'],
            'gallery_images' => ['nullable', 'array'],
            'gallery_images.*' => ['image', 'max:2048'],
            'is_featured' => ['boolean'],
            'is_trending' => ['boolean'],
            'is_best_seller' => ['boolean'],
            'is_new_arrival' => ['boolean'],
            'status' => ['required', 'in:active,inactive,draft'],
            'seo_title' => ['nullable', 'string', 'max:60'],
            'seo_description' => ['nullable', 'string', 'max:160'],
            'tags' => ['nullable', 'array'],
        ];
    }
}
