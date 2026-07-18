<?php

namespace App\Http\Controllers\Api\V1\Storefront;

use App\Http\Controllers\Controller;
use App\Models\Blog;
use App\Models\Category;
use App\Models\Product;
use Illuminate\Http\Response;
use Illuminate\Support\Facades\Cache;

class SeoController extends Controller
{
    public function sitemap(): Response
    {
        $xml = Cache::remember('sitemap.xml', 3600, function () {
            $frontendUrl = rtrim(config('app.frontend_url', env('FRONTEND_URL', 'http://localhost:5173')), '/');

            $urls = collect([[
                'loc' => $frontendUrl,
                'changefreq' => 'daily',
                'priority' => '1.0',
            ]]);

            $urls = $urls->merge(
                Category::where('status', 'active')->get()->map(fn ($c) => [
                    'loc' => "{$frontendUrl}/category/{$c->slug}",
                    'changefreq' => 'weekly',
                    'priority' => '0.8',
                ])
            );

            $urls = $urls->merge(
                Product::where('status', 'active')->get()->map(fn ($p) => [
                    'loc' => "{$frontendUrl}/product/{$p->slug}",
                    'changefreq' => 'weekly',
                    'priority' => '0.9',
                ])
            );

            $urls = $urls->merge(
                Blog::where('status', 'published')->get()->map(fn ($b) => [
                    'loc' => "{$frontendUrl}/blog/{$b->slug}",
                    'changefreq' => 'monthly',
                    'priority' => '0.6',
                ])
            );

            $xml = '<?xml version="1.0" encoding="UTF-8"?>'."\n";
            $xml .= '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'."\n";

            foreach ($urls as $url) {
                $xml .= '<url><loc>'.e($url['loc']).'</loc><changefreq>'.$url['changefreq'].'</changefreq><priority>'.$url['priority'].'</priority></url>'."\n";
            }

            $xml .= '</urlset>';

            return $xml;
        });

        return response($xml, 200)->header('Content-Type', 'application/xml');
    }

    public function robots(): Response
    {
        $frontendUrl = rtrim(config('app.frontend_url', env('FRONTEND_URL', 'http://localhost:5173')), '/');

        $content = "User-agent: *\nAllow: /\nDisallow: /account\nDisallow: /checkout\nSitemap: {$frontendUrl}/sitemap.xml\n";

        return response($content, 200)->header('Content-Type', 'text/plain');
    }
}
