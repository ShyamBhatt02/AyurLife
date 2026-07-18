<?php

namespace App\Payments\Gateways;

use App\Models\Order;
use App\Payments\Contracts\PaymentGatewayInterface;
use RuntimeException;

/**
 * Architecture stub only. To activate: install paypal/paypal-checkout-sdk via composer,
 * set PAYPAL_MODE / PAYPAL_CLIENT_ID / PAYPAL_CLIENT_SECRET / PAYPAL_WEBHOOK_ID in .env,
 * then implement initiate()/verify()/handleWebhook() using the PayPal SDK.
 * See docs/payment-integration.md for the full activation checklist.
 */
class PaypalGateway implements PaymentGatewayInterface
{
    public function initiate(Order $order): array
    {
        throw new RuntimeException('PayPal gateway is not configured. See docs/payment-integration.md.');
    }

    public function verify(array $payload): bool
    {
        throw new RuntimeException('PayPal gateway is not configured. See docs/payment-integration.md.');
    }

    public function handleWebhook(array $payload, array $headers): void
    {
        throw new RuntimeException('PayPal gateway is not configured. See docs/payment-integration.md.');
    }

    public function name(): string
    {
        return 'paypal';
    }
}
