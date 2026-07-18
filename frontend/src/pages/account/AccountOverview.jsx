import { useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import { selectCurrentUser } from '../../features/auth/authSlice';
import { useGetOrdersQuery } from '../../features/orders/orderApi';
import { formatPrice, formatDate } from '../../utils/format';

export default function AccountOverview() {
  const user = useSelector(selectCurrentUser);
  const { data } = useGetOrdersQuery({ per_page: 3 });
  const orders = data?.data?.items || [];

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-herb-100 bg-white p-6">
        <p className="font-semibold text-herb-900">Welcome back, {user?.name}!</p>
        <p className="mt-1 text-sm text-herb-500">{user?.email}</p>
      </div>

      <div className="rounded-2xl border border-herb-100 bg-white p-6">
        <div className="mb-4 flex items-center justify-between">
          <p className="font-semibold text-herb-900">Recent Orders</p>
          <Link to="/account/orders" className="text-sm font-semibold text-herb-700 hover:underline">View All</Link>
        </div>
        {orders.length === 0 && <p className="text-sm text-herb-500">You haven't placed any orders yet.</p>}
        <div className="space-y-3">
          {orders.map((order) => (
            <Link key={order.id} to={`/account/orders/${order.order_number}`} className="flex items-center justify-between rounded-xl border border-herb-100 p-3 hover:bg-herb-50">
              <div>
                <p className="text-sm font-semibold text-herb-900">#{order.order_number}</p>
                <p className="text-xs text-herb-500">{formatDate(order.created_at)} · <span className="capitalize">{order.status}</span></p>
              </div>
              <span className="font-semibold text-herb-800">{formatPrice(order.total_amount)}</span>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
