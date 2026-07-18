<!DOCTYPE html>
<html>
<head>
    <meta charset="utf-8">
    <title>Invoice {{ $order->order_number }}</title>
    <style>
        body { font-family: DejaVu Sans, sans-serif; font-size: 12px; color: #2b2b2b; }
        .header { display: flex; justify-content: space-between; margin-bottom: 20px; }
        h1 { color: #2f5233; font-size: 20px; margin-bottom: 0; }
        .muted { color: #777; }
        table { width: 100%; border-collapse: collapse; margin-top: 16px; }
        th, td { border: 1px solid #ddd; padding: 8px; text-align: left; }
        th { background: #f2f5f0; }
        .totals { width: 40%; margin-left: auto; margin-top: 16px; }
        .totals td { border: none; padding: 4px 8px; }
        .totals .grand { font-weight: bold; border-top: 1px solid #333; }
    </style>
</head>
<body>
    <div class="header">
        <div>
            <h1>AyurLife</h1>
            <p class="muted">Ayurveda for Modern Living</p>
        </div>
        <div>
            <p><strong>Invoice #:</strong> {{ $order->order_number }}</p>
            <p><strong>Date:</strong> {{ $order->created_at->format('d M Y') }}</p>
            <p><strong>Payment:</strong> {{ strtoupper($order->payment_method) }} ({{ ucfirst($order->payment_status) }})</p>
        </div>
    </div>

    <p><strong>Bill To:</strong><br>
        {{ $order->shipping_address['full_name'] ?? '' }}<br>
        {{ $order->shipping_address['address_line1'] ?? '' }} {{ $order->shipping_address['address_line2'] ?? '' }}<br>
        {{ $order->shipping_address['city'] ?? '' }}, {{ $order->shipping_address['state'] ?? '' }} {{ $order->shipping_address['postal_code'] ?? '' }}<br>
        {{ $order->shipping_address['country'] ?? '' }}<br>
        Phone: {{ $order->shipping_address['phone'] ?? '' }}
    </p>

    <table>
        <thead>
            <tr>
                <th>Product</th>
                <th>SKU</th>
                <th>Price</th>
                <th>Qty</th>
                <th>Total</th>
            </tr>
        </thead>
        <tbody>
            @foreach ($order->items as $item)
                <tr>
                    <td>{{ $item->product_name }}</td>
                    <td>{{ $item->product_sku }}</td>
                    <td>₹{{ number_format($item->price, 2) }}</td>
                    <td>{{ $item->quantity }}</td>
                    <td>₹{{ number_format($item->total, 2) }}</td>
                </tr>
            @endforeach
        </tbody>
    </table>

    <table class="totals">
        <tr><td>Subtotal</td><td>₹{{ number_format($order->subtotal, 2) }}</td></tr>
        <tr><td>Discount</td><td>-₹{{ number_format($order->discount_amount, 2) }}</td></tr>
        <tr><td>Shipping</td><td>₹{{ number_format($order->shipping_amount, 2) }}</td></tr>
        <tr><td>Tax</td><td>₹{{ number_format($order->tax_amount, 2) }}</td></tr>
        <tr class="grand"><td>Total</td><td>₹{{ number_format($order->total_amount, 2) }}</td></tr>
    </table>

    <p class="muted" style="margin-top: 40px;">Thank you for shopping with AyurLife. For support, contact support@ayurlife.com.</p>
</body>
</html>
