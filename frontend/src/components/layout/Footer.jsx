import { Link } from 'react-router-dom';
import { FaFacebookF, FaInstagram, FaTwitter, FaMapMarkerAlt, FaPhoneAlt, FaEnvelope } from 'react-icons/fa';
import { useState } from 'react';
import { toast } from 'react-toastify';
import Container from '../common/Container';
import Logo from '../common/Logo';
import { useSubscribeNewsletterMutation } from '../../features/catalog/catalogApi';

const footerLinks = {
  Shop: [
    { to: '/shop', label: 'All Products' },
    { to: '/shop?featured=1', label: 'Featured' },
    { to: '/shop?best_seller=1', label: 'Best Sellers' },
    { to: '/shop?new_arrival=1', label: 'New Arrivals' },
  ],
  Company: [
    { to: '/about', label: 'About Us' },
    { to: '/blog', label: 'Blog' },
    { to: '/contact', label: 'Contact Us' },
    { to: '/faq', label: 'FAQ' },
  ],
  Policies: [
    { to: '/privacy-policy', label: 'Privacy Policy' },
    { to: '/terms-and-conditions', label: 'Terms & Conditions' },
    { to: '/shipping-policy', label: 'Shipping Policy' },
    { to: '/return-policy', label: 'Return Policy' },
  ],
};

export default function Footer() {
  const [email, setEmail] = useState('');
  const [subscribe, { isLoading }] = useSubscribeNewsletterMutation();

  const handleSubscribe = async (e) => {
    e.preventDefault();
    try {
      await subscribe(email).unwrap();
      toast.success('Subscribed successfully!');
      setEmail('');
    } catch {
      toast.error('Could not subscribe. Please try again.');
    }
  };

  return (
    <footer className="mt-20 border-t border-herb-100 bg-herb-900 text-herb-100">
      <Container className="grid gap-10 py-14 md:grid-cols-2 lg:grid-cols-5">
        <div className="lg:col-span-2">
          <Logo light />
          <p className="mt-3 max-w-sm text-sm text-herb-200">
            Rooted in centuries of Ayurvedic tradition, AyurLife brings authentic herbal wellness to modern life —
            thoughtfully sourced, lab-tested, and crafted with care.
          </p>
          <div className="mt-4 space-y-2 text-sm text-herb-200">
            <p className="flex items-center gap-2"><FaMapMarkerAlt /> 221 Wellness Avenue, Bengaluru, Karnataka 560001</p>
            <p className="flex items-center gap-2"><FaPhoneAlt /> +91-1800-123-4567</p>
            <p className="flex items-center gap-2"><FaEnvelope /> support@ayurlife.com</p>
          </div>
          <div className="mt-4 flex gap-3">
            {[FaFacebookF, FaInstagram, FaTwitter].map((Icon, i) => (
              <a key={i} href="#" className="flex h-9 w-9 items-center justify-center rounded-full bg-herb-800 hover:bg-turmeric-500">
                <Icon size={14} />
              </a>
            ))}
          </div>
        </div>

        {Object.entries(footerLinks).map(([title, links]) => (
          <div key={title}>
            <p className="mb-4 font-semibold text-white">{title}</p>
            <ul className="space-y-2">
              {links.map((link) => (
                <li key={link.to}>
                  <Link to={link.to} className="text-sm text-herb-200 hover:text-turmeric-300">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}

        <div>
          <p className="mb-4 font-semibold text-white">Newsletter</p>
          <p className="mb-3 text-sm text-herb-200">Get wellness tips and offers in your inbox.</p>
          <form onSubmit={handleSubscribe} className="flex gap-2">
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Your email"
              className="w-full rounded-full border border-herb-700 bg-herb-800 px-4 py-2 text-sm text-white placeholder:text-herb-400 outline-none focus:border-turmeric-400"
            />
            <button
              disabled={isLoading}
              className="shrink-0 rounded-full bg-turmeric-400 px-4 py-2 text-sm font-semibold text-herb-900 hover:bg-turmeric-300 disabled:opacity-50"
            >
              Join
            </button>
          </form>
        </div>
      </Container>

      <div className="border-t border-herb-800 py-4 text-center text-xs text-herb-300">
        © {new Date().getFullYear()} AyurLife. All rights reserved.
      </div>
    </footer>
  );
}
