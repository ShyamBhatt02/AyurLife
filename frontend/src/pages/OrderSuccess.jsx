import { useParams, Link } from 'react-router-dom';
import { FaCheckCircle } from 'react-icons/fa';
import Container from '../components/common/Container';
import Loader from '../components/common/Loader';
import Button from '../components/common/Button';
import { formatPrice } from '../utils/format';
import { useGetOrderQuery } from '../features/orders/orderApi';

export default function OrderSuccess() {
  const { orderNumber } = useParams();
  const { data, isLoading } = useGetOrderQuery(orderNumber);

  if (isLoading) return <Loader className="py-32" />;

  const order = data?.data;
  if (!order) {
    return (
      <Container className="py-24 text-center">
        <p className="text-herb-600">Order not found.</p>
      </Container>
    );
  }

  return (
    <Container className="max-w-2xl py-16 text-center">
      <FaCheckCircle className="mx-auto mb-4 text-6xl text-herb-500" />
      <h1 className="font-serif text-3xl font-bold text-herb-900">Order Placed Successfully!</h1>
      <p className="mt-2 text-herb-600">
        Thank you for shopping with AyurLife. Your order <strong>#{order.order_number}</strong> has been confirmed.
      </p>

      <div className="mt-8 rounded-2xl border border-herb-100 bg-white p-6 text-left">
        <div className="flex justify-between border-b border-herb-100 pb-3">
          <span className="text-herb-500">Order Number</span>
          <span className="font-semibold text-herb-900">{order.order_number}</span>
        </div>
        <div className="flex justify-between border-b border-herb-100 py-3">
          <span className="text-herb-500">Payment Method</span>
          <span className="font-semibold uppercase text-herb-900">{order.payment_method}</span>
        </div>
        <div className="flex justify-between pt-3 font-serif text-lg font-bold text-herb-900">
          <span>Total</span>
          <span>{formatPrice(order.total_amount)}</span>
        </div>
      </div>

      <div className="mt-8 flex justify-center gap-3">
        <Button as={Link} to={`/account/orders/${order.order_number}`} variant="outline">Track Order</Button>
        <Button as={Link} to="/shop">Continue Shopping</Button>
      </div>
    </Container>
  );
}
