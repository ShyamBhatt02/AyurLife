import { useState } from 'react';
import { toast } from 'react-toastify';
import { FaMapMarkerAlt, FaPhoneAlt, FaEnvelope } from 'react-icons/fa';
import Container from '../components/common/Container';
import Button from '../components/common/Button';
import { useSubmitContactMutation } from '../features/catalog/catalogApi';

const emptyForm = { name: '', email: '', phone: '', subject: '', message: '' };

export default function Contact() {
  const [form, setForm] = useState(emptyForm);
  const [submitContact, { isLoading }] = useSubmitContactMutation();

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await submitContact(form).unwrap();
      toast.success('Message sent! We will get back to you shortly.');
      setForm(emptyForm);
    } catch (err) {
      toast.error(err?.data?.message || 'Could not send message.');
    }
  };

  return (
    <Container className="py-14">
      <h1 className="mb-2 font-serif text-3xl font-bold text-herb-900">Contact Us</h1>
      <p className="mb-10 max-w-xl text-herb-600">
        Have a question about a product, an order, or Ayurveda in general? We'd love to hear from you.
      </p>

      <div className="grid gap-10 lg:grid-cols-[1fr_1.2fr]">
        <div className="space-y-4">
          <div className="flex items-start gap-3 rounded-2xl border border-herb-100 bg-white p-4">
            <FaMapMarkerAlt className="mt-1 text-herb-600" />
            <div>
              <p className="font-semibold text-herb-900">Our Address</p>
              <p className="text-sm text-herb-600">221 Wellness Avenue, Bengaluru, Karnataka 560001, India</p>
            </div>
          </div>
          <div className="flex items-start gap-3 rounded-2xl border border-herb-100 bg-white p-4">
            <FaPhoneAlt className="mt-1 text-herb-600" />
            <div>
              <p className="font-semibold text-herb-900">Call Us</p>
              <p className="text-sm text-herb-600">+91-1800-123-4567 (Mon–Sat, 9am–7pm IST)</p>
            </div>
          </div>
          <div className="flex items-start gap-3 rounded-2xl border border-herb-100 bg-white p-4">
            <FaEnvelope className="mt-1 text-herb-600" />
            <div>
              <p className="font-semibold text-herb-900">Email Us</p>
              <p className="text-sm text-herb-600">support@ayurlife.com</p>
            </div>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 rounded-2xl border border-herb-100 bg-white p-6">
          <div className="grid gap-4 sm:grid-cols-2">
            <input required placeholder="Your Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="rounded-lg border border-herb-200 px-4 py-2.5 text-sm" />
            <input required type="email" placeholder="Email Address" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="rounded-lg border border-herb-200 px-4 py-2.5 text-sm" />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <input placeholder="Phone (optional)" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} className="rounded-lg border border-herb-200 px-4 py-2.5 text-sm" />
            <input placeholder="Subject" value={form.subject} onChange={(e) => setForm({ ...form, subject: e.target.value })} className="rounded-lg border border-herb-200 px-4 py-2.5 text-sm" />
          </div>
          <textarea required rows={5} placeholder="Your Message" value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} className="w-full rounded-lg border border-herb-200 px-4 py-2.5 text-sm" />
          <Button type="submit" disabled={isLoading}>{isLoading ? 'Sending...' : 'Send Message'}</Button>
        </form>
      </div>
    </Container>
  );
}
