<?php

namespace App\Payments\Gateways;

use App\Models\Order;
use App\Payments\Contracts\PaymentGatewayInterface;

class CashOnDeliveryGateway implements PaymentGatewayInterface
{
    public function initiate(Order $order): array
    {
        return [
            'gateway' => $this->name(),
            'status' => 'pending',
            'message' => 'Order placed successfully. Pay in cash upon delivery.',
        ];
    }

    public function verify(array $payload): bool
    {
        return true;
    }

    public function handleWebhook(array $payload, array $headers): void
    {
        // COD has no webhook flow.
    }

    public function name(): string
    {
        return 'cod';
    }
}
