<?php

use Illuminate\Support\Facades\Route;
use Illuminate\Support\Facades\Storage;

Route::get('/', function () {
    return response()->json([
        'app' => 'AyurLife API',
        'status' => 'ok',
        'docs' => url('/api/v1/status'),
        'frontend' => config('app.frontend_url', env('FRONTEND_URL')),
    ]);
});

// Fallback storage file server. The public/storage symlink (or Windows junction)
// is the primary path and is what production web servers (Apache/Nginx) use directly.
// This route exists only as a safety net for `php artisan serve`, whose built-in
// dev router does not reliably resolve symlinked/junctioned directories on Windows.
Route::get('/storage/{path}', function (string $path) {
    abort_unless(Storage::disk('public')->exists($path), 404);

    return response(Storage::disk('public')->get($path))
        ->header('Content-Type', Storage::disk('public')->mimeType($path))
        ->header('Cache-Control', 'public, max-age=86400');
})->where('path', '.*');
