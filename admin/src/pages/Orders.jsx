import { useState } from 'react';
import { Link } from 'react-router-dom';
import Table from '../components/common/Table';
import Loader from '../components/common/Loader';
import Pagination from '../components/common/Pagination';
import { useGetOrdersQuery } from '../features/orders/ordersApi';

const statusColors = {
  pending: 'bg-turmeric-100 text-turmeric-700',
  processing: 'bg-blue-100 text-blue-700',
  shipped: 'bg-purple-100 text-purple-700',
  delivered: 'bg-herb-100 text-herb-700',
  cancelled: 'bg-terracotta-100 text-terracotta-600',
  returned: 'bg-gray-100 text-gray-600',
};

export default function Orders() {
  const [page, setPage] = useState(1);
  const [status, setStatus] = useState('');
  const { data, isLoading } = useGetOrdersQuery({ page, status: status || undefined, per_page: 15 });

  const items = data?.data?.items || [];
  const pagination = data?.data?.pagination;

  return (
    <div>
      <h1 className="mb-6 text-2xl font-bold text-herb-900">Orders</h1>

      <select value={status} onChange={(e) => { setStatus(e.target.value); setPage(1); }} className="mb-4 rounded-lg border border-herb-200 px-3 py-2 text-sm">
        <option value="">All Statuses</option>
        {['pending', 'processing', 'shipped', 'delivered', 'cancelled', 'returned'].map((s) => (
          <option key={s} value={s}>{s}</option>
        ))}
      </select>

      {isLoading ? <Loader /> : (
        <Table columns={['Order #', 'Customer', 'Total', 'Payment', 'Status', '']}>
          {items.map((order) => (
            <tr key={order.id}>
              <td className="px-4 py-3 font-medium text-herb-900">{order.order_number}</td>
              <td className="px-4 py-3 text-herb-500">{order.user?.name}</td>
              <td className="px-4 py-3 text-herb-700">₹{order.total_amount}</td>
              <td className="px-4 py-3 capitalize text-herb-500">{order.payment_method} / {order.payment_status}</td>
              <td className="px-4 py-3">
                <span className={`rounded-full px-2 py-1 text-xs font-semibold capitalize ${statusColors[order.status]}`}>{order.status}</span>
              </td>
              <td className="px-4 py-3">
                <Link to={`/orders/${order.id}`} className="font-semibold text-herb-700 hover:underline">View</Link>
              </td>
            </tr>
          ))}
        </Table>
      )}

      <Pagination pagination={pagination} onPageChange={setPage} />
    </div>
  );
}
