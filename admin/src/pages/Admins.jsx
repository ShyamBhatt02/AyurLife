import { useState } from 'react';
import { toast } from 'react-toastify';
import { FaPlus, FaTrash } from 'react-icons/fa';
import Table from '../components/common/Table';
import Loader from '../components/common/Loader';
import Button from '../components/common/Button';
import Modal from '../components/common/Modal';
import { useGetAdminsQuery, useCreateAdminMutation, useUpdateAdminRoleMutation, useDeleteAdminMutation } from '../features/misc/miscApi';

const emptyForm = { name: '', email: '', phone: '', password: '', role: 'manager' };

export default function Admins() {
  const { data, isLoading } = useGetAdminsQuery();
  const [createAdmin, { isLoading: creating }] = useCreateAdminMutation();
  const [updateRole] = useUpdateAdminRoleMutation();
  const [deleteAdmin] = useDeleteAdminMutation();
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState(emptyForm);

  const admins = data?.data || [];

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await createAdmin(form).unwrap();
      toast.success('Admin user created.');
      setForm(emptyForm);
      setModalOpen(false);
    } catch (err) {
      toast.error(err?.data?.message || 'Could not create admin user.');
    }
  };

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-bold text-herb-900">Admin Users</h1>
        <Button onClick={() => setModalOpen(true)}><FaPlus size={12} /> Add Admin</Button>
      </div>

      {isLoading ? <Loader /> : (
        <Table columns={['Name', 'Email', 'Role', 'Actions']}>
          {admins.map((a) => (
            <tr key={a.id}>
              <td className="px-4 py-3 font-medium text-herb-900">{a.name}</td>
              <td className="px-4 py-3 text-herb-500">{a.email}</td>
              <td className="px-4 py-3">
                {a.roles?.includes('super-admin') ? (
                  <span className="rounded-full bg-herb-100 px-2 py-1 text-xs font-semibold text-herb-700">Super Admin</span>
                ) : (
                  <select defaultValue={a.roles?.[0]} onChange={(e) => updateRole({ id: a.id, role: e.target.value })} className="rounded-lg border border-herb-200 px-2 py-1 text-xs">
                    <option value="admin">Admin</option>
                    <option value="manager">Manager</option>
                  </select>
                )}
              </td>
              <td className="px-4 py-3">
                {!a.roles?.includes('super-admin') && (
                  <button onClick={async () => { if (confirm('Remove this admin?')) { await deleteAdmin(a.id); toast.success('Admin removed.'); } }} className="text-terracotta-500 hover:text-terracotta-700"><FaTrash /></button>
                )}
              </td>
            </tr>
          ))}
        </Table>
      )}

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title="Add Admin User">
        <form onSubmit={handleSubmit} className="space-y-3">
          <input required placeholder="Full Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="w-full rounded-lg border border-herb-200 px-3 py-2 text-sm" />
          <input required type="email" placeholder="Email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="w-full rounded-lg border border-herb-200 px-3 py-2 text-sm" />
          <input placeholder="Phone" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} className="w-full rounded-lg border border-herb-200 px-3 py-2 text-sm" />
          <input required type="password" placeholder="Password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} className="w-full rounded-lg border border-herb-200 px-3 py-2 text-sm" />
          <select value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })} className="w-full rounded-lg border border-herb-200 px-3 py-2 text-sm">
            <option value="admin">Admin</option>
            <option value="manager">Manager</option>
          </select>
          <div className="flex gap-2">
            <Button type="button" variant="outline" onClick={() => setModalOpen(false)} className="flex-1">Cancel</Button>
            <Button type="submit" disabled={creating} className="flex-1">Create</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
