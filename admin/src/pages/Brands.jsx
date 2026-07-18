import { useState } from 'react';
import { toast } from 'react-toastify';
import { FaPlus, FaEdit, FaTrash } from 'react-icons/fa';
import Table from '../components/common/Table';
import Loader from '../components/common/Loader';
import Button from '../components/common/Button';
import Modal from '../components/common/Modal';
import ImageWithFallback from '../components/common/ImageWithFallback';
import { useGetBrandsQuery, useCreateBrandMutation, useUpdateBrandMutation, useDeleteBrandMutation } from '../features/brands/brandsApi';

const emptyForm = { name: '', description: '', status: 'active', logo: null };

export default function Brands() {
  const { data, isLoading } = useGetBrandsQuery({ per_page: 100 });
  const [createBrand, { isLoading: creating }] = useCreateBrandMutation();
  const [updateBrand, { isLoading: updating }] = useUpdateBrandMutation();
  const [deleteBrand] = useDeleteBrandMutation();

  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyForm);

  const brands = data?.data?.data || data?.data || [];

  const openCreate = () => { setEditingId(null); setForm(emptyForm); setModalOpen(true); };
  const openEdit = (b) => { setEditingId(b.id); setForm({ name: b.name, description: b.description || '', status: b.status, logo: null }); setModalOpen(true); };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const formData = new FormData();
    Object.entries(form).forEach(([key, value]) => { if (value !== null && value !== '') formData.append(key, value); });
    try {
      if (editingId) {
        await updateBrand({ id: editingId, formData }).unwrap();
        toast.success('Brand updated.');
      } else {
        await createBrand(formData).unwrap();
        toast.success('Brand created.');
      }
      setModalOpen(false);
    } catch (err) {
      toast.error(err?.data?.message || 'Could not save brand.');
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this brand?')) return;
    await deleteBrand(id);
    toast.success('Brand deleted.');
  };

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-bold text-herb-900">Brands</h1>
        <Button onClick={openCreate}><FaPlus size={12} /> Add Brand</Button>
      </div>

      {isLoading ? <Loader /> : (
        <Table columns={['', 'Name', 'Status', 'Actions']}>
          {brands.map((b) => (
            <tr key={b.id}>
              <td className="px-4 py-3">
                <ImageWithFallback src={b.logo} alt={b.name} className="h-10 w-10 rounded-lg object-cover" />
              </td>
              <td className="px-4 py-3 font-medium text-herb-900">{b.name}</td>
              <td className="px-4 py-3">
                <span className={`rounded-full px-2 py-1 text-xs font-semibold capitalize ${b.status === 'active' ? 'bg-herb-100 text-herb-700' : 'bg-gray-100 text-gray-600'}`}>{b.status}</span>
              </td>
              <td className="px-4 py-3">
                <div className="flex gap-3">
                  <button onClick={() => openEdit(b)} className="text-herb-600 hover:text-herb-800"><FaEdit /></button>
                  <button onClick={() => handleDelete(b.id)} className="text-terracotta-500 hover:text-terracotta-700"><FaTrash /></button>
                </div>
              </td>
            </tr>
          ))}
        </Table>
      )}

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={editingId ? 'Edit Brand' : 'Add Brand'}>
        <form onSubmit={handleSubmit} className="space-y-3">
          <input required placeholder="Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="w-full rounded-lg border border-herb-200 px-3 py-2 text-sm" />
          <textarea placeholder="Description" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className="w-full rounded-lg border border-herb-200 px-3 py-2 text-sm" rows={3} />
          <select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })} className="w-full rounded-lg border border-herb-200 px-3 py-2 text-sm">
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
          </select>
          <div>
            <label className="mb-1 block text-xs font-medium text-herb-600">Brand Logo</label>
            <input type="file" accept="image/*" onChange={(e) => setForm({ ...form, logo: e.target.files[0] })} className="w-full text-sm" />
          </div>
          <div className="flex gap-2">
            <Button type="button" variant="outline" onClick={() => setModalOpen(false)} className="flex-1">Cancel</Button>
            <Button type="submit" disabled={creating || updating} className="flex-1">{editingId ? 'Update' : 'Create'}</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
