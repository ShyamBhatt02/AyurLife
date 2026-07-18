<?php

namespace Database\Seeders;

use App\Models\Banner;
use Illuminate\Database\Seeder;

class BannerSeeder extends Seeder
{
    public function run(): void
    {
        $banners = [
            [
                'title' => 'Rooted in Tradition, Backed by Science',
                'subtitle' => 'Discover authentic Ayurvedic wellness products crafted for modern living.',
                'image' => 'banners/hero-1.jpg',
                'link' => '/shop',
                'button_text' => 'Shop Now',
                'position' => 'hero',
                'sort_order' => 1,
            ],
            [
                'title' => 'Immunity Season Sale',
                'subtitle' => 'Flat 20% off on all Immunity Booster ranges.',
                'image' => 'banners/hero-2.jpg',
                'link' => '/category/immunity-boosters',
                'button_text' => 'Explore Offers',
                'position' => 'hero',
                'sort_order' => 2,
            ],
            [
                'title' => 'New: Stress Relief Collection',
                'subtitle' => 'Ashwagandha, Brahmi and more for a calmer mind.',
                'image' => 'banners/hero-3.jpg',
                'link' => '/category/stress-relief',
                'button_text' => 'View Collection',
                'position' => 'hero',
                'sort_order' => 3,
            ],
            [
                'title' => 'Free Shipping on Orders Above ₹599',
                'subtitle' => 'Across India, no coupon needed.',
                'image' => 'banners/promo-1.jpg',
                'link' => '/shop',
                'button_text' => 'Start Shopping',
                'position' => 'promo',
                'sort_order' => 1,
            ],
        ];

        foreach ($banners as $banner) {
            Banner::firstOrCreate(['title' => $banner['title']], $banner + ['status' => 'active']);
        }
    }
}
