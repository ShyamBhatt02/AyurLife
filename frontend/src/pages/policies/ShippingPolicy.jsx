import PolicyLayout from './PolicyLayout';

export default function ShippingPolicy() {
  return (
    <PolicyLayout title="Shipping Policy" updatedAt="July 2026">
      <p>We currently ship across India. Here's what to expect when you place an order with us.</p>

      <h2>Processing Time</h2>
      <p>Orders are processed and dispatched within 1-2 business days of confirmation.</p>

      <h2>Delivery Timelines</h2>
      <p>
        Metro cities: 3-4 business days. Other cities and towns: 5-7 business days. Remote areas may take slightly
        longer depending on courier serviceability.
      </p>

      <h2>Shipping Charges</h2>
      <p>
        Orders above ₹599 qualify for free shipping. Orders below this threshold are charged a flat shipping fee of
        ₹49, calculated at checkout.
      </p>

      <h2>Order Tracking</h2>
      <p>
        Once your order ships, you'll receive a tracking number via email/SMS, and you can also track it from the
        "My Orders" section of your account.
      </p>

      <h2>Delays</h2>
      <p>
        While we strive to meet the timelines above, deliveries may occasionally be delayed due to weather,
        courier disruptions, or regional restrictions beyond our control.
      </p>
    </PolicyLayout>
  );
}
