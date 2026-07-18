import { useState } from 'react';
import { toast } from 'react-toastify';
import { FaPlus, FaEdit, FaTrash } from 'react-icons/fa';
import Table from '../components/common/Table';
import Loader from '../components/common/Loader';
import Button from '../components/common/Button';
import Modal from '../components/common/Modal';
import ImageWithFallback from '../components/common/ImageWithFallback';
import { useGetBannersQuery, useCreateBannerMutation, useUpdateBannerMutation, useDeleteBannerMutation } from '../features/misc/miscApi';

const emptyForm = { title: '', subtitle: '', link: '', button_text: '', position: 'hero', sort_order: 0, status: 'active', image: null };

export default function Banners() {
  const { data, isLoading } = useGetBannersQuery();
  const [createBanner, { isLoading: creating }] = useCreateBannerMutation();
  const [updateBanner, { isLoading: updating }] = useUpdateBannerMutation();
  const [deleteBanner] = useDeleteBannerMutation();

  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyForm);

  const banners = data?.data || [];

  const openCreate = () => { setEditingId(null); setForm(emptyForm); setModalOpen(true); };
  const openEdit = (b) => {
    setEditingId(b.id);
    setForm({ title: b.title, subtitle: b.subtitle || '', link: b.link || '', button_text: b.button_text || '', position: b.position, sort_order: b.sort_order, status: b.status, image: null });
    setModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const formData = new FormData();
    Object.entries(form).forEach(([key, value]) => { if (value !== null && value !== '') formData.append(key, value); });
    try {
      if (editingId) {
        await updateBanner({ id: editingId, formData }).unwrap();
        toast.success('Banner updated.');
      } else {
        await createBanner(formData).unwrap();
        toast.success('Banner created.');
      }
      setModalOpen(false);
    } catch (err) {
      toast.error(err?.data?.message || 'Could not save banner.');
    }
  };

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-bold text-herb-900">Banners</h1>
        <Button onClick={openCreate}><FaPlus size={12} /> Add Banner</Button>
      </div>

      {isLoading ? <Loader /> : (
        <Table columns={['', 'Title', 'Position', 'Sort Order', 'Status', 'Actions']}>
          {banners.map((b) => (
            <tr key={b.id}>
              <td className="px-4 py-3">
                <ImageWithFallback src={b.image} alt={b.title} className="h-10 w-16 rounded-lg object-cover" />
              </td>
              <td className="px-4 py-3 font-medium text-herb-900">{b.title}</td>
              <td className="px-4 py-3 capitalize text-herb-500">{b.position}</td>
              <td className="px-4 py-3 text-herb-500">{b.sort_order}</td>
              <td className="px-4 py-3">
                <span className={`rounded-full px-2 py-1 text-xs font-semibold capitalize ${b.status === 'active' ? 'bg-herb-100 text-herb-700' : 'bg-gray-100 text-gray-600'}`}>{b.status}</span>
              </td>
              <td className="px-4 py-3">
                <div className="flex gap-3">
                  <button onClick={() => openEdit(b)} className="text-herb-600 hover:text-herb-800"><FaEdit /></button>
                  <button onClick={async () => { if (confirm('Delete this banner?')) { await deleteBanner(b.id); toast.success('Banner deleted.'); } }} className="text-terracotta-500 hover:text-terracotta-700"><FaTrash /></button>
                </div>
              </td>
            </tr>
          ))}
        </Table>
      )}

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={editingId ? 'Edit Banner' : 'Add Banner'}>
        <form onSubmit={handleSubmit} className="space-y-3">
          <input required placeholder="Title" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} className="w-full rounded-lg border border-herb-200 px-3 py-2 text-sm" />
          <input placeholder="Subtitle" value={form.subtitle} onChange={(e) => setForm({ ...form, subtitle: e.target.value })} className="w-full rounded-lg border border-herb-200 px-3 py-2 text-sm" />
          <input placeholder="Link (e.g. /shop)" value={form.link} onChange={(e) => setForm({ ...form, link: e.target.value })} className="w-full rounded-lg border border-herb-200 px-3 py-2 text-sm" />
          <input placeholder="Button Text" value={form.button_text} onChange={(e) => setForm({ ...form, button_text: e.target.value })} className="w-full rounded-lg border border-herb-200 px-3 py-2 text-sm" />
          <select value={form.position} onChange={(e) => setForm({ ...form, position: e.target.value })} className="w-full rounded-lg border border-herb-200 px-3 py-2 text-sm">
            <option value="hero">Hero</option>
            <option value="promo">Promo</option>
            <option value="category">Category</option>
          </select>
          <input type="number" placeholder="Sort Order" value={form.sort_order} onChange={(e) => setForm({ ...form, sort_order: e.target.value })} className="w-full rounded-lg border border-herb-200 px-3 py-2 text-sm" />
          <select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })} className="w-full rounded-lg border border-herb-200 px-3 py-2 text-sm">
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
          </select>
          <input type="file" accept="image/*" onChange={(e) => setForm({ ...form, image: e.target.files[0] })} className="w-full text-sm" />
          <div className="flex gap-2">
            <Button type="button" variant="outline" onClick={() => setModalOpen(false)} className="flex-1">Cancel</Button>
            <Button type="submit" disabled={creating || updating} className="flex-1">{editingId ? 'Update' : 'Create'}</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
