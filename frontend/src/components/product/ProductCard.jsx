import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FaRegHeart, FaShoppingBag } from 'react-icons/fa';
import { toast } from 'react-toastify';
import { formatPrice } from '../../utils/format';
import StarRating from '../common/StarRating';
import ImageWithFallback from '../common/ImageWithFallback';
import { useAddToCartMutation } from '../../features/cart/cartApi';
import { useAddToWishlistMutation } from '../../features/wishlist/wishlistApi';
import { useSelector } from 'react-redux';
import { selectIsAuthenticated } from '../../features/auth/authSlice';
import { useNavigate } from 'react-router-dom';

export default function ProductCard({ product }) {
  const [addToCart, { isLoading }] = useAddToCartMutation();
  const [addToWishlist] = useAddToWishlistMutation();
  const isAuthenticated = useSelector(selectIsAuthenticated);
  const navigate = useNavigate();

  const handleAddToCart = async (e) => {
    e.preventDefault();
    if (!isAuthenticated) return navigate('/login');
    try {
      await addToCart({ product_id: product.id, quantity: 1 }).unwrap();
      toast.success(`${product.name} added to cart`);
    } catch (err) {
      toast.error(err?.data?.message || 'Could not add to cart.');
    }
  };

  const handleWishlist = async (e) => {
    e.preventDefault();
    if (!isAuthenticated) return navigate('/login');
    try {
      await addToWishlist(product.id).unwrap();
      toast.success('Added to wishlist');
    } catch {
      toast.error('Could not add to wishlist.');
    }
  };

  return (
    <motion.div
      whileHover={{ y: -4 }}
      className="group relative rounded-2xl border border-herb-100 bg-white p-3 shadow-sm transition-shadow hover:shadow-lg"
    >
      <Link to={`/product/${product.slug}`}>
        <div className="relative mb-3 aspect-square overflow-hidden rounded-xl bg-herb-50">
          {product.discount_percentage > 0 && (
            <span className="absolute left-2 top-2 z-10 rounded-full bg-terracotta-500 px-2 py-1 text-[10px] font-bold text-white">
              -{product.discount_percentage}%
            </span>
          )}
          <button
            onClick={handleWishlist}
            className="absolute right-2 top-2 z-10 flex h-8 w-8 items-center justify-center rounded-full bg-white/90 text-herb-700 opacity-0 shadow transition-opacity group-hover:opacity-100"
            aria-label="Add to wishlist"
          >
            <FaRegHeart size={14} />
          </button>
          <ImageWithFallback
            src={product.main_image}
            alt={product.name}
            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
          />
        </div>
        <p className="mb-1 line-clamp-2 min-h-[2.5em] text-sm font-medium text-herb-900">{product.name}</p>
        <StarRating rating={product.average_rating} />
        <div className="mt-2 flex items-center gap-2">
          <span className="font-serif text-lg font-semibold text-herb-800">
            {formatPrice(product.effective_price)}
          </span>
          {product.discount_price && (
            <span className="text-sm text-herb-400 line-through">{formatPrice(product.price)}</span>
          )}
        </div>
      </Link>
      <button
        onClick={handleAddToCart}
        disabled={isLoading || !product.in_stock}
        className="mt-3 flex w-full items-center justify-center gap-2 rounded-full bg-herb-600 py-2 text-sm font-semibold text-white transition-colors hover:bg-herb-700 disabled:cursor-not-allowed disabled:opacity-50"
      >
        <FaShoppingBag size={13} />
        {product.in_stock ? 'Add to Cart' : 'Out of Stock'}
      </button>
    </motion.div>
  );
}
