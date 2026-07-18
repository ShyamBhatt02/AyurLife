import { Link, useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { FaTrash, FaMinus, FaPlus } from 'react-icons/fa';
import Container from '../components/common/Container';
import Loader from '../components/common/Loader';
import Button from '../components/common/Button';
import ImageWithFallback from '../components/common/ImageWithFallback';
import { formatPrice } from '../utils/format';
import { useGetCartQuery, useUpdateCartItemMutation, useRemoveCartItemMutation } from '../features/cart/cartApi';

export default function Cart() {
  const navigate = useNavigate();
  const { data, isLoading } = useGetCartQuery();
  const [updateItem] = useUpdateCartItemMutation();
  const [removeItem] = useRemoveCartItemMutation();

  if (isLoading) return <Loader className="py-32" />;

  const cart = data?.data;
  const items = cart?.items || [];

  const handleQuantityChange = async (itemId, quantity) => {
    if (quantity < 1) return;
    try {
      await updateItem({ itemId, quantity }).unwrap();
    } catch (err) {
      toast.error(err?.data?.message || 'Could not update quantity.');
    }
  };

  const handleRemove = async (itemId) => {
    try {
      await removeItem(itemId).unwrap();
      toast.success('Item removed');
    } catch {
      toast.error('Could not remove item.');
    }
  };

  if (items.length === 0) {
    return (
      <Container className="py-24 text-center">
        <h1 className="mb-4 font-serif text-2xl font-bold text-herb-900">Your cart is empty</h1>
        <p className="mb-6 text-herb-500">Looks like you haven't added anything yet.</p>
        <Button as={Link} to="/shop">Continue Shopping</Button>
      </Container>
    );
  }

  return (
    <Container className="py-10">
      <h1 className="mb-8 font-serif text-3xl font-bold text-herb-900">Shopping Cart</h1>

      <div className="grid gap-8 lg:grid-cols-[1fr_340px]">
        <div className="space-y-4">
          {items.map((item) => (
            <div key={item.id} className="flex gap-4 rounded-2xl border border-herb-100 bg-white p-4">
              <ImageWithFallback
                src={item.product?.main_image}
                alt={item.product?.name}
                className="h-20 w-20 rounded-xl object-cover"
              />
              <div className="flex-1">
                <Link to={`/product/${item.product?.slug}`} className="font-semibold text-herb-900 hover:text-herb-700">
                  {item.product?.name}
                </Link>
                <p className="mt-1 text-sm text-herb-500">{formatPrice(item.price)} each</p>
                <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center rounded-full border border-herb-200">
                    <button onClick={() => handleQuantityChange(item.id, item.quantity - 1)} className="p-2 text-herb-600"><FaMinus size={10} /></button>
                    <span className="w-8 text-center text-sm font-semibold">{item.quantity}</span>
                    <button onClick={() => handleQuantityChange(item.id, item.quantity + 1)} className="p-2 text-herb-600"><FaPlus size={10} /></button>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="font-semibold text-herb-800">{formatPrice(item.total)}</span>
                    <button onClick={() => handleRemove(item.id)} className="text-terracotta-500 hover:text-terracotta-600">
                      <FaTrash size={14} />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="h-fit rounded-2xl border border-herb-100 bg-white p-6">
          <p className="mb-4 font-serif text-xl font-bold text-herb-900">Order Summary</p>
          <div className="flex justify-between text-sm text-herb-600">
            <span>Subtotal ({cart.items_count} items)</span>
            <span>{formatPrice(cart.subtotal)}</span>
          </div>
          <p className="mt-2 text-xs text-herb-400">Shipping & taxes calculated at checkout.</p>
          <Button onClick={() => navigate('/checkout')} className="mt-6 w-full">
            Proceed to Checkout
          </Button>
        </div>
      </div>
    </Container>
  );
}
