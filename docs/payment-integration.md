# Payment Gateway Integration Guide

AyurLife ships with a **payment gateway abstraction layer** so new gateways can be added without touching checkout logic. Only **Cash on Delivery (COD)** is fully wired and functional out of the box — Razorpay, Stripe, and PayPal are architecture stubs ready for activation.

## Architecture

```
app/Payments/
├── Contracts/
│   └── PaymentGatewayInterface.php   # initiate(), verify(), handleWebhook(), name()
├── PaymentGatewayManager.php         # resolves a gateway instance by name
└── Gateways/
    ├── CashOnDeliveryGateway.php     # fully implemented
    ├── RazorpayGateway.php           # stub — throws until configured
    ├── StripeGateway.php             # stub — throws until configured
    └── PaypalGateway.php             # stub — throws until configured
```

`OrderService::checkout()` resolves the chosen gateway via `PaymentGatewayManager::make($order->payment_method)` and calls `initiate($order)`. A generic webhook receiver exists at `POST /api/v1/webhooks/{gateway}`, which delegates to that gateway's `handleWebhook()`.

## Activating Razorpay

1. `composer require razorpay/razorpay`
2. Set in `.env`:
   ```env
   PAYMENT_DEFAULT_GATEWAY=razorpay
   RAZORPAY_KEY_ID=rzp_live_xxxxx
   RAZORPAY_KEY_SECRET=xxxxx
   RAZORPAY_WEBHOOK_SECRET=xxxxx
   ```
3. Implement `app/Payments/Gateways/RazorpayGateway.php`:
   - `initiate()`: create a Razorpay Order via the SDK, return `{ gateway, order_id, key, amount }` for the frontend checkout widget.
   - `verify()`: verify the `razorpay_signature` against `razorpay_order_id` + `razorpay_payment_id` using `Razorpay\Api\Utility::verifyPaymentSignature`.
   - `handleWebhook()`: verify the `X-Razorpay-Signature` header against `RAZORPAY_WEBHOOK_SECRET`, then update `Order::payment_status` based on the `payment.captured` / `payment.failed` event.
4. Register the webhook URL in the Razorpay Dashboard: `https://api.yourdomain.com/api/v1/webhooks/razorpay`.
5. Frontend: add the Razorpay Checkout.js script and wire it to call `POST /orders` with `payment_method: "razorpay"`, then open the Razorpay widget using the `payment` object returned in the response.

## Activating Stripe

1. `composer require stripe/stripe-php`
2. `.env`:
   ```env
   PAYMENT_DEFAULT_GATEWAY=stripe
   STRIPE_KEY=pk_live_xxxxx
   STRIPE_SECRET=sk_live_xxxxx
   STRIPE_WEBHOOK_SECRET=whsec_xxxxx
   ```
3. Implement `StripeGateway`:
   - `initiate()`: create a Stripe PaymentIntent for `order.total_amount`, return the `client_secret`.
   - `verify()`: check `PaymentIntent.status === 'succeeded'`.
   - `handleWebhook()`: verify signature via `Stripe\Webhook::constructEvent()` using `STRIPE_WEBHOOK_SECRET`, handle `payment_intent.succeeded` / `payment_intent.payment_failed`.
4. Webhook URL: `https://api.yourdomain.com/api/v1/webhooks/stripe`.
5. Frontend: use Stripe.js Elements, confirm the PaymentIntent client-side, then poll or rely on the webhook to flip `payment_status` to `paid`.

## Activating PayPal

1. `composer require paypal/paypal-checkout-sdk`
2. `.env`:
   ```env
   PAYMENT_DEFAULT_GATEWAY=paypal
   PAYPAL_MODE=live
   PAYPAL_CLIENT_ID=xxxxx
   PAYPAL_CLIENT_SECRET=xxxxx
   PAYPAL_WEBHOOK_ID=xxxxx
   ```
3. Implement `PaypalGateway`:
   - `initiate()`: create a PayPal Order via `OrdersCreateRequest`, return the approval URL.
   - `verify()`: capture the order via `OrdersCaptureRequest` and check `status === 'COMPLETED'`.
   - `handleWebhook()`: verify the webhook signature via PayPal's `verify-webhook-signature` API using `PAYPAL_WEBHOOK_ID`.
4. Webhook URL: `https://api.yourdomain.com/api/v1/webhooks/paypal`.

## Sandbox Testing

All three providers offer sandbox/test modes:

- **Razorpay**: use `rzp_test_` keys and their published test card/UPI numbers.
- **Stripe**: use `pk_test_`/`sk_test_` keys and Stripe's test card `4242 4242 4242 4242`.
- **PayPal**: set `PAYPAL_MODE=sandbox` and create sandbox buyer/seller accounts in the PayPal Developer Dashboard.

Test the full loop in sandbox before flipping `PAYMENT_DEFAULT_GATEWAY` and switching to live keys in production.

## Why COD-Only by Default

Per the project scope, no live payment credentials are wired up out of the box — this keeps the store fully functional (place orders, generate invoices, manage inventory) without requiring signup with a payment provider first. Cash on Delivery (`CashOnDeliveryGateway`) is the only gateway with a real `initiate()` implementation; it simply marks the order `payment_status: pending` and returns a confirmation message, since payment happens physically on delivery.
