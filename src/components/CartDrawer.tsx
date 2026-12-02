import { useState } from 'react';
import { CheckCircle2, Minus, Plus, ShoppingBag, Trash2, X } from 'lucide-react';
import type { CartItem, Order, PaymentMethod, StoreSettings, UserProfile } from '../types.ts';
import { apiRequest, formatPkr } from '../lib/api.ts';
import { ResilientImage } from './ResilientImage.tsx';

interface CartDrawerProps {
  open: boolean;
  items: CartItem[];
  settings: StoreSettings;
  user: UserProfile | null;
  onClose: () => void;
  onUpdateQty: (variantId: number, qty: number) => void;
  onRemoveItem: (variantId: number) => void;
  onClearCart: () => void;
  onOrderSuccess: (order: Order) => void;
}

const PAKISTAN_CITIES = [
  'Lahore',
  'Karachi',
  'Islamabad',
  'Rawalpindi',
  'Faisalabad',
  'Multan',
  'Peshawar',
  'Sialkot',
  'Gujranwala',
  'Quetta',
  'Other City',
];

export function CartDrawer({
  open,
  items,
  settings,
  user,
  onClose,
  onUpdateQty,
  onRemoveItem,
  onClearCart,
  onOrderSuccess,
}: CartDrawerProps) {
  const [step, setStep] = useState<'bag' | 'checkout' | 'confirmed'>('bag');
  const [couponInput, setCouponInput] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState<{ code: string; discount_pkr: number } | null>(null);
  const [couponError, setCouponError] = useState('');

  const [customerName, setCustomerName] = useState(user?.name || '');
  const [customerPhone, setCustomerPhone] = useState(user?.phone || '');
  const [customerEmail, setCustomerEmail] = useState(user?.email || '');
  const [city, setCity] = useState('Lahore');
  const [area, setArea] = useState('');
  const [address, setAddress] = useState('');
  const [deliveryNotes, setDeliveryNotes] = useState('');
  const [shippingMethod, setShippingMethod] = useState<'Standard Courier' | 'Express Courier'>('Standard Courier');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('COD');
  const [paymentReference, setPaymentReference] = useState('');
  const [acceptedPolicies, setAcceptedPolicies] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [checkoutError, setCheckoutError] = useState('');
  const [confirmedOrder, setConfirmedOrder] = useState<Order | null>(null);

  if (!open) return null;

  const subtotalPkr = items.reduce((sum, i) => sum + i.unitPricePkr * i.quantity, 0);
  const freeThreshold = settings.free_shipping_threshold_pkr;
  const baseCityFee =
    subtotalPkr >= freeThreshold
      ? 0
      : city === 'Lahore'
        ? settings.shipping_lahore_pkr
        : city === 'Karachi'
          ? settings.shipping_karachi_pkr
          : city === 'Islamabad' || city === 'Rawalpindi'
            ? settings.shipping_islamabad_pkr
            : settings.shipping_other_pkr;
  const shippingFeePkr =
    items.length === 0
      ? 0
      : shippingMethod === 'Express Courier' && baseCityFee > 0
        ? baseCityFee + 150
        : baseCityFee;
  const discountPkr = appliedCoupon ? appliedCoupon.discount_pkr : 0;
  const totalPkr = Math.max(0, subtotalPkr - discountPkr + shippingFeePkr);

  async function handleApplyCoupon() {
    setCouponError('');
    try {
      const res = await apiRequest<{ code: string; discount_pkr: number }>('/coupons/validate', {
        method: 'POST',
        body: JSON.stringify({ code: couponInput, subtotalPkr }),
      });
      setAppliedCoupon(res);
    } catch (err) {
      setAppliedCoupon(null);
      setCouponError(err instanceof Error ? err.message : 'Invalid coupon');
    }
  }

  async function handlePlaceOrder(e: React.FormEvent) {
    e.preventDefault();
    setCheckoutError('');
    setSubmitting(true);
    try {
      const res = await apiRequest<{ order: Order }>('/checkout', {
        method: 'POST',
        body: JSON.stringify({
          customerName,
          customerPhone,
          customerEmail,
          city,
          area,
          address,
          deliveryNotes,
          shippingMethod,
          paymentMethod,
          paymentReference,
          couponCode: appliedCoupon?.code || null,
          acceptedPolicies,
          items: items.map((i) => ({ variantId: i.variantId, quantity: i.quantity })),
        }),
      });
      setConfirmedOrder(res.order);
      setStep('confirmed');
      onClearCart();
      onOrderSuccess(res.order);
    } catch (err) {
      setCheckoutError(err instanceof Error ? err.message : 'Unable to place order.');
    } finally {
      setSubmitting(false);
    }
  }

  function handleCloseDrawer() {
    if (step === 'confirmed') setStep('bag');
    onClose();
  }

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/45 backdrop-blur-xs">
      <div className="w-full max-w-lg bg-[#F9F8F6] text-[#18181B] h-full flex flex-col border-l border-[#E5E2DC] shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#E5E2DC] bg-white">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="w-4 h-4 text-[#14233C]" />
            <h2 className="text-base font-semibold">
              {step === 'bag' && `Shopping Bag (${items.reduce((s, i) => s + i.quantity, 0)})`}
              {step === 'checkout' && 'Checkout & Delivery'}
              {step === 'confirmed' && 'Order Confirmation'}
            </h2>
          </div>
          <button
            type="button"
            onClick={handleCloseDrawer}
            className="p-2 rounded-lg text-[#52525B] hover:bg-[#EFECE6]"
            aria-label="Close bag"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-6">
          {step === 'confirmed' && confirmedOrder ? (
            <div className="space-y-6">
              <div className="p-5 rounded-xl bg-white border border-[#E5E2DC] space-y-3">
                <div className="flex items-center gap-2 text-[#14233C] font-semibold">
                  <CheckCircle2 className="w-5 h-5" />
                  <span>Order {confirmedOrder.order_number} Confirmed</span>
                </div>
                <p className="text-sm text-[#52525B]">
                  Thank you, {confirmedOrder.customer_name}. Our Lahore atelier desk has reserved your stock and queued dispatch to {confirmedOrder.city}.
                </p>
                <div className="grid grid-cols-2 gap-3 pt-2 border-t border-[#E5E2DC] text-xs">
                  <div>
                    <span className="text-[#52525B] block">Payment</span>
                    <span className="font-medium text-[#18181B]">{confirmedOrder.payment_method} ({confirmedOrder.payment_status})</span>
                  </div>
                  <div>
                    <span className="text-[#52525B] block">Total Payable</span>
                    <span className="font-mono font-semibold text-[#14233C]">{formatPkr(confirmedOrder.total_pkr)}</span>
                  </div>
                </div>
              </div>

              <div className="space-y-2">
                <div className="text-xs font-semibold text-[#52525B] uppercase tracking-wider">Items Reserved</div>
                {confirmedOrder.items?.map((item) => (
                  <div key={item.id} className="flex items-center justify-between text-sm py-2 border-b border-[#E5E2DC]">
                    <div>
                      <div className="font-medium">{item.product_name}</div>
                      <div className="text-xs text-[#52525B]">
                        Size {item.size} · {item.color} · Qty {item.quantity}
                      </div>
                    </div>
                    <div className="font-mono tabular-nums text-xs font-medium">
                      {formatPkr(item.unit_price_pkr * item.quantity)}
                    </div>
                  </div>
                ))}
              </div>

              <button
                type="button"
                onClick={handleCloseDrawer}
                className="w-full py-3 rounded-lg bg-[#14233C] text-white text-sm font-medium hover:bg-[#1D3254]"
              >
                Continue Shopping
              </button>
            </div>
          ) : items.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center py-16 space-y-4">
              <div className="w-12 h-12 rounded-full bg-[#EFECE6] flex items-center justify-center text-[#14233C]">
                <ShoppingBag className="w-5 h-5" />
              </div>
              <div>
                <p className="text-base font-medium text-[#18181B]">Your shopping bag is empty</p>
                <p className="text-sm text-[#52525B] mt-1">
                  Explore raw selvedge jeans, heavyweight tees, and outerwear.
                </p>
              </div>
            </div>
          ) : step === 'bag' ? (
            <div className="space-y-5">
              {/* Free shipping progress */}
              <div className="p-3.5 rounded-lg bg-white border border-[#E5E2DC] text-xs">
                {subtotalPkr >= freeThreshold ? (
                  <span className="text-[#14233C] font-medium">
                    Your order qualifies for complimentary nationwide courier delivery.
                  </span>
                ) : (
                  <span className="text-[#52525B]">
                    Add <span className="font-mono font-semibold text-[#18181B]">{formatPkr(freeThreshold - subtotalPkr)}</span> more for complimentary nationwide shipping.
                  </span>
                )}
              </div>

              <div className="space-y-4">
                {items.map((item) => (
                  <div
                    key={item.variantId}
                    className="flex gap-4 p-3 rounded-lg bg-white border border-[#E5E2DC]"
                  >
                    <div className="w-20 aspect-[4/3] rounded bg-[#EFECE6] overflow-hidden shrink-0">
                      <ResilientImage
                        src={item.imageUrl}
                        alt={item.productName}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2">
                        <h3 className="text-sm font-medium text-[#18181B] truncate">{item.productName}</h3>
                        <button
                          type="button"
                          onClick={() => onRemoveItem(item.variantId)}
                          className="text-[#71717A] hover:text-red-600 p-1"
                          aria-label="Remove item"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                      <div className="text-xs text-[#52525B] mt-0.5">
                        Size {item.size} · {item.color}
                      </div>
                      <div className="mt-3 flex items-center justify-between">
                        <div className="flex items-center border border-[#D4CFC5] rounded-md">
                          <button
                            type="button"
                            onClick={() => onUpdateQty(item.variantId, item.quantity - 1)}
                            className="p-1.5 hover:bg-[#EFECE6]"
                            aria-label="Decrease"
                          >
                            <Minus className="w-3 h-3" />
                          </button>
                          <span className="px-2.5 text-xs font-mono tabular-nums">{item.quantity}</span>
                          <button
                            type="button"
                            onClick={() =>
                              onUpdateQty(item.variantId, Math.min(item.maxStock, item.quantity + 1))
                            }
                            className="p-1.5 hover:bg-[#EFECE6]"
                            aria-label="Increase"
                          >
                            <Plus className="w-3 h-3" />
                          </button>
                        </div>
                        <span className="text-sm font-mono font-medium tabular-nums text-[#14233C]">
                          {formatPkr(item.unitPricePkr * item.quantity)}
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Coupon */}
              <div className="pt-2">
                <label className="text-xs font-medium text-[#52525B] block mb-1.5">Promo Code</label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={couponInput}
                    onChange={(e) => setCouponInput(e.target.value)}
                    placeholder="e.g. FBM10"
                    className="flex-1 px-3 py-2 text-sm rounded-lg border border-[#D4CFC5] bg-white uppercase font-mono focus:outline-none focus:border-[#14233C]"
                  />
                  <button
                    type="button"
                    onClick={handleApplyCoupon}
                    className="px-4 py-2 rounded-lg border border-[#14233C] text-[#14233C] text-xs font-medium hover:bg-[#14233C] hover:text-white transition-colors"
                  >
                    Apply
                  </button>
                </div>
                {couponError && <p className="text-xs text-red-600 mt-1">{couponError}</p>}
                {appliedCoupon && (
                  <p className="text-xs text-[#14233C] mt-1 font-medium">
                    {appliedCoupon.code} applied: -{formatPkr(appliedCoupon.discount_pkr)}
                  </p>
                )}
              </div>
            </div>
          ) : (
            <form id="checkout-form" onSubmit={handlePlaceOrder} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-medium text-[#52525B] block mb-1">Full Name *</label>
                  <input
                    required
                    type="text"
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="Muhammad Ali"
                    className="w-full px-3 py-2 text-sm rounded-lg border border-[#D4CFC5] bg-white focus:outline-none focus:border-[#14233C]"
                  />
                </div>
                <div>
                  <label className="text-xs font-medium text-[#52525B] block mb-1">Mobile Number *</label>
                  <input
                    required
                    type="tel"
                    value={customerPhone}
                    onChange={(e) => setCustomerPhone(e.target.value)}
                    placeholder="0300-1234567"
                    className="w-full px-3 py-2 text-sm rounded-lg border border-[#D4CFC5] bg-white focus:outline-none focus:border-[#14233C]"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-medium text-[#52525B] block mb-1">Email (for order receipt)</label>
                <input
                  type="email"
                  value={customerEmail}
                  onChange={(e) => setCustomerEmail(e.target.value)}
                  placeholder="name@example.com"
                  className="w-full px-3 py-2 text-sm rounded-lg border border-[#D4CFC5] bg-white focus:outline-none focus:border-[#14233C]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-medium text-[#52525B] block mb-1">City *</label>
                  <select
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    className="w-full px-3 py-2 text-sm rounded-lg border border-[#D4CFC5] bg-white focus:outline-none focus:border-[#14233C]"
                  >
                    {PAKISTAN_CITIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="text-xs font-medium text-[#52525B] block mb-1">Area / Sector *</label>
                  <input
                    required
                    type="text"
                    value={area}
                    onChange={(e) => setArea(e.target.value)}
                    placeholder="DHA Phase 6 / Gulberg III"
                    className="w-full px-3 py-2 text-sm rounded-lg border border-[#D4CFC5] bg-white focus:outline-none focus:border-[#14233C]"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-medium text-[#52525B] block mb-1">Complete Street Address *</label>
                <input
                  required
                  type="text"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="House / Flat #, Street, Landmark"
                  className="w-full px-3 py-2 text-sm rounded-lg border border-[#D4CFC5] bg-white focus:outline-none focus:border-[#14233C]"
                />
              </div>

              <div>
                <label className="text-xs font-medium text-[#52525B] block mb-1">Delivery Notes (Optional)</label>
                <input
                  type="text"
                  value={deliveryNotes}
                  onChange={(e) => setDeliveryNotes(e.target.value)}
                  placeholder="Call before arrival, office hours, etc."
                  className="w-full px-3 py-2 text-sm rounded-lg border border-[#D4CFC5] bg-white focus:outline-none focus:border-[#14233C]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-medium text-[#52525B] block mb-1">Shipping Method</label>
                  <select
                    value={shippingMethod}
                    onChange={(e) =>
                      setShippingMethod(e.target.value as 'Standard Courier' | 'Express Courier')
                    }
                    className="w-full px-3 py-2 text-sm rounded-lg border border-[#D4CFC5] bg-white focus:outline-none focus:border-[#14233C]"
                  >
                    <option value="Standard Courier">Standard Courier (2–4 days)</option>
                    <option value="Express Courier">Express Courier (Next day)</option>
                  </select>
                </div>
                <div>
                  <label className="text-xs font-medium text-[#52525B] block mb-1">Payment Method</label>
                  <select
                    value={paymentMethod}
                    onChange={(e) => setPaymentMethod(e.target.value as PaymentMethod)}
                    className="w-full px-3 py-2 text-sm rounded-lg border border-[#D4CFC5] bg-white focus:outline-none focus:border-[#14233C]"
                  >
                    {settings.cod_enabled && <option value="COD">Cash on Delivery (COD)</option>}
                    <option value="Bank Transfer">Bank Transfer (IBAN)</option>
                    <option value="JazzCash">JazzCash Mobile Wallet</option>
                    <option value="Easypaisa">Easypaisa Mobile Wallet</option>
                    <option value="Card">Debit / Credit Card</option>
                  </select>
                </div>
              </div>

              {paymentMethod === 'Bank Transfer' && (
                <div className="p-3 rounded-lg bg-[#EFECE6] text-xs text-[#3F3F46] space-y-2">
                  <p>{settings.bank_transfer_instructions}</p>
                  <input
                    type="text"
                    value={paymentReference}
                    onChange={(e) => setPaymentReference(e.target.value)}
                    placeholder="Enter Bank Transfer Reference / TID"
                    className="w-full px-3 py-2 text-xs rounded border border-[#D4CFC5] bg-white"
                  />
                </div>
              )}

              {(paymentMethod === 'JazzCash' || paymentMethod === 'Easypaisa') && (
                <div className="p-3 rounded-lg bg-[#EFECE6] text-xs text-[#3F3F46] space-y-2">
                  <p>{settings.wallet_instructions}</p>
                  <input
                    type="text"
                    value={paymentReference}
                    onChange={(e) => setPaymentReference(e.target.value)}
                    placeholder="Enter Wallet Transaction ID"
                    className="w-full px-3 py-2 text-xs rounded border border-[#D4CFC5] bg-white"
                  />
                </div>
              )}

              <label className="flex items-start gap-2.5 text-xs text-[#52525B] pt-1 cursor-pointer">
                <input
                  type="checkbox"
                  checked={acceptedPolicies}
                  onChange={(e) => setAcceptedPolicies(e.target.checked)}
                  className="mt-0.5 rounded border-[#D4CFC5]"
                />
                <span>
                  I agree to FBM Denim Atelier shipping, 14-day return/exchange, and privacy policies.
                </span>
              </label>

              {checkoutError && (
                <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-xs text-red-700">
                  {checkoutError}
                </div>
              )}
            </form>
          )}
        </div>

        {/* Footer Totals */}
        {step !== 'confirmed' && items.length > 0 && (
          <div className="p-6 border-t border-[#E5E2DC] bg-white space-y-3">
            <div className="space-y-1.5 text-xs text-[#52525B]">
              <div className="flex justify-between">
                <span>Subtotal</span>
                <span className="font-mono tabular-nums text-[#18181B]">{formatPkr(subtotalPkr)}</span>
              </div>
              {discountPkr > 0 && (
                <div className="flex justify-between text-[#14233C]">
                  <span>Discount ({appliedCoupon?.code})</span>
                  <span className="font-mono tabular-nums">-{formatPkr(discountPkr)}</span>
                </div>
              )}
              <div className="flex justify-between">
                <span>Delivery ({city})</span>
                <span className="font-mono tabular-nums text-[#18181B]">
                  {shippingFeePkr === 0 ? 'Complimentary' : formatPkr(shippingFeePkr)}
                </span>
              </div>
              <div className="flex justify-between pt-2 border-t border-[#E5E2DC] text-sm font-semibold text-[#18181B]">
                <span>Total</span>
                <span className="font-mono tabular-nums text-[#14233C]">{formatPkr(totalPkr)}</span>
              </div>
            </div>

            {step === 'bag' ? (
              <button
                type="button"
                onClick={() => setStep('checkout')}
                className="w-full py-3 rounded-lg bg-[#14233C] text-white text-sm font-medium hover:bg-[#1D3254] transition-colors"
              >
                Proceed to Checkout
              </button>
            ) : (
              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={() => setStep('bag')}
                  className="px-4 py-3 rounded-lg border border-[#D4CFC5] text-sm font-medium hover:bg-[#EFECE6]"
                >
                  Back
                </button>
                <button
                  type="submit"
                  form="checkout-form"
                  disabled={submitting}
                  className="flex-1 py-3 rounded-lg bg-[#14233C] text-white text-sm font-medium hover:bg-[#1D3254] disabled:opacity-60 transition-colors"
                >
                  {submitting ? 'Confirming Order...' : `Place Order · ${formatPkr(totalPkr)}`}
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
