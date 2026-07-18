<?php

namespace Database\Seeders;

use App\Models\Category;
use Illuminate\Database\Seeder;
use Illuminate\Support\Str;

class CategorySeeder extends Seeder
{
    public function run(): void
    {
        $categories = [
            'Ayurvedic Medicines',
            'Herbal Supplements',
            'Immunity Boosters',
            'Digestive Care',
            'Skin Care',
            'Hair Care',
            'Personal Care',
            "Women's Wellness",
            "Men's Wellness",
            'Child Care',
            'Diabetes Care',
            'Heart Care',
            'Weight Management',
            'Liver Care',
            'Stress Relief',
            'Organic Products',
            'Wellness Products',
        ];

        foreach ($categories as $index => $name) {
            Category::firstOrCreate(
                ['slug' => Str::slug($name)],
                [
                    'name' => $name,
                    'description' => "Explore our range of {$name} formulated using traditional Ayurvedic principles and quality-tested herbal ingredients.",
                    'seo_title' => "{$name} | AyurLife",
                    'seo_description' => "Shop authentic {$name} online at AyurLife. Trusted Ayurvedic formulations for your wellness journey.",
                    'sort_order' => $index + 1,
                    'status' => 'active',
                ]
            );
        }
    }
}
