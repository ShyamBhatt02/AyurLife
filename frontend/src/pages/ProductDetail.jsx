import { useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { toast } from 'react-toastify';
import { FaShoppingBag, FaRegHeart, FaMinus, FaPlus } from 'react-icons/fa';
import Container from '../components/common/Container';
import Loader from '../components/common/Loader';
import StarRating from '../components/common/StarRating';
import Button from '../components/common/Button';
import ImageWithFallback from '../components/common/ImageWithFallback';
import { formatPrice } from '../utils/format';
import { useGetProductQuery, useGetProductReviewsQuery, useAddProductReviewMutation } from '../features/catalog/catalogApi';
import { useAddToCartMutation } from '../features/cart/cartApi';
import { useAddToWishlistMutation } from '../features/wishlist/wishlistApi';
import { selectIsAuthenticated } from '../features/auth/authSlice';

const TABS = ['description', 'benefits', 'ingredients', 'usage', 'faqs', 'reviews'];

export default function ProductDetail() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const isAuthenticated = useSelector(selectIsAuthenticated);
  const { data, isLoading } = useGetProductQuery(slug);
  const [quantity, setQuantity] = useState(1);
  const [activeImage, setActiveImage] = useState(0);
  const [activeTab, setActiveTab] = useState('description');
  const [addToCart, { isLoading: addingToCart }] = useAddToCartMutation();
  const [addToWishlist] = useAddToWishlistMutation();
  const { data: reviewsResp } = useGetProductReviewsQuery(data?.data?.id, { skip: !data?.data?.id });
  const [addReview, { isLoading: submittingReview }] = useAddProductReviewMutation();
  const [reviewForm, setReviewForm] = useState({ rating: 5, title: '', comment: '' });

  if (isLoading) return <Loader className="py-32" />;

  const product = data?.data;
  if (!product) {
    return (
      <Container className="py-20 text-center">
        <p className="text-herb-600">Product not found.</p>
        <Link to="/shop" className="mt-4 inline-block text-herb-700 underline">Browse all products</Link>
      </Container>
    );
  }

  const images = [product.main_image, ...(product.images || []).map((i) => i.image)].filter(Boolean);

  const handleAddToCart = async () => {
    if (!isAuthenticated) return navigate('/login');
    try {
      await addToCart({ product_id: product.id, quantity }).unwrap();
      toast.success('Added to cart');
    } catch (err) {
      toast.error(err?.data?.message || 'Could not add to cart.');
    }
  };

  const handleBuyNow = async () => {
    await handleAddToCart();
    navigate('/cart');
  };

  const handleWishlist = async () => {
    if (!isAuthenticated) return navigate('/login');
    try {
      await addToWishlist(product.id).unwrap();
      toast.success('Added to wishlist');
    } catch {
      toast.error('Could not add to wishlist.');
    }
  };

  const handleSubmitReview = async (e) => {
    e.preventDefault();
    if (!isAuthenticated) return navigate('/login');
    try {
      await addReview({ productId: product.id, ...reviewForm }).unwrap();
      toast.success('Review submitted for approval. Thank you!');
      setReviewForm({ rating: 5, title: '', comment: '' });
    } catch (err) {
      toast.error(err?.data?.message || 'Could not submit review.');
    }
  };

  const reviews = reviewsResp?.data || [];

  return (
    <Container className="py-10">
      <nav className="mb-6 text-sm text-herb-500">
        <Link to="/">Home</Link> / <Link to="/shop">Shop</Link> / <span className="text-herb-800">{product.name}</span>
      </nav>

      <div className="grid gap-10 lg:grid-cols-2">
        <div>
          <div className="aspect-square overflow-hidden rounded-2xl bg-herb-50 shadow-sm">
            <ImageWithFallback
              src={images[activeImage]}
              alt={product.name}
              loading="eager"
              className="h-full w-full object-cover"
            />
          </div>
          {images.length > 1 && (
            <div className="mt-3 flex gap-2 overflow-x-auto">
              {images.map((img, i) => (
                <button
                  key={i}
                  onClick={() => setActiveImage(i)}
                  className={`h-16 w-16 shrink-0 overflow-hidden rounded-lg border-2 transition-colors ${activeImage === i ? 'border-herb-600' : 'border-herb-100 hover:border-herb-300'}`}
                >
                  <ImageWithFallback src={img} alt="" className="h-full w-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        <div>
          {product.brand && <p className="mb-1 text-sm font-semibold uppercase text-turmeric-600">{product.brand.name}</p>}
          <h1 className="font-serif text-3xl font-bold text-herb-900">{product.name}</h1>
          <div className="mt-2 flex items-center gap-3">
            <StarRating rating={product.average_rating} showValue />
            <span className="text-sm text-herb-400">({product.reviews_count} reviews)</span>
          </div>

          <div className="mt-4 flex items-baseline gap-3">
            <span className="font-serif text-3xl font-bold text-herb-800">{formatPrice(product.effective_price)}</span>
            {product.discount_price && (
              <>
                <span className="text-lg text-herb-400 line-through">{formatPrice(product.price)}</span>
                <span className="rounded-full bg-terracotta-500 px-2 py-1 text-xs font-bold text-white">
                  -{product.discount_percentage}%
                </span>
              </>
            )}
          </div>

          <p className="mt-4 text-herb-600">{product.short_description}</p>

          <div className="mt-2 text-sm text-herb-500">
            {product.form && <span>Form: {product.form} · </span>}
            {product.pack_size && <span>Pack Size: {product.pack_size} · </span>}
            <span className={product.in_stock ? 'text-herb-600' : 'text-terracotta-600'}>
              {product.in_stock ? 'In Stock' : 'Out of Stock'}
            </span>
          </div>

          <div className="mt-6 flex flex-wrap items-center gap-3">
            <div className="flex items-center rounded-full border border-herb-200">
              <button onClick={() => setQuantity((q) => Math.max(1, q - 1))} className="p-3 text-herb-600"><FaMinus size={12} /></button>
              <span className="w-8 text-center font-semibold">{quantity}</span>
              <button onClick={() => setQuantity((q) => q + 1)} className="p-3 text-herb-600"><FaPlus size={12} /></button>
            </div>
            <Button onClick={handleAddToCart} disabled={addingToCart || !product.in_stock} className="min-w-[10rem] flex-1">
              <FaShoppingBag /> Add to Cart
            </Button>
            <button onClick={handleWishlist} className="rounded-full border border-herb-200 p-3 text-herb-600 hover:bg-herb-50" aria-label="Add to wishlist">
              <FaRegHeart />
            </button>
          </div>
          <Button onClick={handleBuyNow} variant="secondary" disabled={!product.in_stock} className="mt-3 w-full">
            Buy Now
          </Button>

          {product.tags?.length > 0 && (
            <div className="mt-6 flex flex-wrap gap-2">
              {product.tags.map((tag) => (
                <span key={tag} className="rounded-full bg-herb-50 px-3 py-1 text-xs text-herb-600">{tag}</span>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="mt-14">
        <div className="flex flex-wrap gap-2 border-b border-herb-100">
          {TABS.map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-4 py-3 text-sm font-semibold capitalize ${activeTab === tab ? 'border-b-2 border-herb-600 text-herb-800' : 'text-herb-400'}`}
            >
              {tab}
            </button>
          ))}
        </div>

        <div className="py-6">
          {activeTab === 'description' && <p className="whitespace-pre-line text-herb-700">{product.description}</p>}

          {activeTab === 'benefits' && (
            <ul className="list-inside list-disc space-y-1 text-herb-700">
              {(product.benefits || []).map((b, i) => <li key={i}>{b}</li>)}
            </ul>
          )}

          {activeTab === 'ingredients' && (
            <ul className="list-inside list-disc space-y-1 text-herb-700">
              {(product.ingredients || []).map((ing, i) => <li key={i}>{ing}</li>)}
            </ul>
          )}

          {activeTab === 'usage' && (
            <div className="space-y-4">
              <p className="whitespace-pre-line text-herb-700">{product.usage_instructions}</p>
              {product.side_effects && (
                <div>
                  <p className="font-semibold text-herb-900">Side Effects / Precautions</p>
                  <p className="text-herb-600">{product.side_effects}</p>
                </div>
              )}
            </div>
          )}

          {activeTab === 'faqs' && (
            <div className="space-y-3">
              {(product.faqs || []).map((faq, i) => (
                <details key={i} className="rounded-xl border border-herb-100 p-4">
                  <summary className="cursor-pointer font-semibold text-herb-900">{faq.q}</summary>
                  <p className="mt-2 text-sm text-herb-600">{faq.a}</p>
                </details>
              ))}
            </div>
          )}

          {activeTab === 'reviews' && (
            <div>
              <div className="mb-8 space-y-4">
                {reviews.length === 0 && <p className="text-herb-500">No reviews yet. Be the first to review this product!</p>}
                {reviews.map((r) => (
                  <div key={r.id} className="rounded-xl border border-herb-100 p-4">
                    <div className="flex items-center justify-between">
                      <p className="font-semibold text-herb-900">{r.user_name}</p>
                      <StarRating rating={r.rating} />
                    </div>
                    {r.title && <p className="mt-1 font-medium text-herb-800">{r.title}</p>}
                    <p className="mt-1 text-sm text-herb-600">{r.comment}</p>
                  </div>
                ))}
              </div>

              <form onSubmit={handleSubmitReview} className="max-w-lg rounded-2xl border border-herb-100 p-6">
                <p className="mb-3 font-semibold text-herb-900">Write a Review</p>
                <div className="mb-3 flex gap-1">
                  {[1, 2, 3, 4, 5].map((r) => (
                    <button type="button" key={r} onClick={() => setReviewForm((f) => ({ ...f, rating: r }))}>
                      <StarRating rating={r <= reviewForm.rating ? 5 : 0} size={20} />
                    </button>
                  ))}
                </div>
                <input
                  placeholder="Title (optional)"
                  value={reviewForm.title}
                  onChange={(e) => setReviewForm((f) => ({ ...f, title: e.target.value }))}
                  className="mb-3 w-full rounded-lg border border-herb-200 px-3 py-2 text-sm"
                />
                <textarea
                  placeholder="Share your experience..."
                  value={reviewForm.comment}
                  onChange={(e) => setReviewForm((f) => ({ ...f, comment: e.target.value }))}
                  rows={4}
                  className="mb-3 w-full rounded-lg border border-herb-200 px-3 py-2 text-sm"
                />
                <Button disabled={submittingReview}>Submit Review</Button>
              </form>
            </div>
          )}
        </div>
      </div>
    </Container>
  );
}
