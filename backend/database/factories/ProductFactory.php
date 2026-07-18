<?php

namespace Database\Factories;

use App\Models\Brand;
use App\Models\Category;
use App\Models\Product;
use Illuminate\Database\Eloquent\Factories\Factory;
use Illuminate\Support\Str;

/**
 * @extends Factory<Product>
 */
class ProductFactory extends Factory
{
    public function definition(): array
    {
        $name = fake()->unique()->words(3, true).' Ayurvedic Formula';

        return [
            'category_id' => Category::factory(),
            'brand_id' => Brand::factory(),
            'name' => ucfirst($name),
            'slug' => Str::slug($name).'-'.fake()->unique()->numberBetween(1, 100000),
            'sku' => 'SKU-'.strtoupper(Str::random(8)),
            'short_description' => fake()->sentence(),
            'description' => fake()->paragraph(),
            'benefits' => [fake()->sentence(), fake()->sentence()],
            'ingredients' => [fake()->word(), fake()->word()],
            'price' => fake()->randomFloat(2, 100, 999),
            'discount_price' => null,
            'stock' => fake()->numberBetween(10, 100),
            'form' => 'Tablet',
            'pack_size' => '60 Tablets',
            'main_image' => null,
            'status' => 'active',
        ];
    }
}
