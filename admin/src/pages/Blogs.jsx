import { useState } from 'react';
import { toast } from 'react-toastify';
import { FaPlus, FaEdit, FaTrash } from 'react-icons/fa';
import Table from '../components/common/Table';
import Loader from '../components/common/Loader';
import Button from '../components/common/Button';
import Modal from '../components/common/Modal';
import ImageWithFallback from '../components/common/ImageWithFallback';
import { useGetBlogsQuery, useCreateBlogMutation, useUpdateBlogMutation, useDeleteBlogMutation } from '../features/misc/miscApi';

const emptyForm = { title: '', excerpt: '', content: '', category: '', status: 'draft', featured_image: null };

export default function Blogs() {
  const { data, isLoading } = useGetBlogsQuery({ per_page: 50 });
  const [createBlog, { isLoading: creating }] = useCreateBlogMutation();
  const [updateBlog, { isLoading: updating }] = useUpdateBlogMutation();
  const [deleteBlog] = useDeleteBlogMutation();

  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyForm);

  const blogs = data?.data?.data || data?.data || [];

  const openCreate = () => { setEditingId(null); setForm(emptyForm); setModalOpen(true); };
  const openEdit = (b) => {
    setEditingId(b.id);
    setForm({ title: b.title, excerpt: b.excerpt || '', content: b.content, category: b.category || '', status: b.status, featured_image: null });
    setModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const formData = new FormData();
    Object.entries(form).forEach(([key, value]) => { if (value !== null && value !== '') formData.append(key, value); });
    try {
      if (editingId) {
        await updateBlog({ id: editingId, formData }).unwrap();
        toast.success('Blog post updated.');
      } else {
        await createBlog(formData).unwrap();
        toast.success('Blog post created.');
      }
      setModalOpen(false);
    } catch (err) {
      toast.error(err?.data?.message || 'Could not save blog post.');
    }
  };

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-bold text-herb-900">Blog Posts</h1>
        <Button onClick={openCreate}><FaPlus size={12} /> Add Post</Button>
      </div>

      {isLoading ? <Loader /> : (
        <Table columns={['', 'Title', 'Category', 'Status', 'Actions']}>
          {blogs.map((b) => (
            <tr key={b.id}>
              <td className="px-4 py-3">
                <ImageWithFallback src={b.featured_image} alt={b.title} className="h-10 w-16 rounded-lg object-cover" />
              </td>
              <td className="px-4 py-3 font-medium text-herb-900">{b.title}</td>
              <td className="px-4 py-3 text-herb-500">{b.category}</td>
              <td className="px-4 py-3">
                <span className={`rounded-full px-2 py-1 text-xs font-semibold capitalize ${b.status === 'published' ? 'bg-herb-100 text-herb-700' : 'bg-gray-100 text-gray-600'}`}>{b.status}</span>
              </td>
              <td className="px-4 py-3">
                <div className="flex gap-3">
                  <button onClick={() => openEdit(b)} className="text-herb-600 hover:text-herb-800"><FaEdit /></button>
                  <button onClick={async () => { if (confirm('Delete this post?')) { await deleteBlog(b.id); toast.success('Blog post deleted.'); } }} className="text-terracotta-500 hover:text-terracotta-700"><FaTrash /></button>
                </div>
              </td>
            </tr>
          ))}
        </Table>
      )}

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={editingId ? 'Edit Post' : 'Add Post'} maxWidth="max-w-2xl">
        <form onSubmit={handleSubmit} className="space-y-3">
          <input required placeholder="Title" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} className="w-full rounded-lg border border-herb-200 px-3 py-2 text-sm" />
          <input placeholder="Category" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} className="w-full rounded-lg border border-herb-200 px-3 py-2 text-sm" />
          <textarea placeholder="Excerpt" value={form.excerpt} onChange={(e) => setForm({ ...form, excerpt: e.target.value })} className="w-full rounded-lg border border-herb-200 px-3 py-2 text-sm" rows={2} />
          <textarea required placeholder="Content" value={form.content} onChange={(e) => setForm({ ...form, content: e.target.value })} className="w-full rounded-lg border border-herb-200 px-3 py-2 text-sm" rows={8} />
          <select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })} className="w-full rounded-lg border border-herb-200 px-3 py-2 text-sm">
            <option value="draft">Draft</option>
            <option value="published">Published</option>
          </select>
          <input type="file" accept="image/*" onChange={(e) => setForm({ ...form, featured_image: e.target.files[0] })} className="w-full text-sm" />
          <div className="flex gap-2">
            <Button type="button" variant="outline" onClick={() => setModalOpen(false)} className="flex-1">Cancel</Button>
            <Button type="submit" disabled={creating || updating} className="flex-1">{editingId ? 'Update' : 'Create'}</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
