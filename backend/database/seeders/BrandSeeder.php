<?php

namespace Database\Seeders;

use App\Models\Brand;
use Illuminate\Database\Seeder;
use Illuminate\Support\Str;

class BrandSeeder extends Seeder
{
    public function run(): void
    {
        $brands = [
            'AyurLife Originals' => 'Our in-house line of certified Ayurvedic formulations, crafted in GMP-certified facilities.',
            'Himalayan Herbs' => 'Herbal remedies sourced from the foothills of the Himalayas.',
            'Vedic Roots' => 'Time-tested classical Ayurvedic formulations rooted in ancient texts.',
            'Kerala Ayurveda Co.' => 'Traditional Kerala-style Ayurvedic oils, churnas, and rasayanas.',
            'Tulsi & Neem Naturals' => 'Skin and hair care crafted from purifying herbs like Tulsi and Neem.',
            'Shuddhi Wellness' => 'Modern Ayurvedic supplements for everyday wellness.',
            'Panchakarma Essentials' => 'Products inspired by traditional Panchakarma detox therapies.',
            'GreenVeda' => 'Certified organic Ayurvedic products grown without synthetic pesticides.',
        ];

        foreach ($brands as $name => $description) {
            Brand::firstOrCreate(
                ['slug' => Str::slug($name)],
                [
                    'name' => $name,
                    'description' => $description,
                    'status' => 'active',
                ]
            );
        }
    }
}
