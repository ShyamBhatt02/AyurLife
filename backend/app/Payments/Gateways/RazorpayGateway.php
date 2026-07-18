<?php

namespace App\Payments\Gateways;

use App\Models\Order;
use App\Payments\Contracts\PaymentGatewayInterface;
use RuntimeException;

/**
 * Architecture stub only. To activate: install razorpay/razorpay via composer,
 * set RAZORPAY_KEY_ID / RAZORPAY_KEY_SECRET / RAZORPAY_WEBHOOK_SECRET in .env,
 * then implement initiate()/verify()/handleWebhook() using the Razorpay SDK.
 * See docs/payment-integration.md for the full activation checklist.
 */
class RazorpayGateway implements PaymentGatewayInterface
{
    public function initiate(Order $order): array
    {
        throw new RuntimeException('Razorpay gateway is not configured. See docs/payment-integration.md.');
    }

    public function verify(array $payload): bool
    {
        throw new RuntimeException('Razorpay gateway is not configured. See docs/payment-integration.md.');
    }

    public function handleWebhook(array $payload, array $headers): void
    {
        throw new RuntimeException('Razorpay gateway is not configured. See docs/payment-integration.md.');
    }

    public function name(): string
    {
        return 'razorpay';
    }
}
