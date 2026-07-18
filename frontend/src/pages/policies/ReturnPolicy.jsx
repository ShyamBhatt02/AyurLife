import PolicyLayout from './PolicyLayout';

export default function ReturnPolicy() {
  return (
    <PolicyLayout title="Return & Refund Policy" updatedAt="July 2026">
      <p>
        We want you to be happy with your AyurLife purchase. If something isn't right, here's how our return
        process works.
      </p>

      <h2>Eligibility for Returns</h2>
      <p>
        Unopened products in their original packaging can be returned within 7 days of delivery. For hygiene and
        safety reasons, opened consumable products (capsules, powders, oils, syrups, creams) can only be returned
        if they are defective, damaged, or incorrect on arrival.
      </p>

      <h2>How to Request a Return</h2>
      <p>
        Contact our support team at support@ayurlife.com with your order number and reason for return within 7 days
        of delivery. We'll guide you through the pickup or drop-off process.
      </p>

      <h2>Refunds</h2>
      <p>
        Once we receive and inspect your returned item, refunds are processed within 5-7 business days to your
        original payment method. For Cash on Delivery orders, refunds are issued via bank transfer or store credit.
      </p>

      <h2>Damaged or Incorrect Items</h2>
      <p>
        If you receive a damaged or incorrect product, please contact us within 48 hours of delivery with photos of
        the item, and we'll arrange a replacement or full refund at no additional cost to you.
      </p>

      <h2>Non-Returnable Items</h2>
      <p>Opened consumables without a quality defect, and items marked "Final Sale" during promotional periods, are not eligible for return.</p>
    </PolicyLayout>
  );
}
