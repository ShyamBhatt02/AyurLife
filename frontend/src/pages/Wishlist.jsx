import { Link } from 'react-router-dom';
import { toast } from 'react-toastify';
import { FaTrash } from 'react-icons/fa';
import Container from '../components/common/Container';
import Loader from '../components/common/Loader';
import Button from '../components/common/Button';
import ImageWithFallback from '../components/common/ImageWithFallback';
import { formatPrice } from '../utils/format';
import { useGetWishlistQuery, useRemoveFromWishlistMutation } from '../features/wishlist/wishlistApi';
import { useAddToCartMutation } from '../features/cart/cartApi';

export default function Wishlist() {
  const { data, isLoading } = useGetWishlistQuery();
  const [removeFromWishlist] = useRemoveFromWishlistMutation();
  const [addToCart] = useAddToCartMutation();

  if (isLoading) return <Loader className="py-32" />;

  const items = data?.data || [];

  if (items.length === 0) {
    return (
      <Container className="py-24 text-center">
        <h1 className="mb-4 font-serif text-2xl font-bold text-herb-900">Your wishlist is empty</h1>
        <Button as={Link} to="/shop">Explore Products</Button>
      </Container>
    );
  }

  return (
    <Container className="py-10">
      <h1 className="mb-8 font-serif text-3xl font-bold text-herb-900">My Wishlist</h1>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {items.map((product) => (
          <div key={product.id} className="rounded-2xl border border-herb-100 bg-white p-4">
            <Link to={`/product/${product.slug}`}>
              <ImageWithFallback
                src={product.main_image}
                alt={product.name}
                className="aspect-square w-full rounded-xl object-cover"
              />
              <p className="mt-3 font-semibold text-herb-900">{product.name}</p>
              <p className="text-herb-700">{formatPrice(product.effective_price)}</p>
            </Link>
            <div className="mt-3 flex gap-2">
              <Button
                className="flex-1"
                onClick={async () => {
                  try {
                    await addToCart({ product_id: product.id, quantity: 1 }).unwrap();
                    toast.success('Added to cart');
                  } catch {
                    toast.error('Could not add to cart.');
                  }
                }}
              >
                Add to Cart
              </Button>
              <button
                onClick={async () => {
                  await removeFromWishlist(product.id);
                }}
                className="rounded-full border border-herb-200 p-3 text-terracotta-500 hover:bg-herb-50"
              >
                <FaTrash size={14} />
              </button>
            </div>
          </div>
        ))}
      </div>
    </Container>
  );
}
