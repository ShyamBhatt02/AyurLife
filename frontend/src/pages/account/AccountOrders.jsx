import { Link } from 'react-router-dom';
import Loader from '../../components/common/Loader';
import { useGetOrdersQuery } from '../../features/orders/orderApi';
import { formatPrice, formatDate } from '../../utils/format';

const statusColors = {
  pending: 'bg-turmeric-100 text-turmeric-700',
  processing: 'bg-blue-100 text-blue-700',
  shipped: 'bg-purple-100 text-purple-700',
  delivered: 'bg-herb-100 text-herb-700',
  cancelled: 'bg-terracotta-100 text-terracotta-600',
  returned: 'bg-gray-100 text-gray-600',
};

export default function AccountOrders() {
  const { data, isLoading } = useGetOrdersQuery({ per_page: 20 });

  if (isLoading) return <Loader />;

  const orders = data?.data?.items || [];

  if (orders.length === 0) {
    return <p className="rounded-2xl border border-herb-100 bg-white p-6 text-herb-500">No orders yet.</p>;
  }

  return (
    <div className="space-y-3">
      {orders.map((order) => (
        <Link key={order.id} to={`/account/orders/${order.order_number}`} className="flex items-center justify-between rounded-2xl border border-herb-100 bg-white p-4 hover:shadow-sm">
          <div>
            <p className="font-semibold text-herb-900">#{order.order_number}</p>
            <p className="text-sm text-herb-500">{formatDate(order.created_at)} · {order.items?.length || 0} items</p>
          </div>
          <div className="flex items-center gap-4">
            <span className={`rounded-full px-3 py-1 text-xs font-semibold capitalize ${statusColors[order.status] || ''}`}>
              {order.status}
            </span>
            <span className="font-semibold text-herb-800">{formatPrice(order.total_amount)}</span>
          </div>
        </Link>
      ))}
    </div>
  );
}
