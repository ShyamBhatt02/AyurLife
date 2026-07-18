import Container from '../components/common/Container';

const faqGroups = [
  {
    title: 'Orders & Shipping',
    items: [
      { q: 'How long does delivery take?', a: 'Orders are typically delivered within 3-7 business days depending on your location. Metro cities usually receive orders within 3-4 days.' },
      { q: 'Do you offer Cash on Delivery (COD)?', a: 'Yes, COD is available across India on all orders. Prepaid orders above ₹599 also qualify for free shipping.' },
      { q: 'Can I track my order?', a: 'Yes, once your order ships you can track its status from the "My Orders" section in your account.' },
      { q: 'Do you ship internationally?', a: 'Currently we only ship within India. International shipping is on our roadmap.' },
    ],
  },
  {
    title: 'Returns & Refunds',
    items: [
      { q: 'Can I return an opened Ayurvedic product?', a: 'For hygiene and safety reasons, opened consumable products (capsules, powders, oils, syrups) cannot be returned unless the product is defective or damaged in transit. Unopened products can be returned within 7 days of delivery.' },
      { q: 'How long do refunds take?', a: 'Once your return is received and inspected, refunds are processed within 5-7 business days to your original payment method.' },
    ],
  },
  {
    title: 'Products & Usage',
    items: [
      { q: 'Do I need a prescription to buy Ayurvedic medicines?', a: 'Most of our Ayurvedic medicines and supplements are over-the-counter wellness products and do not require a prescription. However, we recommend consulting an Ayurvedic practitioner before starting any new supplement, especially if you are pregnant, breastfeeding, or on medication.' },
      { q: 'Are your products lab tested?', a: 'Yes, every batch is tested for purity, heavy metals, and microbial safety in accredited labs before release.' },
      { q: 'What if a product causes an allergic reaction?', a: 'Discontinue use immediately and consult a doctor. Please also reach out to our support team so we can log the concern and assist you.' },
    ],
  },
  {
    title: 'Account & Payments',
    items: [
      { q: 'What payment methods do you accept?', a: 'We currently support Cash on Delivery. Card, UPI, and wallet payments via Razorpay, Stripe, and PayPal are coming soon.' },
      { q: 'Is my payment information secure?', a: 'Yes, all payments are processed through PCI-DSS compliant gateways. We never store your card details on our servers.' },
    ],
  },
];

export default function Faq() {
  return (
    <Container className="max-w-3xl py-14">
      <h1 className="mb-2 font-serif text-3xl font-bold text-herb-900">Frequently Asked Questions</h1>
      <p className="mb-10 text-herb-600">Everything you need to know about shopping with AyurLife.</p>

      <div className="space-y-8">
        {faqGroups.map((group) => (
          <div key={group.title}>
            <h2 className="mb-3 font-serif text-xl font-bold text-herb-800">{group.title}</h2>
            <div className="space-y-2">
              {group.items.map((item) => (
                <details key={item.q} className="rounded-xl border border-herb-100 bg-white p-4">
                  <summary className="cursor-pointer font-semibold text-herb-900">{item.q}</summary>
                  <p className="mt-2 text-sm text-herb-600">{item.a}</p>
                </details>
              ))}
            </div>
          </div>
        ))}
      </div>
    </Container>
  );
}
