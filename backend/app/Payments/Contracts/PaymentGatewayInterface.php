<?php

namespace App\Payments\Contracts;

use App\Models\Order;

interface PaymentGatewayInterface
{
    /**
     * Initiate a payment for the given order. Returns data the frontend needs
     * to complete payment (e.g. a redirect URL, or gateway order/session id).
     */
    public function initiate(Order $order): array;

    /**
     * Verify a payment callback/response from the gateway after checkout.
     */
    public function verify(array $payload): bool;

    /**
     * Handle an asynchronous webhook notification from the gateway.
     */
    public function handleWebhook(array $payload, array $headers): void;

    /**
     * Unique identifier for this gateway, matching orders.payment_method.
     */
    public function name(): string;
}
