import { useState } from 'react';
import { toast } from 'react-toastify';
import Table from '../components/common/Table';
import Loader from '../components/common/Loader';
import Pagination from '../components/common/Pagination';
import { useGetCustomersQuery, useUpdateCustomerStatusMutation } from '../features/customers/customersApi';

export default function Customers() {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const { data, isLoading } = useGetCustomersQuery({ page, search, per_page: 15 });
  const [updateStatus] = useUpdateCustomerStatusMutation();

  const items = data?.data?.items || [];
  const pagination = data?.data?.pagination;

  const handleStatusChange = async (id, status) => {
    try {
      await updateStatus({ id, status }).unwrap();
      toast.success('Customer status updated.');
    } catch {
      toast.error('Could not update status.');
    }
  };

  return (
    <div>
      <h1 className="mb-6 text-2xl font-bold text-herb-900">Customers</h1>
      <input
        placeholder="Search customers..."
        value={search}
        onChange={(e) => { setSearch(e.target.value); setPage(1); }}
        className="mb-4 w-full max-w-sm rounded-lg border border-herb-200 px-4 py-2 text-sm"
      />

      {isLoading ? <Loader /> : (
        <Table columns={['Name', 'Email', 'Phone', 'Status', 'Joined']}>
          {items.map((c) => (
            <tr key={c.id}>
              <td className="px-4 py-3 font-medium text-herb-900">{c.name}</td>
              <td className="px-4 py-3 text-herb-500">{c.email}</td>
              <td className="px-4 py-3 text-herb-500">{c.phone || '-'}</td>
              <td className="px-4 py-3">
                <select defaultValue={c.status} onChange={(e) => handleStatusChange(c.id, e.target.value)} className="rounded-lg border border-herb-200 px-2 py-1 text-xs">
                  <option value="active">Active</option>
                  <option value="inactive">Inactive</option>
                  <option value="banned">Banned</option>
                </select>
              </td>
              <td className="px-4 py-3 text-herb-500">{new Date(c.created_at).toLocaleDateString()}</td>
            </tr>
          ))}
        </Table>
      )}

      <Pagination pagination={pagination} onPageChange={setPage} />
    </div>
  );
}
