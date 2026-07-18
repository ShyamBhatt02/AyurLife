<?php

use App\Http\Controllers\Api\V1\Admin\AdminUserController;
use App\Http\Controllers\Api\V1\Admin\BannerController as AdminBannerController;
use App\Http\Controllers\Api\V1\Admin\BlogController as AdminBlogController;
use App\Http\Controllers\Api\V1\Admin\BrandController as AdminBrandController;
use App\Http\Controllers\Api\V1\Admin\CategoryController as AdminCategoryController;
use App\Http\Controllers\Api\V1\Admin\ContactMessageController;
use App\Http\Controllers\Api\V1\Admin\CouponController as AdminCouponController;
use App\Http\Controllers\Api\V1\Admin\CustomerController;
use App\Http\Controllers\Api\V1\Admin\DashboardController;
use App\Http\Controllers\Api\V1\Admin\NewsletterController as AdminNewsletterController;
use App\Http\Controllers\Api\V1\Admin\OrderController as AdminOrderController;
use App\Http\Controllers\Api\V1\Admin\ProductController as AdminProductController;
use App\Http\Controllers\Api\V1\Admin\ReviewController as AdminReviewController;
use App\Http\Controllers\Api\V1\Admin\RoleController;
use App\Http\Controllers\Api\V1\Admin\SettingController;
use App\Http\Controllers\Api\V1\Auth\AuthController;
use App\Http\Controllers\Api\V1\Storefront\AddressController;
use App\Http\Controllers\Api\V1\Storefront\BannerController;
use App\Http\Controllers\Api\V1\Storefront\BlogController;
use App\Http\Controllers\Api\V1\Storefront\BrandController;
use App\Http\Controllers\Api\V1\Storefront\CartController;
use App\Http\Controllers\Api\V1\Storefront\CategoryController;
use App\Http\Controllers\Api\V1\Storefront\ContactController;
use App\Http\Controllers\Api\V1\Storefront\CouponController;
use App\Http\Controllers\Api\V1\Storefront\NewsletterController;
use App\Http\Controllers\Api\V1\Storefront\OrderController;
use App\Http\Controllers\Api\V1\Storefront\ProductController;
use App\Http\Controllers\Api\V1\Storefront\ReviewController;
use App\Http\Controllers\Api\V1\Storefront\SeoController;
use App\Http\Controllers\Api\V1\Storefront\WishlistController;
use App\Http\Controllers\Api\V1\WebhookController;
use Illuminate\Support\Facades\Route;

Route::get('/status', fn () => response()->json(['status' => 'ok', 'app' => 'AyurLife API']));

Route::prefix('v1')->group(function () {

    // Public SEO
    Route::get('/sitemap.xml', [SeoController::class, 'sitemap']);
    Route::get('/robots.txt', [SeoController::class, 'robots']);

    // Auth
    Route::prefix('auth')->group(function () {
        Route::post('/register', [AuthController::class, 'register']);
        Route::post('/login', [AuthController::class, 'login']);
        Route::post('/forgot-password', [AuthController::class, 'forgotPassword']);
        Route::post('/reset-password', [AuthController::class, 'resetPassword']);

        Route::middleware('auth:sanctum')->group(function () {
            Route::post('/logout', [AuthController::class, 'logout']);
            Route::get('/me', [AuthController::class, 'me']);
            Route::put('/profile', [AuthController::class, 'updateProfile']);
            Route::put('/change-password', [AuthController::class, 'changePassword']);
        });
    });

    // Catalog (public)
    Route::get('/categories', [CategoryController::class, 'index']);
    Route::get('/categories/{slug}', [CategoryController::class, 'show']);
    Route::get('/brands', [BrandController::class, 'index']);
    Route::get('/brands/{slug}', [BrandController::class, 'show']);
    Route::get('/products', [ProductController::class, 'index']);
    Route::get('/products/suggestions', [ProductController::class, 'suggestions']);
    Route::get('/products/{slug}', [ProductController::class, 'show']);
    Route::get('/products/{product}/reviews', [ReviewController::class, 'index']);

    // CMS (public)
    Route::get('/banners', [BannerController::class, 'index']);
    Route::get('/blogs', [BlogController::class, 'index']);
    Route::get('/blogs/{slug}', [BlogController::class, 'show']);
    Route::post('/newsletter/subscribe', [NewsletterController::class, 'subscribe']);
    Route::post('/contact', [ContactController::class, 'store']);

    // Payment webhooks (public, verified internally by each gateway)
    Route::post('/webhooks/{gateway}', [WebhookController::class, 'handle']);

    // Authenticated customer routes
    Route::middleware('auth:sanctum')->group(function () {
        Route::post('/products/{product}/reviews', [ReviewController::class, 'store']);

        Route::get('/cart', [CartController::class, 'index']);
        Route::post('/cart/items', [CartController::class, 'store']);
        Route::put('/cart/items/{itemId}', [CartController::class, 'update']);
        Route::delete('/cart/items/{itemId}', [CartController::class, 'destroy']);
        Route::delete('/cart', [CartController::class, 'clear']);

        Route::get('/wishlist', [WishlistController::class, 'index']);
        Route::post('/wishlist/{productId}', [WishlistController::class, 'store']);
        Route::delete('/wishlist/{productId}', [WishlistController::class, 'destroy']);

        Route::post('/coupons/validate', [CouponController::class, 'validateCoupon']);

        Route::apiResource('addresses', AddressController::class)->except(['show']);

        Route::get('/orders', [OrderController::class, 'index']);
        Route::post('/orders', [OrderController::class, 'store']);
        Route::get('/orders/{orderNumber}', [OrderController::class, 'show']);
        Route::post('/orders/{orderNumber}/cancel', [OrderController::class, 'cancel']);
        Route::get('/orders/{orderNumber}/invoice', [OrderController::class, 'invoice']);
    });

    // Admin routes (role-gated)
    Route::prefix('admin')->middleware(['auth:sanctum', 'role:super-admin|admin|manager'])->group(function () {
        Route::get('/dashboard/stats', [DashboardController::class, 'stats'])->middleware('permission:dashboard.view');
        Route::get('/dashboard/sales-analytics', [DashboardController::class, 'salesAnalytics'])->middleware('permission:dashboard.view');

        Route::middleware('permission:products.view')->group(function () {
            Route::get('/products', [AdminProductController::class, 'index']);
            Route::get('/products/{product}', [AdminProductController::class, 'show']);
        });
        Route::post('/products', [AdminProductController::class, 'store'])->middleware('permission:products.create');
        Route::post('/products/{product}', [AdminProductController::class, 'update'])->middleware('permission:products.edit');
        Route::delete('/products/{product}', [AdminProductController::class, 'destroy'])->middleware('permission:products.delete');
        Route::post('/products/{id}/restore', [AdminProductController::class, 'restore'])->middleware('permission:products.delete');
        Route::delete('/products/{id}/force', [AdminProductController::class, 'forceDelete'])->middleware('permission:products.delete');
        Route::delete('/products/{product}/images/{imageId}', [AdminProductController::class, 'destroyImage'])->middleware('permission:products.edit');

        Route::middleware('permission:categories.view')->group(function () {
            Route::get('/categories', [AdminCategoryController::class, 'index']);
            Route::get('/categories/{category}', [AdminCategoryController::class, 'show']);
        });
        Route::post('/categories', [AdminCategoryController::class, 'store'])->middleware('permission:categories.create');
        Route::post('/categories/{category}', [AdminCategoryController::class, 'update'])->middleware('permission:categories.edit');
        Route::delete('/categories/{category}', [AdminCategoryController::class, 'destroy'])->middleware('permission:categories.delete');
        Route::post('/categories/{id}/restore', [AdminCategoryController::class, 'restore'])->middleware('permission:categories.delete');

        Route::middleware('permission:brands.view')->group(function () {
            Route::get('/brands', [AdminBrandController::class, 'index']);
            Route::get('/brands/{brand}', [AdminBrandController::class, 'show']);
        });
        Route::post('/brands', [AdminBrandController::class, 'store'])->middleware('permission:brands.create');
        Route::post('/brands/{brand}', [AdminBrandController::class, 'update'])->middleware('permission:brands.edit');
        Route::delete('/brands/{brand}', [AdminBrandController::class, 'destroy'])->middleware('permission:brands.delete');

        Route::middleware('permission:orders.view')->group(function () {
            Route::get('/orders', [AdminOrderController::class, 'index']);
            Route::get('/orders/{order}', [AdminOrderController::class, 'show']);
        });
        Route::put('/orders/{order}/status', [AdminOrderController::class, 'updateStatus'])->middleware('permission:orders.edit');
        Route::put('/orders/{order}/payment-status', [AdminOrderController::class, 'updatePaymentStatus'])->middleware('permission:orders.edit');

        Route::middleware('permission:customers.view')->group(function () {
            Route::get('/customers', [CustomerController::class, 'index']);
            Route::get('/customers/{customer}', [CustomerController::class, 'show']);
        });
        Route::put('/customers/{customer}/status', [CustomerController::class, 'updateStatus'])->middleware('permission:customers.edit');
        Route::delete('/customers/{customer}', [CustomerController::class, 'destroy'])->middleware('permission:customers.delete');

        Route::middleware('permission:reviews.view')->group(function () {
            Route::get('/reviews', [AdminReviewController::class, 'index']);
        });
        Route::put('/reviews/{review}/approve', [AdminReviewController::class, 'approve'])->middleware('permission:reviews.edit');
        Route::delete('/reviews/{review}', [AdminReviewController::class, 'destroy'])->middleware('permission:reviews.delete');

        Route::middleware('permission:coupons.view')->group(function () {
            Route::get('/coupons', [AdminCouponController::class, 'index']);
            Route::get('/coupons/{coupon}', [AdminCouponController::class, 'show']);
        });
        Route::post('/coupons', [AdminCouponController::class, 'store'])->middleware('permission:coupons.create');
        Route::put('/coupons/{coupon}', [AdminCouponController::class, 'update'])->middleware('permission:coupons.edit');
        Route::delete('/coupons/{coupon}', [AdminCouponController::class, 'destroy'])->middleware('permission:coupons.delete');

        Route::middleware('permission:banners.view')->group(function () {
            Route::get('/banners', [AdminBannerController::class, 'index']);
        });
        Route::post('/banners', [AdminBannerController::class, 'store'])->middleware('permission:banners.create');
        Route::post('/banners/{banner}', [AdminBannerController::class, 'update'])->middleware('permission:banners.edit');
        Route::delete('/banners/{banner}', [AdminBannerController::class, 'destroy'])->middleware('permission:banners.delete');

        Route::middleware('permission:blogs.view')->group(function () {
            Route::get('/blogs', [AdminBlogController::class, 'index']);
            Route::get('/blogs/{blog}', [AdminBlogController::class, 'show']);
        });
        Route::post('/blogs', [AdminBlogController::class, 'store'])->middleware('permission:blogs.create');
        Route::post('/blogs/{blog}', [AdminBlogController::class, 'update'])->middleware('permission:blogs.edit');
        Route::delete('/blogs/{blog}', [AdminBlogController::class, 'destroy'])->middleware('permission:blogs.delete');

        Route::middleware('permission:newsletter.view')->group(function () {
            Route::get('/newsletter', [AdminNewsletterController::class, 'index']);
        });
        Route::delete('/newsletter/{newsletter}', [AdminNewsletterController::class, 'destroy'])->middleware('permission:newsletter.delete');

        Route::middleware('permission:contact-messages.view')->group(function () {
            Route::get('/contact-messages', [ContactMessageController::class, 'index']);
            Route::get('/contact-messages/{contactMessage}', [ContactMessageController::class, 'show']);
        });
        Route::put('/contact-messages/{contactMessage}/reply', [ContactMessageController::class, 'markReplied'])->middleware('permission:contact-messages.reply');
        Route::delete('/contact-messages/{contactMessage}', [ContactMessageController::class, 'destroy'])->middleware('permission:contact-messages.delete');

        Route::middleware('permission:settings.view')->group(function () {
            Route::get('/settings', [SettingController::class, 'index']);
        });
        Route::put('/settings', [SettingController::class, 'update'])->middleware('permission:settings.edit');

        Route::middleware('permission:roles.view')->group(function () {
            Route::get('/roles', [RoleController::class, 'index']);
            Route::get('/permissions', [RoleController::class, 'permissions']);
        });
        Route::post('/roles', [RoleController::class, 'store'])->middleware('permission:roles.create');
        Route::put('/roles/{role}', [RoleController::class, 'update'])->middleware('permission:roles.edit');
        Route::delete('/roles/{role}', [RoleController::class, 'destroy'])->middleware('permission:roles.delete');

        Route::middleware('role:super-admin')->group(function () {
            Route::get('/admins', [AdminUserController::class, 'index']);
            Route::post('/admins', [AdminUserController::class, 'store']);
            Route::put('/admins/{admin}/role', [AdminUserController::class, 'updateRole']);
            Route::delete('/admins/{admin}', [AdminUserController::class, 'destroy']);
        });
    });
});
