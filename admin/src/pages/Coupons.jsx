import { useState } from 'react';
import { toast } from 'react-toastify';
import { FaPlus, FaEdit, FaTrash } from 'react-icons/fa';
import Table from '../components/common/Table';
import Loader from '../components/common/Loader';
import Button from '../components/common/Button';
import Modal from '../components/common/Modal';
import { useGetCouponsQuery, useCreateCouponMutation, useUpdateCouponMutation, useDeleteCouponMutation } from '../features/misc/miscApi';

const emptyForm = { code: '', description: '', type: 'fixed', value: '', min_order_amount: '', max_discount_amount: '', usage_limit: '', expires_at: '', status: 'active' };

export default function Coupons() {
  const { data, isLoading } = useGetCouponsQuery({ per_page: 50 });
  const [createCoupon, { isLoading: creating }] = useCreateCouponMutation();
  const [updateCoupon, { isLoading: updating }] = useUpdateCouponMutation();
  const [deleteCoupon] = useDeleteCouponMutation();

  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyForm);

  const coupons = data?.data?.data || data?.data || [];

  const openCreate = () => { setEditingId(null); setForm(emptyForm); setModalOpen(true); };
  const openEdit = (c) => {
    setEditingId(c.id);
    setForm({ code: c.code, description: c.description || '', type: c.type, value: c.value, min_order_amount: c.min_order_amount || '', max_discount_amount: c.max_discount_amount || '', usage_limit: c.usage_limit || '', expires_at: c.expires_at?.slice(0, 10) || '', status: c.status });
    setModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const payload = { ...form };
    Object.keys(payload).forEach((k) => { if (payload[k] === '') delete payload[k]; });
    try {
      if (editingId) {
        await updateCoupon({ id: editingId, ...payload }).unwrap();
        toast.success('Coupon updated.');
      } else {
        await createCoupon(payload).unwrap();
        toast.success('Coupon created.');
      }
      setModalOpen(false);
    } catch (err) {
      toast.error(err?.data?.message || 'Could not save coupon.');
    }
  };

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-bold text-herb-900">Coupons</h1>
        <Button onClick={openCreate}><FaPlus size={12} /> Add Coupon</Button>
      </div>

      {isLoading ? <Loader /> : (
        <Table columns={['Code', 'Type', 'Value', 'Used', 'Status', 'Actions']}>
          {coupons.map((c) => (
            <tr key={c.id}>
              <td className="px-4 py-3 font-mono font-semibold text-herb-900">{c.code}</td>
              <td className="px-4 py-3 capitalize text-herb-500">{c.type}</td>
              <td className="px-4 py-3 text-herb-700">{c.type === 'percentage' ? `${c.value}%` : `₹${c.value}`}</td>
              <td className="px-4 py-3 text-herb-500">{c.used_count}{c.usage_limit ? `/${c.usage_limit}` : ''}</td>
              <td className="px-4 py-3">
                <span className={`rounded-full px-2 py-1 text-xs font-semibold capitalize ${c.status === 'active' ? 'bg-herb-100 text-herb-700' : 'bg-gray-100 text-gray-600'}`}>{c.status}</span>
              </td>
              <td className="px-4 py-3">
                <div className="flex gap-3">
                  <button onClick={() => openEdit(c)} className="text-herb-600 hover:text-herb-800"><FaEdit /></button>
                  <button onClick={async () => { if (confirm('Delete this coupon?')) { await deleteCoupon(c.id); toast.success('Coupon deleted.'); } }} className="text-terracotta-500 hover:text-terracotta-700"><FaTrash /></button>
                </div>
              </td>
            </tr>
          ))}
        </Table>
      )}

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={editingId ? 'Edit Coupon' : 'Add Coupon'}>
        <form onSubmit={handleSubmit} className="grid grid-cols-2 gap-3">
          <input required placeholder="Code" value={form.code} onChange={(e) => setForm({ ...form, code: e.target.value.toUpperCase() })} className="col-span-2 rounded-lg border border-herb-200 px-3 py-2 text-sm" />
          <input placeholder="Description" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className="col-span-2 rounded-lg border border-herb-200 px-3 py-2 text-sm" />
          <select value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })} className="rounded-lg border border-herb-200 px-3 py-2 text-sm">
            <option value="fixed">Fixed Amount</option>
            <option value="percentage">Percentage</option>
          </select>
          <input required type="number" placeholder="Value" value={form.value} onChange={(e) => setForm({ ...form, value: e.target.value })} className="rounded-lg border border-herb-200 px-3 py-2 text-sm" />
          <input type="number" placeholder="Min Order Amount" value={form.min_order_amount} onChange={(e) => setForm({ ...form, min_order_amount: e.target.value })} className="rounded-lg border border-herb-200 px-3 py-2 text-sm" />
          <input type="number" placeholder="Max Discount" value={form.max_discount_amount} onChange={(e) => setForm({ ...form, max_discount_amount: e.target.value })} className="rounded-lg border border-herb-200 px-3 py-2 text-sm" />
          <input type="number" placeholder="Usage Limit" value={form.usage_limit} onChange={(e) => setForm({ ...form, usage_limit: e.target.value })} className="rounded-lg border border-herb-200 px-3 py-2 text-sm" />
          <input type="date" value={form.expires_at} onChange={(e) => setForm({ ...form, expires_at: e.target.value })} className="rounded-lg border border-herb-200 px-3 py-2 text-sm" />
          <select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })} className="col-span-2 rounded-lg border border-herb-200 px-3 py-2 text-sm">
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
          </select>
          <div className="col-span-2 flex gap-2">
            <Button type="button" variant="outline" onClick={() => setModalOpen(false)} className="flex-1">Cancel</Button>
            <Button type="submit" disabled={creating || updating} className="flex-1">{editingId ? 'Update' : 'Create'}</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
