import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import Container from '../components/common/Container';
import Loader from '../components/common/Loader';
import Button from '../components/common/Button';
import { formatPrice } from '../utils/format';
import { useGetCartQuery } from '../features/cart/cartApi';
import { useGetAddressesQuery, useAddAddressMutation, usePlaceOrderMutation } from '../features/orders/orderApi';
import { useValidateCouponMutation } from '../features/catalog/catalogApi';

const addressSchema = z.object({
  full_name: z.string().min(2, 'Full name is required'),
  phone: z.string().min(8, 'Valid phone number required'),
  address_line1: z.string().min(3, 'Address is required'),
  address_line2: z.string().optional(),
  city: z.string().min(2, 'City is required'),
  state: z.string().min(2, 'State is required'),
  postal_code: z.string().min(4, 'Postal code is required'),
  country: z.string().min(2, 'Country is required'),
});

export default function Checkout() {
  const navigate = useNavigate();
  const { data: cartResp, isLoading: cartLoading } = useGetCartQuery();
  const { data: addressesResp } = useGetAddressesQuery();
  const [addAddress] = useAddAddressMutation();
  const [placeOrder, { isLoading: placing }] = usePlaceOrderMutation();
  const [validateCoupon, { isLoading: validatingCoupon }] = useValidateCouponMutation();
  const [selectedAddressId, setSelectedAddressId] = useState(null);
  const [showNewAddress, setShowNewAddress] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState('cod');
  const [couponCode, setCouponCode] = useState('');
  const [couponResult, setCouponResult] = useState(null);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({ resolver: zodResolver(addressSchema), defaultValues: { country: 'India' } });

  const cart = cartResp?.data;
  const addresses = addressesResp?.data || [];

  if (cartLoading) return <Loader className="py-32" />;

  if (!cart || cart.items.length === 0) {
    navigate('/cart');
    return null;
  }

  const discount = couponResult?.discount || 0;
  const estimatedTotal = Math.max(cart.subtotal - discount, 0);

  const handleApplyCoupon = async () => {
    try {
      const res = await validateCoupon({ code: couponCode, subtotal: cart.subtotal }).unwrap();
      setCouponResult(res.data);
      toast.success('Coupon applied!');
    } catch (err) {
      setCouponResult(null);
      toast.error(err?.data?.message || 'Invalid coupon code.');
    }
  };

  const submitOrder = async (shippingAddress) => {
    try {
      const res = await placeOrder({
        shipping_address: shippingAddress,
        payment_method: paymentMethod,
        coupon_code: couponResult ? couponCode : undefined,
      }).unwrap();
      toast.success('Order placed successfully!');
      navigate(`/order-success/${res.data.order.order_number}`);
    } catch (err) {
      toast.error(err?.data?.message || 'Could not place order.');
    }
  };

  const handleUseSavedAddress = async () => {
    const addr = addresses.find((a) => a.id === selectedAddressId);
    if (!addr) return toast.error('Please select an address.');
    await submitOrder(addr);
  };

  const handleNewAddressSubmit = async (values) => {
    await submitOrder(values);
    try {
      await addAddress(values).unwrap();
    } catch {
      /* address save is best-effort */
    }
  };

  return (
    <Container className="py-10">
      <h1 className="mb-8 font-serif text-3xl font-bold text-herb-900">Checkout</h1>

      <div className="grid gap-8 lg:grid-cols-[1fr_360px]">
        <div className="space-y-6">
          <div className="rounded-2xl border border-herb-100 bg-white p-6">
            <p className="mb-4 font-semibold text-herb-900">Shipping Address</p>

            {addresses.length > 0 && !showNewAddress && (
              <div className="space-y-2">
                {addresses.map((addr) => (
                  <label key={addr.id} className="flex cursor-pointer items-start gap-3 rounded-xl border border-herb-100 p-3 hover:bg-herb-50">
                    <input
                      type="radio"
                      name="address"
                      checked={selectedAddressId === addr.id}
                      onChange={() => setSelectedAddressId(addr.id)}
                      className="mt-1"
                    />
                    <div className="text-sm">
                      <p className="font-semibold text-herb-900">{addr.full_name} — {addr.phone}</p>
                      <p className="text-herb-600">{addr.address_line1}, {addr.address_line2} {addr.city}, {addr.state} {addr.postal_code}, {addr.country}</p>
                    </div>
                  </label>
                ))}
                <button onClick={() => setShowNewAddress(true)} className="text-sm font-semibold text-herb-700 underline">
                  + Use a new address
                </button>
                <Button onClick={handleUseSavedAddress} disabled={placing} className="mt-4 w-full">
                  {placing ? 'Placing Order...' : 'Place Order'}
                </Button>
              </div>
            )}

            {(addresses.length === 0 || showNewAddress) && (
              <form onSubmit={handleSubmit(handleNewAddressSubmit)} className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <input {...register('full_name')} placeholder="Full Name" className="w-full rounded-lg border border-herb-200 px-3 py-2 text-sm" />
                  {errors.full_name && <p className="mt-1 text-xs text-terracotta-600">{errors.full_name.message}</p>}
                </div>
                <div>
                  <input {...register('phone')} placeholder="Phone" className="w-full rounded-lg border border-herb-200 px-3 py-2 text-sm" />
                  {errors.phone && <p className="mt-1 text-xs text-terracotta-600">{errors.phone.message}</p>}
                </div>
                <div>
                  <input {...register('postal_code')} placeholder="Postal Code" className="w-full rounded-lg border border-herb-200 px-3 py-2 text-sm" />
                  {errors.postal_code && <p className="mt-1 text-xs text-terracotta-600">{errors.postal_code.message}</p>}
                </div>
                <div className="sm:col-span-2">
                  <input {...register('address_line1')} placeholder="Address Line 1" className="w-full rounded-lg border border-herb-200 px-3 py-2 text-sm" />
                  {errors.address_line1 && <p className="mt-1 text-xs text-terracotta-600">{errors.address_line1.message}</p>}
                </div>
                <div className="sm:col-span-2">
                  <input {...register('address_line2')} placeholder="Address Line 2 (optional)" className="w-full rounded-lg border border-herb-200 px-3 py-2 text-sm" />
                </div>
                <div>
                  <input {...register('city')} placeholder="City" className="w-full rounded-lg border border-herb-200 px-3 py-2 text-sm" />
                  {errors.city && <p className="mt-1 text-xs text-terracotta-600">{errors.city.message}</p>}
                </div>
                <div>
                  <input {...register('state')} placeholder="State" className="w-full rounded-lg border border-herb-200 px-3 py-2 text-sm" />
                  {errors.state && <p className="mt-1 text-xs text-terracotta-600">{errors.state.message}</p>}
                </div>
                <div className="sm:col-span-2">
                  <input {...register('country')} placeholder="Country" className="w-full rounded-lg border border-herb-200 px-3 py-2 text-sm" />
                </div>
                <div className="sm:col-span-2 flex gap-3">
                  {addresses.length > 0 && (
                    <Button type="button" variant="outline" onClick={() => setShowNewAddress(false)} className="flex-1">
                      Cancel
                    </Button>
                  )}
                  <Button type="submit" disabled={placing} className="flex-1">
                    {placing ? 'Placing Order...' : 'Place Order'}
                  </Button>
                </div>
              </form>
            )}
          </div>

          <div className="rounded-2xl border border-herb-100 bg-white p-6">
            <p className="mb-4 font-semibold text-herb-900">Payment Method</p>
            <div className="space-y-2">
              {[
                { value: 'cod', label: 'Cash on Delivery', available: true },
                { value: 'razorpay', label: 'Razorpay (UPI/Cards)', available: false },
                { value: 'stripe', label: 'Stripe (Cards)', available: false },
                { value: 'paypal', label: 'PayPal', available: false },
              ].map((opt) => (
                <label key={opt.value} className={`flex items-center gap-3 rounded-xl border border-herb-100 p-3 ${!opt.available ? 'opacity-50' : 'cursor-pointer hover:bg-herb-50'}`}>
                  <input
                    type="radio"
                    name="payment"
                    disabled={!opt.available}
                    checked={paymentMethod === opt.value}
                    onChange={() => setPaymentMethod(opt.value)}
                  />
                  <span className="text-sm text-herb-800">{opt.label}</span>
                  {!opt.available && <span className="ml-auto text-xs text-herb-400">Coming Soon</span>}
                </label>
              ))}
            </div>
          </div>
        </div>

        <div className="h-fit rounded-2xl border border-herb-100 bg-white p-6">
          <p className="mb-4 font-serif text-xl font-bold text-herb-900">Order Summary</p>
          <div className="space-y-2 text-sm">
            {cart.items.map((item) => (
              <div key={item.id} className="flex justify-between text-herb-600">
                <span>{item.product?.name} × {item.quantity}</span>
                <span>{formatPrice(item.total)}</span>
              </div>
            ))}
          </div>
          <div className="mt-4 flex gap-2">
            <input
              value={couponCode}
              onChange={(e) => setCouponCode(e.target.value)}
              placeholder="Coupon code"
              className="w-full rounded-lg border border-herb-200 px-3 py-2 text-sm"
            />
            <Button variant="outline" onClick={handleApplyCoupon} disabled={validatingCoupon || !couponCode}>
              Apply
            </Button>
          </div>
          <div className="mt-4 space-y-1 border-t border-herb-100 pt-4 text-sm">
            <div className="flex justify-between text-herb-600">
              <span>Subtotal</span>
              <span>{formatPrice(cart.subtotal)}</span>
            </div>
            {discount > 0 && (
              <div className="flex justify-between text-herb-600">
                <span>Discount</span>
                <span>-{formatPrice(discount)}</span>
              </div>
            )}
            <p className="pt-2 text-xs text-herb-400">Shipping & tax calculated on order confirmation.</p>
            <div className="flex justify-between pt-2 font-serif text-lg font-bold text-herb-900">
              <span>Estimated Total</span>
              <span>{formatPrice(estimatedTotal)}</span>
            </div>
          </div>
        </div>
      </div>
    </Container>
  );
}
