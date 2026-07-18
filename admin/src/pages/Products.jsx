import { useState } from 'react';
import { toast } from 'react-toastify';
import { FaPlus, FaEdit, FaTrash, FaUndo } from 'react-icons/fa';
import Table from '../components/common/Table';
import Loader from '../components/common/Loader';
import Button from '../components/common/Button';
import Modal from '../components/common/Modal';
import Pagination from '../components/common/Pagination';
import ImageWithFallback from '../components/common/ImageWithFallback';
import {
  useGetProductsQuery,
  useCreateProductMutation,
  useUpdateProductMutation,
  useDeleteProductMutation,
  useRestoreProductMutation,
} from '../features/products/productsApi';
import { useGetCategoriesQuery } from '../features/categories/categoriesApi';
import { useGetBrandsQuery } from '../features/brands/brandsApi';

const emptyForm = {
  category_id: '', brand_id: '', name: '', sku: '', short_description: '', description: '',
  price: '', discount_price: '', stock: '', form: '', pack_size: '', status: 'draft',
  main_image: null,
};

export default function Products() {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const { data, isLoading } = useGetProductsQuery({ page, search, per_page: 15 });
  const { data: categoriesResp } = useGetCategoriesQuery({ per_page: 100 });
  const { data: brandsResp } = useGetBrandsQuery({ per_page: 100 });
  const [createProduct, { isLoading: creating }] = useCreateProductMutation();
  const [updateProduct, { isLoading: updating }] = useUpdateProductMutation();
  const [deleteProduct] = useDeleteProductMutation();
  const [restoreProduct] = useRestoreProductMutation();

  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyForm);

  const items = data?.data?.items || [];
  const pagination = data?.data?.pagination;
  const categories = categoriesResp?.data?.data || categoriesResp?.data || [];
  const brands = brandsResp?.data?.data || brandsResp?.data || [];

  const openCreate = () => {
    setEditingId(null);
    setForm(emptyForm);
    setModalOpen(true);
  };

  const openEdit = (product) => {
    setEditingId(product.id);
    setForm({
      category_id: product.category?.id || '',
      brand_id: product.brand?.id || '',
      name: product.name,
      sku: product.sku,
      short_description: product.short_description || '',
      description: product.description || '',
      price: product.price,
      discount_price: product.discount_price || '',
      stock: product.stock,
      form: product.form || '',
      pack_size: product.pack_size || '',
      status: product.status,
      main_image: null,
    });
    setModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const formData = new FormData();
    Object.entries(form).forEach(([key, value]) => {
      if (value !== null && value !== '') formData.append(key, value);
    });

    try {
      if (editingId) {
        await updateProduct({ id: editingId, formData }).unwrap();
        toast.success('Product updated successfully.');
      } else {
        await createProduct(formData).unwrap();
        toast.success('Product created successfully.');
      }
      setModalOpen(false);
    } catch (err) {
      toast.error(err?.data?.message || 'Could not save product.');
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this product?')) return;
    try {
      await deleteProduct(id).unwrap();
      toast.success('Product deleted.');
    } catch {
      toast.error('Could not delete product.');
    }
  };

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-bold text-herb-900">Products</h1>
        <Button onClick={openCreate}><FaPlus size={12} /> Add Product</Button>
      </div>

      <input
        placeholder="Search products..."
        value={search}
        onChange={(e) => { setSearch(e.target.value); setPage(1); }}
        className="mb-4 w-full max-w-sm rounded-lg border border-herb-200 px-4 py-2 text-sm"
      />

      {isLoading ? <Loader /> : (
        <Table columns={['', 'Name', 'SKU', 'Category', 'Price', 'Stock', 'Status', 'Actions']}>
          {items.map((p) => (
            <tr key={p.id} className={p.deleted_at ? 'opacity-50' : ''}>
              <td className="px-4 py-3">
                <ImageWithFallback src={p.main_image} alt={p.name} className="h-10 w-10 rounded-lg object-cover" />
              </td>
              <td className="px-4 py-3 font-medium text-herb-900">{p.name}</td>
              <td className="px-4 py-3 text-herb-500">{p.sku}</td>
              <td className="px-4 py-3 text-herb-500">{p.category?.name}</td>
              <td className="px-4 py-3 text-herb-700">₹{p.price}</td>
              <td className="px-4 py-3 text-herb-700">{p.stock}</td>
              <td className="px-4 py-3">
                <span className={`rounded-full px-2 py-1 text-xs font-semibold capitalize ${p.status === 'active' ? 'bg-herb-100 text-herb-700' : 'bg-gray-100 text-gray-600'}`}>
                  {p.status}
                </span>
              </td>
              <td className="px-4 py-3">
                <div className="flex gap-3">
                  <button onClick={() => openEdit(p)} className="text-herb-600 hover:text-herb-800"><FaEdit /></button>
                  {p.deleted_at ? (
                    <button onClick={() => restoreProduct(p.id)} className="text-blue-500 hover:text-blue-700"><FaUndo /></button>
                  ) : (
                    <button onClick={() => handleDelete(p.id)} className="text-terracotta-500 hover:text-terracotta-700"><FaTrash /></button>
                  )}
                </div>
              </td>
            </tr>
          ))}
        </Table>
      )}

      <Pagination pagination={pagination} onPageChange={setPage} />

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={editingId ? 'Edit Product' : 'Add Product'} maxWidth="max-w-2xl">
        <form onSubmit={handleSubmit} className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <input required placeholder="Product Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="rounded-lg border border-herb-200 px-3 py-2 text-sm sm:col-span-2" />
          <input required placeholder="SKU" value={form.sku} onChange={(e) => setForm({ ...form, sku: e.target.value })} className="rounded-lg border border-herb-200 px-3 py-2 text-sm" />
          <select required value={form.category_id} onChange={(e) => setForm({ ...form, category_id: e.target.value })} className="rounded-lg border border-herb-200 px-3 py-2 text-sm">
            <option value="">Select Category</option>
            {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
          <select value={form.brand_id} onChange={(e) => setForm({ ...form, brand_id: e.target.value })} className="rounded-lg border border-herb-200 px-3 py-2 text-sm">
            <option value="">Select Brand</option>
            {brands.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}
          </select>
          <select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })} className="rounded-lg border border-herb-200 px-3 py-2 text-sm">
            <option value="draft">Draft</option>
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
          </select>
          <input required type="number" step="0.01" placeholder="Price" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} className="rounded-lg border border-herb-200 px-3 py-2 text-sm" />
          <input type="number" step="0.01" placeholder="Discount Price" value={form.discount_price} onChange={(e) => setForm({ ...form, discount_price: e.target.value })} className="rounded-lg border border-herb-200 px-3 py-2 text-sm" />
          <input required type="number" placeholder="Stock" value={form.stock} onChange={(e) => setForm({ ...form, stock: e.target.value })} className="rounded-lg border border-herb-200 px-3 py-2 text-sm" />
          <input placeholder="Form (Tablet/Oil/etc.)" value={form.form} onChange={(e) => setForm({ ...form, form: e.target.value })} className="rounded-lg border border-herb-200 px-3 py-2 text-sm" />
          <input placeholder="Pack Size" value={form.pack_size} onChange={(e) => setForm({ ...form, pack_size: e.target.value })} className="rounded-lg border border-herb-200 px-3 py-2 text-sm sm:col-span-2" />
          <textarea placeholder="Short Description" value={form.short_description} onChange={(e) => setForm({ ...form, short_description: e.target.value })} className="rounded-lg border border-herb-200 px-3 py-2 text-sm sm:col-span-2" rows={2} />
          <textarea placeholder="Full Description" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className="rounded-lg border border-herb-200 px-3 py-2 text-sm sm:col-span-2" rows={4} />
          <div className="sm:col-span-2">
            <label className="mb-1 block text-xs font-medium text-herb-600">Main Image</label>
            <input type="file" accept="image/*" onChange={(e) => setForm({ ...form, main_image: e.target.files[0] })} className="w-full text-sm" />
          </div>
          <div className="flex gap-2 sm:col-span-2">
            <Button type="button" variant="outline" onClick={() => setModalOpen(false)} className="flex-1">Cancel</Button>
            <Button type="submit" disabled={creating || updating} className="flex-1">{editingId ? 'Update' : 'Create'}</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
