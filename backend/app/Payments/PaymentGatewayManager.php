<?php

namespace App\Payments;

use App\Payments\Contracts\PaymentGatewayInterface;
use App\Payments\Gateways\CashOnDeliveryGateway;
use App\Payments\Gateways\PaypalGateway;
use App\Payments\Gateways\RazorpayGateway;
use App\Payments\Gateways\StripeGateway;
use InvalidArgumentException;

class PaymentGatewayManager
{
    /** @var array<string, class-string<PaymentGatewayInterface>> */
    protected array $gateways = [
        'cod' => CashOnDeliveryGateway::class,
        'razorpay' => RazorpayGateway::class,
        'stripe' => StripeGateway::class,
        'paypal' => PaypalGateway::class,
    ];

    public function make(string $name): PaymentGatewayInterface
    {
        if (! isset($this->gateways[$name])) {
            throw new InvalidArgumentException("Unknown payment gateway: {$name}");
        }

        return app($this->gateways[$name]);
    }

    public function default(): PaymentGatewayInterface
    {
        return $this->make(config('services.payments.default', 'cod'));
    }
}
