<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Payments\PaymentGatewayManager;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;

class WebhookController extends Controller
{
    public function __construct(protected PaymentGatewayManager $paymentGatewayManager) {}

    public function handle(Request $request, string $gateway): JsonResponse
    {
        try {
            $this->paymentGatewayManager->make($gateway)
                ->handleWebhook($request->all(), $request->headers->all());
        } catch (\Throwable $e) {
            Log::warning("Payment webhook [{$gateway}] not processed: {$e->getMessage()}");

            return $this->error('Webhook not processed.', 501);
        }

        return $this->success(null, 'Webhook processed.');
    }
}
