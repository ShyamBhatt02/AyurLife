import { useState } from 'react';
import { toast } from 'react-toastify';
import { FaTrash, FaPlus } from 'react-icons/fa';
import Loader from '../../components/common/Loader';
import Button from '../../components/common/Button';
import { useGetAddressesQuery, useAddAddressMutation, useDeleteAddressMutation } from '../../features/orders/orderApi';

const emptyForm = { label: 'Home', full_name: '', phone: '', address_line1: '', address_line2: '', city: '', state: '', postal_code: '', country: 'India', is_default: false };

export default function AccountAddresses() {
  const { data, isLoading } = useGetAddressesQuery();
  const [addAddress, { isLoading: adding }] = useAddAddressMutation();
  const [deleteAddress] = useDeleteAddressMutation();
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(emptyForm);

  if (isLoading) return <Loader />;

  const addresses = data?.data || [];

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await addAddress(form).unwrap();
      toast.success('Address added successfully.');
      setForm(emptyForm);
      setShowForm(false);
    } catch (err) {
      toast.error(err?.data?.message || 'Could not add address.');
    }
  };

  return (
    <div className="space-y-4">
      {addresses.map((addr) => (
        <div key={addr.id} className="flex items-start justify-between rounded-2xl border border-herb-100 bg-white p-4">
          <div className="text-sm">
            <p className="font-semibold text-herb-900">{addr.label} — {addr.full_name} {addr.is_default && <span className="ml-2 rounded-full bg-herb-100 px-2 py-0.5 text-xs text-herb-700">Default</span>}</p>
            <p className="text-herb-600">{addr.address_line1}, {addr.address_line2} {addr.city}, {addr.state} {addr.postal_code}, {addr.country}</p>
            <p className="text-herb-500">Phone: {addr.phone}</p>
          </div>
          <button onClick={() => deleteAddress(addr.id)} className="text-terracotta-500 hover:text-terracotta-600"><FaTrash /></button>
        </div>
      ))}

      {!showForm && (
        <Button variant="outline" onClick={() => setShowForm(true)}><FaPlus size={12} /> Add New Address</Button>
      )}

      {showForm && (
        <form onSubmit={handleSubmit} className="grid grid-cols-1 gap-3 rounded-2xl border border-herb-100 bg-white p-6 sm:grid-cols-2">
          <input required placeholder="Label (Home/Work)" value={form.label} onChange={(e) => setForm({ ...form, label: e.target.value })} className="rounded-lg border border-herb-200 px-3 py-2 text-sm sm:col-span-2" />
          <input required placeholder="Full Name" value={form.full_name} onChange={(e) => setForm({ ...form, full_name: e.target.value })} className="rounded-lg border border-herb-200 px-3 py-2 text-sm sm:col-span-2" />
          <input required placeholder="Phone" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} className="rounded-lg border border-herb-200 px-3 py-2 text-sm" />
          <input required placeholder="Postal Code" value={form.postal_code} onChange={(e) => setForm({ ...form, postal_code: e.target.value })} className="rounded-lg border border-herb-200 px-3 py-2 text-sm" />
          <input required placeholder="Address Line 1" value={form.address_line1} onChange={(e) => setForm({ ...form, address_line1: e.target.value })} className="rounded-lg border border-herb-200 px-3 py-2 text-sm sm:col-span-2" />
          <input placeholder="Address Line 2" value={form.address_line2} onChange={(e) => setForm({ ...form, address_line2: e.target.value })} className="rounded-lg border border-herb-200 px-3 py-2 text-sm sm:col-span-2" />
          <input required placeholder="City" value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} className="rounded-lg border border-herb-200 px-3 py-2 text-sm" />
          <input required placeholder="State" value={form.state} onChange={(e) => setForm({ ...form, state: e.target.value })} className="rounded-lg border border-herb-200 px-3 py-2 text-sm" />
          <label className="flex items-center gap-2 text-sm text-herb-700 sm:col-span-2">
            <input type="checkbox" checked={form.is_default} onChange={(e) => setForm({ ...form, is_default: e.target.checked })} /> Set as default address
          </label>
          <div className="flex gap-2 sm:col-span-2">
            <Button type="button" variant="outline" onClick={() => setShowForm(false)} className="flex-1">Cancel</Button>
            <Button type="submit" disabled={adding} className="flex-1">Save Address</Button>
          </div>
        </form>
      )}
    </div>
  );
}
