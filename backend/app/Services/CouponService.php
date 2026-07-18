<?php

namespace App\Services;

use App\Models\Coupon;
use App\Repositories\CouponRepository;
use Illuminate\Validation\ValidationException;

class CouponService
{
    public function __construct(protected CouponRepository $couponRepository) {}

    public function validateAndCalculate(string $code, float $subtotal): array
    {
        $coupon = $this->couponRepository->findByCode($code);

        if (! $coupon || ! $coupon->isValid()) {
            throw ValidationException::withMessages(['code' => 'This coupon is invalid or has expired.']);
        }

        if ($coupon->min_order_amount && $subtotal < $coupon->min_order_amount) {
            throw ValidationException::withMessages(['code' => "This coupon requires a minimum order of ₹{$coupon->min_order_amount}."]);
        }

        $discount = $coupon->type === 'percentage'
            ? $subtotal * ($coupon->value / 100)
            : $coupon->value;

        if ($coupon->max_discount_amount) {
            $discount = min($discount, $coupon->max_discount_amount);
        }

        $discount = min($discount, $subtotal);

        return [
            'coupon' => $coupon,
            'discount' => round($discount, 2),
        ];
    }

    public function incrementUsage(Coupon $coupon): void
    {
        $coupon->increment('used_count');
    }
}
