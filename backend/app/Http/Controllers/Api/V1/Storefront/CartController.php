<?php

namespace App\Http\Controllers\Api\V1\Storefront;

use App\Http\Controllers\Controller;
use App\Http\Resources\CartResource;
use App\Services\CartService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class CartController extends Controller
{
    public function __construct(protected CartService $cartService) {}

    public function index(Request $request): JsonResponse
    {
        return $this->success(new CartResource($this->cartService->getCart($request->user()->id)));
    }

    public function store(Request $request): JsonResponse
    {
        $data = $request->validate([
            'product_id' => ['required', 'integer', 'exists:products,id'],
            'quantity' => ['required', 'integer', 'min:1'],
        ]);

        $cart = $this->cartService->addItem($request->user()->id, $data['product_id'], $data['quantity']);

        return $this->success(new CartResource($cart), 'Item added to cart.', 201);
    }

    public function update(Request $request, int $itemId): JsonResponse
    {
        $data = $request->validate([
            'quantity' => ['required', 'integer', 'min:1'],
        ]);

        $cart = $this->cartService->updateItem($request->user()->id, $itemId, $data['quantity']);

        return $this->success(new CartResource($cart), 'Cart updated.');
    }

    public function destroy(Request $request, int $itemId): JsonResponse
    {
        $cart = $this->cartService->removeItem($request->user()->id, $itemId);

        return $this->success(new CartResource($cart), 'Item removed from cart.');
    }

    public function clear(Request $request): JsonResponse
    {
        $this->cartService->clear($request->user()->id);

        return $this->success(null, 'Cart cleared.');
    }
}
