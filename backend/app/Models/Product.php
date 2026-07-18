<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\MorphMany;
use Illuminate\Database\Eloquent\SoftDeletes;

class Product extends Model
{
    use HasFactory, SoftDeletes;

    protected $fillable = [
        'category_id',
        'subcategory_id',
        'brand_id',
        'name',
        'slug',
        'sku',
        'short_description',
        'description',
        'benefits',
        'ingredients',
        'usage_instructions',
        'side_effects',
        'faqs',
        'price',
        'discount_price',
        'stock',
        'weight',
        'weight_unit',
        'form',
        'pack_size',
        'shelf_life',
        'main_image',
        'is_featured',
        'is_trending',
        'is_best_seller',
        'is_new_arrival',
        'status',
        'seo_title',
        'seo_description',
        'tags',
        'average_rating',
        'reviews_count',
        'views_count',
    ];

    protected function casts(): array
    {
        return [
            'benefits' => 'array',
            'ingredients' => 'array',
            'faqs' => 'array',
            'tags' => 'array',
            'price' => 'decimal:2',
            'discount_price' => 'decimal:2',
            'average_rating' => 'decimal:2',
            'is_featured' => 'boolean',
            'is_trending' => 'boolean',
            'is_best_seller' => 'boolean',
            'is_new_arrival' => 'boolean',
        ];
    }

    public function category(): BelongsTo
    {
        return $this->belongsTo(Category::class);
    }

    public function subcategory(): BelongsTo
    {
        return $this->belongsTo(Category::class, 'subcategory_id');
    }

    public function brand(): BelongsTo
    {
        return $this->belongsTo(Brand::class);
    }

    public function images(): HasMany
    {
        return $this->hasMany(ProductImage::class)->orderBy('sort_order');
    }

    public function reviews(): MorphMany
    {
        return $this->morphMany(Review::class, 'reviewable');
    }

    public function orderItems(): HasMany
    {
        return $this->hasMany(OrderItem::class);
    }
}
