<?php

namespace App\Payments\Gateways;

use App\Models\Order;
use App\Payments\Contracts\PaymentGatewayInterface;
use RuntimeException;

/**
 * Architecture stub only. To activate: install stripe/stripe-php via composer,
 * set STRIPE_KEY / STRIPE_SECRET / STRIPE_WEBHOOK_SECRET in .env, then implement
 * initiate()/verify()/handleWebhook() using the Stripe SDK.
 * See docs/payment-integration.md for the full activation checklist.
 */
class StripeGateway implements PaymentGatewayInterface
{
    public function initiate(Order $order): array
    {
        throw new RuntimeException('Stripe gateway is not configured. See docs/payment-integration.md.');
    }

    public function verify(array $payload): bool
    {
        throw new RuntimeException('Stripe gateway is not configured. See docs/payment-integration.md.');
    }

    public function handleWebhook(array $payload, array $headers): void
    {
        throw new RuntimeException('Stripe gateway is not configured. See docs/payment-integration.md.');
    }

    public function name(): string
    {
        return 'stripe';
    }
}
