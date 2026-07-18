<?php

namespace App\Services;

use App\Models\Cart;
use App\Models\Product;
use App\Repositories\CartRepository;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class CartService
{
    public function __construct(protected CartRepository $cartRepository) {}

    public function getCart(int $userId): Cart
    {
        return $this->cartRepository->firstOrCreateForUser($userId)->load('items.product.images');
    }

    public function addItem(int $userId, int $productId, int $quantity): Cart
    {
        $product = Product::findOrFail($productId);

        if ($product->status !== 'active') {
            throw ValidationException::withMessages(['product_id' => 'This product is not available.']);
        }

        if ($product->stock < $quantity) {
            throw ValidationException::withMessages(['quantity' => 'Insufficient stock for this product.']);
        }

        return DB::transaction(function () use ($userId, $product, $quantity) {
            $cart = $this->cartRepository->firstOrCreateForUser($userId);

            $item = $cart->items()->where('product_id', $product->id)->first();
            $price = $product->discount_price ?? $product->price;

            if ($item) {
                $item->update([
                    'quantity' => $item->quantity + $quantity,
                    'price' => $price,
                ]);
            } else {
                $cart->items()->create([
                    'product_id' => $product->id,
                    'quantity' => $quantity,
                    'price' => $price,
                ]);
            }

            return $cart->load('items.product.images');
        });
    }

    public function updateItem(int $userId, int $itemId, int $quantity): Cart
    {
        $cart = $this->cartRepository->firstOrCreateForUser($userId);
        $item = $cart->items()->findOrFail($itemId);

        if ($item->product->stock < $quantity) {
            throw ValidationException::withMessages(['quantity' => 'Insufficient stock for this product.']);
        }

        $item->update(['quantity' => $quantity]);

        return $cart->load('items.product.images');
    }

    public function removeItem(int $userId, int $itemId): Cart
    {
        $cart = $this->cartRepository->firstOrCreateForUser($userId);
        $cart->items()->findOrFail($itemId)->delete();

        return $cart->load('items.product.images');
    }

    public function clear(int $userId): void
    {
        $cart = $this->cartRepository->firstOrCreateForUser($userId);
        $cart->items()->delete();
    }

    public function totals(Cart $cart): array
    {
        $subtotal = $cart->items->sum(fn ($item) => $item->price * $item->quantity);

        return [
            'items_count' => $cart->items->sum('quantity'),
            'subtotal' => round($subtotal, 2),
        ];
    }
}
