import { useState } from 'react';
import { toast } from 'react-toastify';
import { FaPlus, FaEdit, FaTrash } from 'react-icons/fa';
import Table from '../components/common/Table';
import Loader from '../components/common/Loader';
import Button from '../components/common/Button';
import Modal from '../components/common/Modal';
import ImageWithFallback from '../components/common/ImageWithFallback';
import {
  useGetCategoriesQuery,
  useCreateCategoryMutation,
  useUpdateCategoryMutation,
  useDeleteCategoryMutation,
} from '../features/categories/categoriesApi';

const emptyForm = { name: '', description: '', parent_id: '', sort_order: 0, status: 'active', image: null };

export default function Categories() {
  const { data, isLoading } = useGetCategoriesQuery({ per_page: 100 });
  const [createCategory, { isLoading: creating }] = useCreateCategoryMutation();
  const [updateCategory, { isLoading: updating }] = useUpdateCategoryMutation();
  const [deleteCategory] = useDeleteCategoryMutation();

  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyForm);

  const categories = data?.data?.data || data?.data || [];

  const openCreate = () => { setEditingId(null); setForm(emptyForm); setModalOpen(true); };
  const openEdit = (cat) => {
    setEditingId(cat.id);
    setForm({ name: cat.name, description: cat.description || '', parent_id: cat.parent_id || '', sort_order: cat.sort_order, status: cat.status, image: null });
    setModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const formData = new FormData();
    Object.entries(form).forEach(([key, value]) => { if (value !== null && value !== '') formData.append(key, value); });
    try {
      if (editingId) {
        await updateCategory({ id: editingId, formData }).unwrap();
        toast.success('Category updated.');
      } else {
        await createCategory(formData).unwrap();
        toast.success('Category created.');
      }
      setModalOpen(false);
    } catch (err) {
      toast.error(err?.data?.message || 'Could not save category.');
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this category?')) return;
    try {
      await deleteCategory(id).unwrap();
      toast.success('Category deleted.');
    } catch {
      toast.error('Could not delete category.');
    }
  };

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-bold text-herb-900">Categories</h1>
        <Button onClick={openCreate}><FaPlus size={12} /> Add Category</Button>
      </div>

      {isLoading ? <Loader /> : (
        <Table columns={['', 'Name', 'Products', 'Sort Order', 'Status', 'Actions']}>
          {categories.map((c) => (
            <tr key={c.id}>
              <td className="px-4 py-3">
                <ImageWithFallback src={c.image} alt={c.name} className="h-10 w-10 rounded-lg object-cover" />
              </td>
              <td className="px-4 py-3 font-medium text-herb-900">{c.name}</td>
              <td className="px-4 py-3 text-herb-500">{c.products_count ?? '-'}</td>
              <td className="px-4 py-3 text-herb-500">{c.sort_order}</td>
              <td className="px-4 py-3">
                <span className={`rounded-full px-2 py-1 text-xs font-semibold capitalize ${c.status === 'active' ? 'bg-herb-100 text-herb-700' : 'bg-gray-100 text-gray-600'}`}>{c.status}</span>
              </td>
              <td className="px-4 py-3">
                <div className="flex gap-3">
                  <button onClick={() => openEdit(c)} className="text-herb-600 hover:text-herb-800"><FaEdit /></button>
                  <button onClick={() => handleDelete(c.id)} className="text-terracotta-500 hover:text-terracotta-700"><FaTrash /></button>
                </div>
              </td>
            </tr>
          ))}
        </Table>
      )}

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={editingId ? 'Edit Category' : 'Add Category'}>
        <form onSubmit={handleSubmit} className="space-y-3">
          <input required placeholder="Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="w-full rounded-lg border border-herb-200 px-3 py-2 text-sm" />
          <textarea placeholder="Description" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className="w-full rounded-lg border border-herb-200 px-3 py-2 text-sm" rows={3} />
          <input type="number" placeholder="Sort Order" value={form.sort_order} onChange={(e) => setForm({ ...form, sort_order: e.target.value })} className="w-full rounded-lg border border-herb-200 px-3 py-2 text-sm" />
          <select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })} className="w-full rounded-lg border border-herb-200 px-3 py-2 text-sm">
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
          </select>
          <div>
            <label className="mb-1 block text-xs font-medium text-herb-600">Category Image</label>
            <input type="file" accept="image/*" onChange={(e) => setForm({ ...form, image: e.target.files[0] })} className="w-full text-sm" />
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
