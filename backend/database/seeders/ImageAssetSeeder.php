<?php

namespace Database\Seeders;

use App\Models\Banner;
use App\Models\Blog;
use App\Models\Category;
use App\Models\Product;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Storage;

class ImageAssetSeeder extends Seeder
{
    /**
     * Generates lightweight branded SVG placeholder art and wires it up as the
     * main_image/image for every seeded product, banner, category, and blog post
     * so the storefront/admin never render a broken <img> tag.
     */
    public function run(): void
    {
        $this->seedProductImages();
        $this->seedBrandImages();
        $this->seedBannerImages();
        $this->seedCategoryImages();
        $this->seedBlogImages();
    }

    /**
     * Each palette entry is a strong two-stop background gradient paired with a
     * solid accent used for the icon. Accent is always dark enough to read clearly
     * against the white icon badge, regardless of which background it lands on.
     */
    protected function palette(): array
    {
        return [
            ['bg1' => '#7ea86a', 'bg2' => '#38562d', 'accent' => '#2f4626'],
            ['bg1' => '#f4bd4c', 'bg2' => '#b56a0d', 'accent' => '#7a4708'],
            ['bg1' => '#f0b79a', 'bg2' => '#a3461f', 'accent' => '#7a3216'],
            ['bg1' => '#7fc4a8', 'bg2' => '#1f5c44', 'accent' => '#153e2d'],
            ['bg1' => '#c7a3e8', 'bg2' => '#6a3fa0', 'accent' => '#4a2b73'],
            ['bg1' => '#f3a583', 'bg2' => '#c1592f', 'accent' => '#8f3f1f'],
        ];
    }

    protected function icons(): array
    {
        // Bold, simple silhouettes with generous stroke weight so they stay legible at small sizes.
        return [
            'bottle' => '<path d="M84 6h32v22c14 8 22 22 22 36v106a14 14 0 0 1-14 14H76a14 14 0 0 1-14-14V64c0-14 8-28 22-36V6Z" /><rect x="80" y="2" width="40" height="14" rx="4" />',
            'leaf' => '<path d="M100 18c46 0 76 34 76 80-46 0-76-34-76-80Zm0 0c-46 0-76 34-76 80 46 0 76-34 76-80Z" /><path d="M100 22v150" stroke-width="8" stroke="currentColor" fill="none" stroke-linecap="round" />',
            'jar' => '<rect x="52" y="56" width="96" height="108" rx="18" /><rect x="64" y="30" width="72" height="28" rx="8" /><rect x="70" y="86" width="60" height="10" rx="5" fill="white" opacity="0.5" /><rect x="70" y="106" width="44" height="10" rx="5" fill="white" opacity="0.5" />',
            'capsule' => '<rect x="30" y="86" width="140" height="48" rx="24" transform="rotate(-24 100 110)" /><line x1="70" y1="70" x2="130" y2="150" stroke="white" stroke-width="6" opacity="0.5" />',
            'droplet' => '<path d="M100 14c32 42 50 70 50 96a50 50 0 1 1-100 0c0-26 18-54 50-96Z" /><ellipse cx="84" cy="118" rx="10" ry="16" fill="white" opacity="0.45" />',
            'mortar' => '<path d="M40 100h120l-14 46a24 24 0 0 1-23 18H77a24 24 0 0 1-23-18L40 100Z" /><ellipse cx="100" cy="98" rx="62" ry="12" /><circle cx="150" cy="40" r="10" /><path d="M140 52 154 96" stroke="currentColor" stroke-width="12" stroke-linecap="round" />',
        ];
    }

    protected function svg(array $colors, string $icon, int $w = 800, int $h = 800): string
    {
        $cx = (int) round($w / 2);
        $cy = (int) round($h * 0.46);
        $badgeR = (int) round(min($w, $h) * 0.3);
        $iconScale = round((min($w, $h) / 800) * 2.1, 2);
        $iconTranslateX = $cx - (int) round(100 * $iconScale);
        $iconTranslateY = $cy - (int) round(100 * $iconScale);

        return <<<SVG
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {$w} {$h}" width="{$w}" height="{$h}">
    <defs>
        <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="{$colors['bg1']}" />
            <stop offset="100%" stop-color="{$colors['bg2']}" />
        </linearGradient>
        <filter id="s" x="-50%" y="-50%" width="200%" height="200%">
            <feDropShadow dx="0" dy="8" stdDeviation="14" flood-color="#000000" flood-opacity="0.18" />
        </filter>
    </defs>
    <rect width="{$w}" height="{$h}" fill="url(#g)" />
    <circle cx="{$cx}" cy="{$cy}" r="{$badgeR}" fill="#ffffff" filter="url(#s)" />
    <g transform="translate({$iconTranslateX},{$iconTranslateY}) scale({$iconScale})" fill="{$colors['accent']}" color="{$colors['accent']}">
        {$icon}
    </g>
</svg>
SVG;
    }

    protected function seedProductImages(): void
    {
        $palette = $this->palette();
        $icons = array_values($this->icons());

        Product::withTrashed()->chunk(50, function ($products) use ($palette, $icons) {
            foreach ($products as $index => $product) {
                $colors = $palette[$index % count($palette)];
                $icon = $icons[$index % count($icons)];
                $svg = $this->svg($colors, $icon);

                $path = "products/{$product->slug}.svg";
                Storage::disk('public')->put($path, $svg);
                $product->forceFill(['main_image' => $path])->saveQuietly();
            }
        });
    }

    protected function seedBrandImages(): void
    {
        $palette = $this->palette();
        $icons = array_values($this->icons());

        \App\Models\Brand::withTrashed()->get()->each(function ($brand, $index) use ($palette, $icons) {
            $colors = $palette[$index % count($palette)];
            $icon = $icons[$index % count($icons)];
            $svg = $this->svg($colors, $icon, 400, 400);

            $path = "brands/{$brand->slug}.svg";
            Storage::disk('public')->put($path, $svg);
            $brand->forceFill(['logo' => $path])->saveQuietly();
        });
    }

    protected function seedBannerImages(): void
    {
        $palette = $this->palette();

        Banner::all()->each(function ($banner, $index) use ($palette) {
            $colors = $palette[$index % count($palette)];
            $svg = $this->svg($colors, $this->icons()['leaf'], 1600, 700);

            $path = 'banners/'.str($banner->title)->slug().'.svg';
            Storage::disk('public')->put($path, $svg);
            $banner->forceFill(['image' => $path])->saveQuietly();
        });
    }

    protected function seedCategoryImages(): void
    {
        $palette = $this->palette();
        $icons = array_values($this->icons());

        Category::all()->each(function ($category, $index) use ($palette, $icons) {
            $colors = $palette[$index % count($palette)];
            $icon = $icons[$index % count($icons)];
            $svg = $this->svg($colors, $icon, 600, 600);

            $path = "categories/{$category->slug}.svg";
            Storage::disk('public')->put($path, $svg);
            $category->forceFill(['image' => $path])->saveQuietly();
        });
    }

    protected function seedBlogImages(): void
    {
        $palette = $this->palette();

        Blog::withTrashed()->get()->each(function ($blog, $index) use ($palette) {
            $colors = $palette[$index % count($palette)];
            $svg = $this->svg($colors, $this->icons()['leaf'], 1000, 600);

            $path = "blogs/{$blog->slug}.svg";
            Storage::disk('public')->put($path, $svg);
            $blog->forceFill(['featured_image' => $path])->saveQuietly();
        });
    }
}
