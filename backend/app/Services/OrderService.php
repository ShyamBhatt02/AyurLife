<?php

namespace App\Services;

use App\Models\Cart;
use App\Models\Order;
use App\Models\Product;
use App\Payments\PaymentGatewayManager;
use App\Repositories\OrderRepository;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;

class OrderService
{
    public function __construct(
        protected OrderRepository $orderRepository,
        protected CartService $cartService,
        protected CouponService $couponService,
        protected PaymentGatewayManager $paymentGatewayManager,
    ) {}

    public function checkout(int $userId, array $data): array
    {
        $cart = $this->cartService->getCart($userId);

        if ($cart->items->isEmpty()) {
            throw ValidationException::withMessages(['cart' => 'Your cart is empty.']);
        }

        return DB::transaction(function () use ($userId, $data, $cart) {
            $subtotal = 0;
            $lineItems = [];

            foreach ($cart->items as $item) {
                /** @var Product $product */
                $product = Product::lockForUpdate()->findOrFail($item->product_id);

                if ($product->stock < $item->quantity) {
                    throw ValidationException::withMessages([
                        'cart' => "Insufficient stock for {$product->name}.",
                    ]);
                }

                $lineTotal = $item->price * $item->quantity;
                $subtotal += $lineTotal;

                $lineItems[] = [
                    'product' => $product,
                    'quantity' => $item->quantity,
                    'price' => $item->price,
                    'total' => $lineTotal,
                ];
            }

            $discount = 0;
            $coupon = null;

            if (! empty($data['coupon_code'])) {
                $result = $this->couponService->validateAndCalculate($data['coupon_code'], $subtotal);
                $coupon = $result['coupon'];
                $discount = $result['discount'];
            }

            $shippingAmount = $subtotal >= (float) setting('free_shipping_threshold', 599)
                ? 0
                : (float) setting('default_shipping_charge', 49);

            $taxableAmount = max($subtotal - $discount, 0);
            $taxAmount = round($taxableAmount * ((float) setting('tax_percentage', 5) / 100), 2);
            $totalAmount = round($taxableAmount + $shippingAmount + $taxAmount, 2);

            $order = $this->orderRepository->create([
                'order_number' => 'AYL'.now()->format('ymd').strtoupper(Str::random(6)),
                'user_id' => $userId,
                'coupon_id' => $coupon?->id,
                'shipping_address' => $data['shipping_address'],
                'billing_address' => $data['billing_address'] ?? $data['shipping_address'],
                'subtotal' => $subtotal,
                'discount_amount' => $discount,
                'shipping_amount' => $shippingAmount,
                'tax_amount' => $taxAmount,
                'total_amount' => $totalAmount,
                'payment_method' => $data['payment_method'] ?? 'cod',
                'payment_status' => 'pending',
                'status' => 'pending',
                'notes' => $data['notes'] ?? null,
            ]);

            foreach ($lineItems as $line) {
                $order->items()->create([
                    'product_id' => $line['product']->id,
                    'product_name' => $line['product']->name,
                    'product_sku' => $line['product']->sku,
                    'product_image' => $line['product']->main_image,
                    'price' => $line['price'],
                    'quantity' => $line['quantity'],
                    'total' => $line['total'],
                ]);

                $line['product']->decrement('stock', $line['quantity']);
            }

            if ($coupon) {
                $this->couponService->incrementUsage($coupon);
            }

            $gateway = $this->paymentGatewayManager->make($order->payment_method);
            $paymentResult = $gateway->initiate($order);

            if ($order->payment_method === 'cod') {
                $order->update(['payment_reference' => null]);
            }

            $this->cartService->clear($userId);

            return ['order' => $order->load('items'), 'payment' => $paymentResult];
        });
    }

    public function cancel(Order $order): Order
    {
        if (in_array($order->status, ['shipped', 'delivered'])) {
            throw ValidationException::withMessages(['status' => 'This order can no longer be cancelled.']);
        }

        DB::transaction(function () use ($order) {
            foreach ($order->items as $item) {
                if ($item->product_id) {
                    Product::where('id', $item->product_id)->increment('stock', $item->quantity);
                }
            }

            $order->update(['status' => 'cancelled']);
        });

        return $order->refresh();
    }
}
