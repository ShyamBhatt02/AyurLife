import PolicyLayout from './PolicyLayout';

export default function PrivacyPolicy() {
  return (
    <PolicyLayout title="Privacy Policy" updatedAt="July 2026">
      <p>
        AyurLife ("we", "us", "our") respects your privacy and is committed to protecting the personal data you
        share with us when you use our website and purchase our products.
      </p>

      <h2>Information We Collect</h2>
      <p>
        We collect information you provide directly, such as your name, email address, phone number, shipping and
        billing addresses, and order history. We also collect limited technical information (like IP address and
        browser type) to keep our platform secure and improve performance.
      </p>

      <h2>How We Use Your Information</h2>
      <p>
        We use your information to process orders, provide customer support, send order and shipping updates, and,
        with your consent, send marketing communications such as our newsletter. We do not sell your personal
        information to third parties.
      </p>

      <h2>Payment Information</h2>
      <p>
        Payments are processed by PCI-DSS compliant third-party payment gateways. We do not store your full card
        details on our servers.
      </p>

      <h2>Cookies</h2>
      <p>
        We use cookies to keep you signed in, remember your cart, and understand how our site is used so we can
        improve it over time.
      </p>

      <h2>Your Rights</h2>
      <p>
        You may request access to, correction of, or deletion of your personal data at any time by contacting
        support@ayurlife.com.
      </p>

      <h2>Contact Us</h2>
      <p>
        For any privacy-related questions, please reach out to support@ayurlife.com or write to us at 221 Wellness
        Avenue, Bengaluru, Karnataka 560001, India.
      </p>
    </PolicyLayout>
  );
}
