import { useState } from 'react';
import { PackageSearch, Printer, RotateCcw } from 'lucide-react';
import type { Order } from '../types.ts';
import { apiRequest, formatPkr } from '../lib/api.ts';
import { ResilientImage } from './ResilientImage.tsx';

interface TrackOrderViewProps {
  initialOrder?: Order | null;
}

export function TrackOrderView({ initialOrder }: TrackOrderViewProps) {
  const [orderNumber, setOrderNumber] = useState(initialOrder?.order_number || '');
  const [phone, setPhone] = useState(initialOrder?.customer_phone || '');
  const [order, setOrder] = useState<Order | null>(initialOrder || null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const [returnReason, setReturnReason] = useState('');
  const [returnMsg, setReturnMsg] = useState('');
  const [showReturnBox, setShowReturnBox] = useState(false);

  async function handleLookup(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    setReturnMsg('');
    setLoading(true);
    try {
      const qs = new URLSearchParams({ orderNumber: orderNumber.trim(), phone: phone.trim() });
      const res = await apiRequest<{ order: Order }>(`/orders/track?${qs.toString()}`);
      setOrder(res.order);
    } catch (err) {
      setOrder(null);
      setError(err instanceof Error ? err.message : 'Order not found.');
    } finally {
      setLoading(false);
    }
  }

  async function handleReturnSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!order) return;
    setReturnMsg('');
    try {
      await apiRequest('/returns', {
        method: 'POST',
        body: JSON.stringify({
          orderNumber: order.order_number,
          phone: phone || order.customer_phone,
          reason: returnReason,
        }),
      });
      setReturnReason('');
      setShowReturnBox(false);
      setReturnMsg('Return / exchange request submitted. Our support desk will respond shortly.');
      const qs = new URLSearchParams({
        orderNumber: order.order_number,
        phone: phone || order.customer_phone,
      });
      const updated = await apiRequest<{ order: Order }>(`/orders/track?${qs.toString()}`);
      setOrder(updated.order);
    } catch (err) {
      setReturnMsg(err instanceof Error ? err.message : 'Unable to submit return request.');
    }
  }

  return (
    <section className="max-w-4xl mx-auto px-6 py-12 space-y-8">
      <div className="space-y-2">
        <div className="text-xs text-[#52525B] uppercase tracking-widest">Order Fulfilment & Returns</div>
        <h2 className="text-3xl font-semibold text-[#18181B]">Track Your Order</h2>
        <p className="text-sm text-[#52525B]">
          Enter your FBM order number and the mobile number used at checkout to view dispatch status, courier details, or request an exchange.
        </p>
      </div>

      <form onSubmit={handleLookup} className="grid grid-cols-1 sm:grid-cols-12 gap-3 p-5 rounded-xl bg-white border border-[#E5E2DC]">
        <div className="sm:col-span-5">
          <label className="text-xs font-medium text-[#52525B] block mb-1">Order Number</label>
          <input
            required
            type="text"
            value={orderNumber}
            onChange={(e) => setOrderNumber(e.target.value)}
            placeholder="e.g. FBM-2026-1041"
            className="w-full px-3 py-2.5 text-sm font-mono uppercase rounded-lg border border-[#D4CFC5] focus:outline-none focus:border-[#14233C]"
          />
        </div>
        <div className="sm:col-span-4">
          <label className="text-xs font-medium text-[#52525B] block mb-1">Mobile Number</label>
          <input
            type="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="03004128911"
            className="w-full px-3 py-2.5 text-sm font-mono rounded-lg border border-[#D4CFC5] focus:outline-none focus:border-[#14233C]"
          />
        </div>
        <div className="sm:col-span-3 flex items-end">
          <button
            type="submit"
            disabled={loading}
            className="w-full py-2.5 px-4 rounded-lg bg-[#14233C] text-white text-sm font-medium hover:bg-[#1D3254] flex items-center justify-center gap-2 transition-colors whitespace-nowrap"
          >
            <PackageSearch className="w-4 h-4" />
            {loading ? 'Searching...' : 'Track Order'}
          </button>
        </div>
      </form>

      {error && (
        <div className="p-4 rounded-lg bg-red-50 border border-red-200 text-sm text-red-700">{error}</div>
      )}

      {returnMsg && (
        <div className="p-4 rounded-lg bg-[#EFECE6] border border-[#D4CFC5] text-sm text-[#14233C]">
          {returnMsg}
        </div>
      )}

      {order && (
        <div className="bg-white rounded-xl border border-[#E5E2DC] p-6 space-y-6">
          <div className="flex flex-wrap items-start justify-between gap-4 pb-5 border-b border-[#E5E2DC]">
            <div>
              <div className="text-xs text-[#52525B] font-mono">{order.order_number}</div>
              <h3 className="text-xl font-semibold text-[#18181B] mt-1">
                Status: {order.order_status}
              </h3>
              <p className="text-xs text-[#52525B] mt-1">
                {order.customer_name} · {order.city} ({order.area}) · {order.payment_method} ({order.payment_status})
              </p>
              {order.courier_name && (
                <p className="text-xs text-[#14233C] font-medium mt-1 font-mono">
                  Courier: {order.courier_name} {order.tracking_number ? `· Tracking: ${order.tracking_number}` : ''}
                </p>
              )}
            </div>
            <div className="flex items-center gap-2 no-print">
              <button
                type="button"
                onClick={() => window.print()}
                className="px-3 py-2 rounded-lg border border-[#D4CFC5] text-xs font-medium hover:bg-[#EFECE6] flex items-center gap-1.5"
              >
                <Printer className="w-3.5 h-3.5" />
                Print Invoice
              </button>
              {order.order_status !== 'Cancelled' && order.order_status !== 'Returned / Refunded' && (
                <button
                  type="button"
                  onClick={() => setShowReturnBox((s) => !s)}
                  className="px-3 py-2 rounded-lg border border-[#D4CFC5] text-xs font-medium hover:bg-[#EFECE6] flex items-center gap-1.5"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  Request Return / Exchange
                </button>
              )}
            </div>
          </div>

          {showReturnBox && (
            <form onSubmit={handleReturnSubmit} className="p-4 rounded-lg bg-[#F9F8F6] border border-[#E5E2DC] space-y-3 no-print">
              <div className="text-sm font-medium text-[#18181B]">Submit Return or Size Exchange Request</div>
              <textarea
                required
                rows={2}
                value={returnReason}
                onChange={(e) => setReturnReason(e.target.value)}
                placeholder="Describe item condition, desired exchange size, or reason for return..."
                className="w-full px-3 py-2 text-sm rounded-lg border border-[#D4CFC5] bg-white"
              />
              <button
                type="submit"
                className="px-4 py-2 rounded-lg bg-[#14233C] text-white text-xs font-medium"
              >
                Submit Request
              </button>
            </form>
          )}

          {/* Items Snapshot */}
          <div className="space-y-3">
            <div className="text-xs font-semibold text-[#52525B] uppercase tracking-wider">Items</div>
            {order.items?.map((item) => (
              <div key={item.id} className="flex items-center justify-between gap-4 py-2 border-b border-[#F4F2EE]">
                <div className="flex items-center gap-3">
                  <div className="w-14 aspect-[4/3] rounded bg-[#EFECE6] overflow-hidden shrink-0">
                    <ResilientImage src={item.image_url} alt={item.product_name} className="w-full h-full object-cover" />
                  </div>
                  <div>
                    <div className="text-sm font-medium text-[#18181B]">{item.product_name}</div>
                    <div className="text-xs text-[#52525B]">
                      Size {item.size} · {item.color} · Qty {item.quantity} · <span className="font-mono">{item.sku}</span>
                    </div>
                  </div>
                </div>
                <div className="text-sm font-mono tabular-nums font-medium">
                  {formatPkr(item.unit_price_pkr * item.quantity)}
                </div>
              </div>
            ))}
          </div>

          {/* Totals & Timeline */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2">
            <div>
              <div className="text-xs font-semibold text-[#52525B] uppercase tracking-wider mb-3">
                Order Timeline
              </div>
              <div className="space-y-3">
                {order.timeline?.map((t) => (
                  <div key={t.id} className="flex items-start justify-between gap-3 text-xs border-b border-[#F4F2EE] pb-2">
                    <div>
                      <span className="font-semibold text-[#18181B]">{t.status}</span>
                      <p className="text-[#52525B] mt-0.5">{t.note}</p>
                    </div>
                    <span className="font-mono text-[#71717A] shrink-0">
                      {new Date(t.created_at).toLocaleDateString()}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div className="p-4 rounded-lg bg-[#F9F8F6] border border-[#E5E2DC] space-y-2 text-xs h-fit">
              <div className="flex justify-between">
                <span className="text-[#52525B]">Subtotal</span>
                <span className="font-mono tabular-nums">{formatPkr(order.subtotal_pkr)}</span>
              </div>
              {order.discount_pkr > 0 && (
                <div className="flex justify-between text-[#14233C]">
                  <span>Discount ({order.coupon_code})</span>
                  <span className="font-mono tabular-nums">-{formatPkr(order.discount_pkr)}</span>
                </div>
              )}
              <div className="flex justify-between">
                <span className="text-[#52525B]">Shipping ({order.shipping_method})</span>
                <span className="font-mono tabular-nums">
                  {order.shipping_fee_pkr === 0 ? 'Complimentary' : formatPkr(order.shipping_fee_pkr)}
                </span>
              </div>
              <div className="flex justify-between pt-2 border-t border-[#E5E2DC] text-sm font-semibold text-[#18181B]">
                <span>Total</span>
                <span className="font-mono tabular-nums text-[#14233C]">{formatPkr(order.total_pkr)}</span>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
