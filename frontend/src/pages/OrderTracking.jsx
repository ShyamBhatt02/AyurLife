import { useParams, Link } from 'react-router-dom';
import { toast } from 'react-toastify';
import Container from '../components/common/Container';
import Loader from '../components/common/Loader';
import Button from '../components/common/Button';
import { formatPrice, formatDate } from '../utils/format';
import { useGetOrderQuery, useCancelOrderMutation } from '../features/orders/orderApi';
import axiosClient from '../api/axiosClient';

const STEPS = ['pending', 'processing', 'shipped', 'delivered'];

export default function OrderTracking() {
  const { orderNumber } = useParams();
  const { data, isLoading } = useGetOrderQuery(orderNumber);
  const [cancelOrder, { isLoading: cancelling }] = useCancelOrderMutation();

  if (isLoading) return <Loader className="py-32" />;

  const order = data?.data;
  if (!order) {
    return (
      <Container className="py-24 text-center">
        <p className="text-herb-600">Order not found.</p>
      </Container>
    );
  }

  const currentStepIndex = STEPS.indexOf(order.status);
  const isCancelled = ['cancelled', 'returned'].includes(order.status);

  const handleCancel = async () => {
    try {
      await cancelOrder(orderNumber).unwrap();
      toast.success('Order cancelled successfully.');
    } catch (err) {
      toast.error(err?.data?.message || 'Could not cancel order.');
    }
  };

  const handleInvoice = async () => {
    try {
      const res = await axiosClient.get(`/orders/${orderNumber}/invoice`, { responseType: 'blob' });
      const url = window.URL.createObjectURL(new Blob([res.data]));
      const link = document.createElement('a');
      link.href = url;
      link.download = `invoice-${orderNumber}.pdf`;
      link.click();
    } catch {
      toast.error('Could not download invoice.');
    }
  };

  return (
    <Container className="py-10">
      <nav className="mb-4 text-sm text-herb-500">
        <Link to="/account/orders">My Orders</Link> / <span className="text-herb-800">{order.order_number}</span>
      </nav>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-serif text-2xl font-bold text-herb-900">Order #{order.order_number}</h1>
        <div className="flex gap-2">
          <Button variant="outline" onClick={handleInvoice}>Download Invoice</Button>
          {!isCancelled && !['shipped', 'delivered'].includes(order.status) && (
            <Button variant="danger" onClick={handleCancel} disabled={cancelling}>Cancel Order</Button>
          )}
        </div>
      </div>

      {!isCancelled ? (
        <div className="mb-10 flex items-center justify-between">
          {STEPS.map((step, i) => (
            <div key={step} className="flex flex-1 items-center">
              <div className={`flex h-9 w-9 items-center justify-center rounded-full text-xs font-bold ${i <= currentStepIndex ? 'bg-herb-600 text-white' : 'bg-herb-100 text-herb-400'}`}>
                {i + 1}
              </div>
              <p className="ml-2 hidden text-xs font-medium capitalize text-herb-600 sm:block">{step}</p>
              {i < STEPS.length - 1 && <div className={`mx-2 h-0.5 flex-1 ${i < currentStepIndex ? 'bg-herb-600' : 'bg-herb-100'}`} />}
            </div>
          ))}
        </div>
      ) : (
        <p className="mb-10 rounded-xl bg-terracotta-50 p-4 font-semibold capitalize text-terracotta-600">
          Order {order.status}
        </p>
      )}

      <div className="grid gap-8 lg:grid-cols-[1fr_320px]">
        <div className="space-y-3">
          {order.items.map((item) => (
            <div key={item.id} className="flex justify-between rounded-2xl border border-herb-100 bg-white p-4">
              <div>
                <p className="font-semibold text-herb-900">{item.product_name}</p>
                <p className="text-sm text-herb-500">{item.product_sku} × {item.quantity}</p>
              </div>
              <span className="font-semibold text-herb-800">{formatPrice(item.total)}</span>
            </div>
          ))}
        </div>

        <div className="h-fit space-y-4">
          <div className="rounded-2xl border border-herb-100 bg-white p-6">
            <p className="mb-3 font-semibold text-herb-900">Shipping Address</p>
            <p className="text-sm text-herb-600">
              {order.shipping_address.full_name}<br />
              {order.shipping_address.address_line1}, {order.shipping_address.address_line2}<br />
              {order.shipping_address.city}, {order.shipping_address.state} {order.shipping_address.postal_code}<br />
              {order.shipping_address.country}<br />
              Phone: {order.shipping_address.phone}
            </p>
          </div>

          <div className="rounded-2xl border border-herb-100 bg-white p-6 text-sm">
            <div className="flex justify-between text-herb-600"><span>Subtotal</span><span>{formatPrice(order.subtotal)}</span></div>
            <div className="flex justify-between text-herb-600"><span>Discount</span><span>-{formatPrice(order.discount_amount)}</span></div>
            <div className="flex justify-between text-herb-600"><span>Shipping</span><span>{formatPrice(order.shipping_amount)}</span></div>
            <div className="flex justify-between text-herb-600"><span>Tax</span><span>{formatPrice(order.tax_amount)}</span></div>
            <div className="mt-2 flex justify-between border-t border-herb-100 pt-2 font-serif text-lg font-bold text-herb-900">
              <span>Total</span><span>{formatPrice(order.total_amount)}</span>
            </div>
            <p className="mt-3 text-xs text-herb-400">Ordered on {formatDate(order.created_at)}</p>
          </div>
        </div>
      </div>
    </Container>
  );
}
