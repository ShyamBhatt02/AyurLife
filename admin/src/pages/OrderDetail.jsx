import { useParams, Link } from 'react-router-dom';
import { toast } from 'react-toastify';
import Loader from '../components/common/Loader';
import Button from '../components/common/Button';
import { useGetOrderQuery, useUpdateOrderStatusMutation, useUpdatePaymentStatusMutation } from '../features/orders/ordersApi';

export default function OrderDetail() {
  const { id } = useParams();
  const { data, isLoading } = useGetOrderQuery(id);
  const [updateStatus] = useUpdateOrderStatusMutation();
  const [updatePaymentStatus] = useUpdatePaymentStatusMutation();

  if (isLoading) return <Loader />;
  const order = data?.data;
  if (!order) return <p>Order not found.</p>;

  const handleStatusChange = async (status) => {
    try {
      await updateStatus({ id, status }).unwrap();
      toast.success('Order status updated.');
    } catch {
      toast.error('Could not update status.');
    }
  };

  const handlePaymentStatusChange = async (payment_status) => {
    try {
      await updatePaymentStatus({ id, payment_status }).unwrap();
      toast.success('Payment status updated.');
    } catch {
      toast.error('Could not update payment status.');
    }
  };

  return (
    <div>
      <Link to="/orders" className="mb-4 inline-block text-sm text-herb-600 hover:underline">← Back to Orders</Link>
      <h1 className="mb-6 text-2xl font-bold text-herb-900">Order #{order.order_number}</h1>

      <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
        <div className="space-y-4">
          <div className="rounded-2xl border border-herb-100 bg-white p-6">
            <p className="mb-3 font-semibold text-herb-900">Items</p>
            <div className="space-y-2">
              {order.items.map((item) => (
                <div key={item.id} className="flex justify-between border-b border-herb-50 py-2 text-sm">
                  <span className="text-herb-700">{item.product_name} × {item.quantity}</span>
                  <span className="font-semibold text-herb-900">₹{item.total}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-2xl border border-herb-100 bg-white p-6">
            <p className="mb-3 font-semibold text-herb-900">Shipping Address</p>
            <p className="text-sm text-herb-600">
              {order.shipping_address.full_name}, {order.shipping_address.address_line1} {order.shipping_address.address_line2}<br />
              {order.shipping_address.city}, {order.shipping_address.state} {order.shipping_address.postal_code}<br />
              Phone: {order.shipping_address.phone}
            </p>
          </div>
        </div>

        <div className="space-y-4">
          <div className="rounded-2xl border border-herb-100 bg-white p-6 text-sm">
            <div className="flex justify-between text-herb-600"><span>Subtotal</span><span>₹{order.subtotal}</span></div>
            <div className="flex justify-between text-herb-600"><span>Discount</span><span>-₹{order.discount_amount}</span></div>
            <div className="flex justify-between text-herb-600"><span>Shipping</span><span>₹{order.shipping_amount}</span></div>
            <div className="flex justify-between text-herb-600"><span>Tax</span><span>₹{order.tax_amount}</span></div>
            <div className="mt-2 flex justify-between border-t border-herb-100 pt-2 font-bold text-herb-900"><span>Total</span><span>₹{order.total_amount}</span></div>
          </div>

          <div className="rounded-2xl border border-herb-100 bg-white p-6">
            <p className="mb-2 text-sm font-semibold text-herb-900">Order Status</p>
            <select defaultValue={order.status} onChange={(e) => handleStatusChange(e.target.value)} className="w-full rounded-lg border border-herb-200 px-3 py-2 text-sm">
              {['pending', 'processing', 'shipped', 'delivered', 'cancelled', 'returned'].map((s) => <option key={s} value={s}>{s}</option>)}
            </select>

            <p className="mb-2 mt-4 text-sm font-semibold text-herb-900">Payment Status</p>
            <select defaultValue={order.payment_status} onChange={(e) => handlePaymentStatusChange(e.target.value)} className="w-full rounded-lg border border-herb-200 px-3 py-2 text-sm">
              {['pending', 'paid', 'failed', 'refunded'].map((s) => <option key={s} value={s}>{s}</option>)}
            </select>
          </div>
        </div>
      </div>
    </div>
  );
}
