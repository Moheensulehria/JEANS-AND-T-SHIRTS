import { useCallback, useEffect, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  Download,
  ImagePlus,
  LayoutDashboard,
  Package,
  Plus,
  Settings,
  ShieldCheck,
  ShoppingBag,
  Tag,
  Trash2,
  Upload,
  Users,
  Boxes,
  MessageSquare,
} from 'lucide-react';
import type {
  AdminOverview,
  AuditLog,
  Category,
  Coupon,
  Order,
  OrderStatus,
  PaymentStatus,
  Product,
  ProductReview,
  ReturnRequest,
  StockMovement,
  StoreSettings,
  UserProfile,
  UserRole,
} from '../types.ts';
import { apiRequest, fileToDataUrl, formatPkr, setAuthToken } from '../lib/api.ts';
import { ResilientImage } from './ResilientImage.tsx';

interface AdminPortalProps {
  user: UserProfile | null;
  onAuthSuccess: (user: UserProfile, token: string) => void;
  onExitAdmin: () => void;
  onStorefrontRefresh: () => void;
}

type AdminModule =
  | 'overview'
  | 'products'
  | 'stock'
  | 'orders'
  | 'catalog'
  | 'engagement'
  | 'settings';

const ORDER_STATUSES: OrderStatus[] = [
  'Pending',
  'Confirmed',
  'Processing',
  'Shipped',
  'Delivered',
  'Cancelled',
  'Return Requested',
  'Returned / Refunded',
];

const PAYMENT_STATUSES: PaymentStatus[] = ['unpaid', 'pending', 'paid', 'failed', 'refunded'];

export function AdminPortal({
  user,
  onAuthSuccess,
  onExitAdmin,
  onStorefrontRefresh,
}: AdminPortalProps) {
  const isStaff = Boolean(user && user.role !== 'customer');

  // Staff auth gate state
  const [hasAdmin, setHasAdmin] = useState(true);
  const [claimName, setClaimName] = useState('Store Owner');
  const [authEmail, setAuthEmail] = useState('');
  const [authPassword, setAuthPassword] = useState('');
  const [authError, setAuthError] = useState('');
  const [authLoading, setAuthLoading] = useState(false);

  // Module & data state
  const [activeModule, setActiveModule] = useState<AdminModule>('overview');
  const [overview, setOverview] = useState<AdminOverview | null>(null);
  const [products, setProducts] = useState<Product[]>([]);
  const [movements, setMovements] = useState<StockMovement[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [coupons, setCoupons] = useState<Coupon[]>([]);
  const [reviews, setReviews] = useState<ProductReview[]>([]);
  const [returns, setReturns] = useState<ReturnRequest[]>([]);
  const [settings, setSettings] = useState<StoreSettings | null>(null);
  const [staffList, setStaffList] = useState<UserProfile[]>([]);
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>([]);
  const [toast, setToast] = useState('');

  // Create Product Form
  const [showNewProduct, setShowNewProduct] = useState(false);
  const [npName, setNpName] = useState('');
  const [npSku, setNpSku] = useState('');
  const [npCategory, setNpCategory] = useState('denim-jeans');
  const [npFit, setNpFit] = useState('Slim Straight');
  const [npCollection, setNpCollection] = useState('Core Atelier');
  const [npPrice, setNpPrice] = useState('9500');
  const [npSalePrice, setNpSalePrice] = useState('');
  const [npFabric, setNpFabric] = useState('100% Ring-Spun Cotton · 14oz Denim');
  const [npDesc, setNpDesc] = useState('');
  const [npSize, setNpSize] = useState('32');
  const [npColor, setNpColor] = useState('Raw Indigo');
  const [npStock, setNpStock] = useState('15');
  const [npImageUrl, setNpImageUrl] = useState('');
  const [uploadingPic, setUploadingPic] = useState(false);

  // Selected product for Pictures & Variant manager
  const [editingProductId, setEditingProductId] = useState<number | null>(null);

  // Add variant form
  const [varProductId, setVarProductId] = useState<number>(0);
  const [varSize, setVarSize] = useState('32');
  const [varColor, setVarColor] = useState('Raw Indigo');
  const [varHex, setVarHex] = useState('#14233C');
  const [varQty, setVarQty] = useState('10');

  // Stock adjustment custom inputs
  const [customStockQty, setCustomStockQty] = useState<Record<number, string>>({});

  // Order filters & inline edits
  const [orderStatusFilter, setOrderStatusFilter] = useState<string>('ALL');
  const [orderEdits, setOrderEdits] = useState<
    Record<number, { order_status: OrderStatus; payment_status: PaymentStatus; courier_name: string; tracking_number: string }>
  >({});

  // Category & Coupon forms
  const [newCatName, setNewCatName] = useState('');
  const [newCatDesc, setNewCatDesc] = useState('');
  const [newCouponCode, setNewCouponCode] = useState('');
  const [newCouponType, setNewCouponType] = useState<'percent' | 'fixed'>('percent');
  const [newCouponValue, setNewCouponValue] = useState('15');
  const [newCouponMin, setNewCouponMin] = useState('5000');

  // Staff creation form
  const [staffName, setStaffName] = useState('');
  const [staffEmail, setStaffEmail] = useState('');
  const [staffPassword, setStaffPassword] = useState('');
  const [staffRole, setStaffRole] = useState<UserRole>('manager');

  function notify(msg: string) {
    setToast(msg);
    setTimeout(() => setToast(''), 3000);
  }

  useEffect(() => {
    apiRequest<{ hasAdmin: boolean }>('/auth/admin-status')
      .then((res) => setHasAdmin(res.hasAdmin))
      .catch(() => {});
  }, []);

  const loadAdminData = useCallback(async () => {
    if (!isStaff) return;
    try {
      const [ov, prods, moves, ords, cats, coups, revs, rets, sett] = await Promise.all([
        apiRequest<AdminOverview>('/admin/overview'),
        apiRequest<{ products: Product[] }>('/admin/products'),
        apiRequest<{ movements: StockMovement[] }>('/admin/stock-movements'),
        apiRequest<{ orders: Order[] }>('/admin/orders').catch(() => ({ orders: [] })),
        apiRequest<{ categories: Category[] }>('/admin/categories'),
        apiRequest<{ coupons: Coupon[] }>('/admin/coupons'),
        apiRequest<{ reviews: ProductReview[] }>('/admin/reviews'),
        apiRequest<{ returns: ReturnRequest[] }>('/admin/returns').catch(() => ({ returns: [] })),
        apiRequest<{ settings: StoreSettings }>('/admin/settings'),
      ]);
      setOverview(ov);
      setProducts(prods.products || []);
      if (prods.products.length > 0 && varProductId === 0) {
        setVarProductId(prods.products[0].id);
      }
      setMovements(moves.movements || []);
      setOrders(ords.orders || []);
      const editMap: typeof orderEdits = {};
      for (const o of ords.orders || []) {
        editMap[o.id] = {
          order_status: o.order_status,
          payment_status: o.payment_status,
          courier_name: o.courier_name || '',
          tracking_number: o.tracking_number || '',
        };
      }
      setOrderEdits(editMap);
      setCategories(cats.categories || []);
      setCoupons(coups.coupons || []);
      setReviews(revs.reviews || []);
      setReturns(rets.returns || []);
      setSettings(sett.settings);

      if (user?.role === 'admin') {
        const [st, logs] = await Promise.all([
          apiRequest<{ staff: UserProfile[] }>('/admin/staff').catch(() => ({ staff: [] })),
          apiRequest<{ logs: AuditLog[] }>('/admin/audit-logs').catch(() => ({ logs: [] })),
        ]);
        setStaffList(st.staff || []);
        setAuditLogs(logs.logs || []);
      } else if (user?.role === 'manager') {
        const logs = await apiRequest<{ logs: AuditLog[] }>('/admin/audit-logs').catch(() => ({ logs: [] }));
        setAuditLogs(logs.logs || []);
      }
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Unable to refresh admin data.');
    }
  }, [isStaff, user?.role, varProductId]);

  useEffect(() => {
    loadAdminData();
  }, [loadAdminData]);

  async function handleStaffAuth(e: React.FormEvent) {
    e.preventDefault();
    setAuthError('');
    setAuthLoading(true);
    try {
      const endpoint = hasAdmin ? '/auth/login' : '/auth/claim-admin';
      const res = await apiRequest<{ token: string; user: UserProfile }>(endpoint, {
        method: 'POST',
        body: JSON.stringify({
          name: claimName,
          email: authEmail,
          password: authPassword,
        }),
      });
      if (res.user.role === 'customer') {
        setAuthError('This account is a customer account and does not have staff permissions.');
        return;
      }
      setAuthToken(res.token);
      onAuthSuccess(res.user, res.token);
      setAuthPassword('');
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Unable to authenticate.');
    } finally {
      setAuthLoading(false);
    }
  }

  async function handleUploadFile(file: File): Promise<string | null> {
    setUploadingPic(true);
    try {
      const dataUrl = await fileToDataUrl(file);
      const res = await apiRequest<{ url: string }>('/admin/upload', {
        method: 'POST',
        body: JSON.stringify({ filename: file.name, dataUrl }),
      });
      notify('Picture uploaded to server.');
      return res.url;
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Picture upload failed.');
      return null;
    } finally {
      setUploadingPic(false);
    }
  }

  async function handleCreateProduct(e: React.FormEvent) {
    e.preventDefault();
    try {
      await apiRequest('/admin/products', {
        method: 'POST',
        body: JSON.stringify({
          name: npName,
          sku: npSku || undefined,
          category_slug: npCategory,
          fit: npFit,
          collection_name: npCollection,
          price_pkr: Number(npPrice),
          sale_price_pkr: npSalePrice ? Number(npSalePrice) : null,
          fabric: npFabric,
          short_description: npDesc,
          description: npDesc,
          status: 'published',
          featured: true,
          images: npImageUrl ? [{ image_url: npImageUrl, alt_text: npName }] : [],
          variants: [
            {
              size: npSize,
              color: npColor,
              color_hex: '#14233C',
              stock_qty: Number(npStock),
            },
          ],
        }),
      });
      setShowNewProduct(false);
      setNpName('');
      setNpSku('');
      setNpDesc('');
      setNpImageUrl('');
      notify('Product created and published to storefront.');
      await loadAdminData();
      onStorefrontRefresh();
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Failed to create product.');
    }
  }

  async function handleAddProductImage(productId: number, file: File) {
    const url = await handleUploadFile(file);
    if (!url) return;
    await apiRequest(`/admin/products/${productId}/images`, {
      method: 'POST',
      body: JSON.stringify({ imageUrl: url, altText: file.name }),
    });
    notify('Picture added to product gallery.');
    await loadAdminData();
    onStorefrontRefresh();
  }

  async function handleDeleteProductImage(productId: number, imageId: number) {
    await apiRequest(`/admin/products/${productId}/images/${imageId}`, { method: 'DELETE' });
    notify('Picture deleted.');
    await loadAdminData();
    onStorefrontRefresh();
  }

  async function handleSetPrimaryImage(productId: number, imageId: number) {
    await apiRequest(`/admin/products/${productId}/images/${imageId}/primary`, { method: 'PATCH' });
    notify('Primary product picture updated.');
    await loadAdminData();
    onStorefrontRefresh();
  }

  async function handleToggleProductStatus(p: Product) {
    const nextStatus = p.status === 'published' ? 'archived' : 'published';
    await apiRequest(`/admin/products/${p.id}`, {
      method: 'PATCH',
      body: JSON.stringify({ status: nextStatus }),
    });
    notify(`Product ${nextStatus}.`);
    await loadAdminData();
    onStorefrontRefresh();
  }

  async function handleDeleteProduct(productId: number) {
    await apiRequest(`/admin/products/${productId}`, { method: 'DELETE' });
    notify('Product deleted.');
    await loadAdminData();
    onStorefrontRefresh();
  }

  async function handleAdjustStock(variantId: number, mode: 'delta' | 'set', amount: number, reason: string) {
    try {
      await apiRequest(`/admin/variants/${variantId}/stock`, {
        method: 'POST',
        body: JSON.stringify({ mode, amount, reason }),
      });
      notify('Stock updated.');
      await loadAdminData();
      onStorefrontRefresh();
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Failed to adjust stock.');
    }
  }

  async function handleDeleteVariant(variantId: number) {
    try {
      await apiRequest(`/admin/variants/${variantId}`, { method: 'DELETE' });
      notify('Stock variant deleted.');
      await loadAdminData();
      onStorefrontRefresh();
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Failed to delete variant.');
    }
  }

  async function handleAddVariant(e: React.FormEvent) {
    e.preventDefault();
    if (!varProductId) return;
    try {
      await apiRequest(`/admin/products/${varProductId}/variants`, {
        method: 'POST',
        body: JSON.stringify({
          size: varSize,
          color: varColor,
          color_hex: varHex,
          stock_qty: Number(varQty),
        }),
      });
      notify('New variant added to inventory.');
      await loadAdminData();
      onStorefrontRefresh();
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Unable to add variant.');
    }
  }

  async function handleSaveOrder(orderId: number) {
    const edit = orderEdits[orderId];
    if (!edit) return;
    try {
      await apiRequest(`/admin/orders/${orderId}`, {
        method: 'PATCH',
        body: JSON.stringify(edit),
      });
      notify('Order updated.');
      await loadAdminData();
      onStorefrontRefresh();
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Failed to update order.');
    }
  }

  function handleExportOrdersCsv() {
    const headers = ['Order Number', 'Date', 'Customer', 'Phone', 'City', 'Payment Method', 'Payment Status', 'Order Status', 'Total PKR'];
    const lines = [headers.join(',')];
    for (const o of orders) {
      lines.push(
        [
          o.order_number,
          o.created_at,
          `"${o.customer_name.replace(/"/g, '""')}"`,
          o.customer_phone,
          `"${o.city}"`,
          o.payment_method,
          o.payment_status,
          o.order_status,
          o.total_pkr,
        ].join(',')
      );
    }
    const blob = new Blob([lines.join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `fbm-orders-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }

  // Staff Login / First-Run Claim Gate
  if (!isStaff) {
    return (
      <div className="min-h-[75vh] flex items-center justify-center px-4 py-12">
        <div className="w-full max-w-md bg-white rounded-xl border border-[#E5E2DC] p-7 space-y-5 shadow-sm">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-[#14233C]">
              <ShieldCheck className="w-5 h-5" />
              <span className="text-sm font-semibold">FBM Atelier Staff Portal</span>
            </div>
            <button
              type="button"
              onClick={onExitAdmin}
              className="text-xs text-[#52525B] hover:text-[#18181B] flex items-center gap-1"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              Storefront
            </button>
          </div>

          <div>
            <h2 className="text-2xl font-semibold text-[#18181B]">
              {hasAdmin ? 'Staff Sign In' : 'Claim Store Admin Account'}
            </h2>
            <p className="text-xs text-[#52525B] mt-1">
              {hasAdmin
                ? 'Sign in with an authorised Store Admin, Manager, Editor, or Order Staff account.'
                : 'Set your initial Store Owner email and password to unlock inventory, product pictures, orders, and settings.'}
            </p>
          </div>

          <form onSubmit={handleStaffAuth} className="space-y-3.5">
            {!hasAdmin && (
              <div>
                <label className="text-xs font-medium text-[#52525B] block mb-1">Owner Name</label>
                <input
                  required
                  type="text"
                  value={claimName}
                  onChange={(e) => setClaimName(e.target.value)}
                  className="w-full px-3 py-2.5 text-sm rounded-lg border border-[#D4CFC5] focus:outline-none focus:border-[#14233C]"
                />
              </div>
            )}
            <div>
              <label className="text-xs font-medium text-[#52525B] block mb-1">Staff Email</label>
              <input
                required
                type="email"
                value={authEmail}
                onChange={(e) => setAuthEmail(e.target.value)}
                placeholder="owner@fbmdenim.pk"
                className="w-full px-3 py-2.5 text-sm rounded-lg border border-[#D4CFC5] focus:outline-none focus:border-[#14233C]"
              />
            </div>
            <div>
              <label className="text-xs font-medium text-[#52525B] block mb-1">Password</label>
              <input
                required
                type="password"
                minLength={6}
                value={authPassword}
                onChange={(e) => setAuthPassword(e.target.value)}
                placeholder="At least 6 characters"
                className="w-full px-3 py-2.5 text-sm rounded-lg border border-[#D4CFC5] focus:outline-none focus:border-[#14233C]"
              />
            </div>

            {authError && (
              <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-xs text-red-700">
                {authError}
              </div>
            )}

            <button
              type="submit"
              disabled={authLoading}
              className="w-full py-3 rounded-lg bg-[#14233C] text-white text-sm font-medium hover:bg-[#1D3254] transition-colors"
            >
              {authLoading ? 'Verifying...' : hasAdmin ? 'Sign In to Admin Portal' : 'Claim Store Admin & Enter'}
            </button>
          </form>
        </div>
      </div>
    );
  }

  const navItems: Array<{ id: AdminModule; label: string; icon: typeof LayoutDashboard }> = [
    { id: 'overview', label: 'Overview', icon: LayoutDashboard },
    { id: 'products', label: 'Products & Pictures', icon: Package },
    { id: 'stock', label: 'Stock & Variants', icon: Boxes },
    { id: 'orders', label: 'Orders', icon: ShoppingBag },
    { id: 'catalog', label: 'Categories & Coupons', icon: Tag },
    { id: 'engagement', label: 'Reviews & Returns', icon: MessageSquare },
    { id: 'settings', label: 'CMS, Shipping & Staff', icon: Settings },
  ];

  const filteredOrders =
    orderStatusFilter === 'ALL'
      ? orders
      : orders.filter((o) => o.order_status === orderStatusFilter);

  return (
    <div className="min-h-screen bg-[#F4F2EE] text-[#18181B] flex flex-col lg:flex-row">
      {/* Sidebar */}
      <aside className="w-full lg:w-64 bg-[#14233C] text-white shrink-0 flex flex-col justify-between">
        <div>
          <div className="px-5 py-5 border-b border-white/10 flex items-center justify-between">
            <div>
              <div className="text-sm font-semibold tracking-tight">FBM Admin Portal</div>
              <div className="text-xs text-white/70 mt-0.5 capitalize">{user?.role.replace('_', ' ')}</div>
            </div>
            <button
              type="button"
              onClick={onExitAdmin}
              className="text-xs px-2.5 py-1.5 rounded bg-white/10 hover:bg-white/20 transition-colors"
            >
              Storefront
            </button>
          </div>

          <nav className="p-3 flex lg:flex-col gap-1 overflow-x-auto">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = activeModule === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveModule(item.id)}
                  className={`flex items-center gap-2.5 px-3.5 py-2.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                    active ? 'bg-white text-[#14233C]' : 'text-white/80 hover:bg-white/10 hover:text-white'
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        <div className="hidden lg:block p-4 border-t border-white/10 text-xs text-white/70">
          Signed in as <span className="text-white font-medium block truncate">{user?.email}</span>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 p-5 sm:p-8 overflow-y-auto space-y-6">
        {toast && (
          <div className="fixed bottom-6 right-6 z-50 px-4 py-3 rounded-lg bg-[#14233C] text-white text-xs font-medium shadow-lg">
            {toast}
          </div>
        )}

        {/* OVERVIEW */}
        {activeModule === 'overview' && overview && (
          <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <h1 className="text-2xl font-semibold">Store Operations Overview</h1>
                <p className="text-xs text-[#52525B]">Real-time revenue, order fulfilment, and variant inventory alerts.</p>
              </div>
              <button
                type="button"
                onClick={() => setActiveModule('stock')}
                className="px-4 py-2 rounded-lg bg-[#14233C] text-white text-xs font-medium hover:bg-[#1D3254]"
              >
                Manage Stock
              </button>
            </div>

            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="p-4 rounded-xl bg-white border border-[#E5E2DC]">
                <div className="text-xs text-[#52525B]">Net Sales</div>
                <div className="text-xl font-mono font-semibold tabular-nums text-[#14233C] mt-1">
                  {formatPkr(overview.net_sales_pkr)}
                </div>
                <div className="text-[11px] text-[#71717A] mt-1 font-mono tabular-nums">
                  Today: {formatPkr(overview.sales_today_pkr)}
                </div>
              </div>
              <div className="p-4 rounded-xl bg-white border border-[#E5E2DC]">
                <div className="text-xs text-[#52525B]">30-Day Sales</div>
                <div className="text-xl font-mono font-semibold tabular-nums text-[#18181B] mt-1">
                  {formatPkr(overview.sales_month_pkr)}
                </div>
                <div className="text-[11px] text-[#71717A] mt-1 font-mono tabular-nums">
                  Discounts: {formatPkr(overview.total_discounts_pkr)}
                </div>
              </div>
              <div className="p-4 rounded-xl bg-white border border-[#E5E2DC]">
                <div className="text-xs text-[#52525B]">Orders Pipeline</div>
                <div className="text-xl font-mono font-semibold tabular-nums text-[#18181B] mt-1">
                  {overview.total_orders} Total
                </div>
                <div className="text-[11px] text-[#71717A] mt-1">
                  {overview.pending_orders} pending · {overview.fulfilled_orders} fulfilled
                </div>
              </div>
              <div className="p-4 rounded-xl bg-white border border-[#E5E2DC]">
                <div className="text-xs text-[#52525B]">Low / Out of Stock</div>
                <div className="text-xl font-mono font-semibold tabular-nums text-[#A37E3B] mt-1">
                  {overview.low_stock_variants.length} Variants
                </div>
                <div className="text-[11px] text-[#71717A] mt-1">
                  {overview.repeat_customers} repeat buyers
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="p-5 rounded-xl bg-white border border-[#E5E2DC] space-y-3">
                <div className="flex items-center gap-2 text-sm font-semibold">
                  <AlertTriangle className="w-4 h-4 text-[#A37E3B]" />
                  Low Stock & Out of Stock Alerts
                </div>
                {overview.low_stock_variants.length === 0 ? (
                  <p className="text-xs text-[#52525B]">All variants are comfortably stocked above threshold.</p>
                ) : (
                  <div className="divide-y divide-[#F4F2EE] text-xs">
                    {overview.low_stock_variants.map((v) => (
                      <div key={v.id} className="py-2.5 flex items-center justify-between gap-2">
                        <div>
                          <div className="font-medium text-[#18181B]">{v.product_name}</div>
                          <div className="text-[#52525B] font-mono">
                            {v.sku} · Size {v.size} · {v.color}
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="font-mono font-semibold tabular-nums text-red-700">
                            {v.stock_qty} left
                          </span>
                          <button
                            type="button"
                            onClick={() => handleAdjustStock(v.id, 'delta', 10, 'Quick Restock +10')}
                            className="px-2.5 py-1 rounded bg-[#14233C] text-white text-[11px]"
                          >
                            +10 Stock
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="p-5 rounded-xl bg-white border border-[#E5E2DC] space-y-3">
                <div className="text-sm font-semibold">Top-Selling Garments</div>
                {overview.top_products.length === 0 ? (
                  <p className="text-xs text-[#52525B]">No completed sales recorded yet.</p>
                ) : (
                  <div className="divide-y divide-[#F4F2EE] text-xs">
                    {overview.top_products.map((tp) => (
                      <div key={tp.product_id} className="py-2.5 flex items-center justify-between">
                        <div>
                          <div className="font-medium text-[#18181B]">{tp.product_name}</div>
                          <div className="text-[#52525B] font-mono tabular-nums">{tp.units_sold} units sold</div>
                        </div>
                        <span className="font-mono font-semibold tabular-nums text-[#14233C]">
                          {formatPkr(tp.revenue_pkr)}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* PRODUCTS & PICTURES */}
        {activeModule === 'products' && (
          <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <h1 className="text-2xl font-semibold">Products & Picture Gallery</h1>
                <p className="text-xs text-[#52525B]">
                  Add new jeans, t-shirts, or outerwear, upload real product pictures, delete old pictures, and manage publishing status.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowNewProduct((s) => !s)}
                className="px-4 py-2.5 rounded-lg bg-[#14233C] text-white text-xs font-medium flex items-center gap-1.5 hover:bg-[#1D3254]"
              >
                <Plus className="w-4 h-4" />
                Add New Product
              </button>
            </div>

            {showNewProduct && (
              <form onSubmit={handleCreateProduct} className="p-6 rounded-xl bg-white border border-[#E5E2DC] space-y-4">
                <div className="text-sm font-semibold">Create New Catalogue Item</div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <input
                    required
                    value={npName}
                    onChange={(e) => setNpName(e.target.value)}
                    placeholder="Product Name (e.g. Raw Selvedge Jeans)"
                    className="px-3 py-2 text-xs rounded-lg border border-[#D4CFC5]"
                  />
                  <input
                    value={npSku}
                    onChange={(e) => setNpSku(e.target.value)}
                    placeholder="Base SKU (e.g. FBM-JNS-009)"
                    className="px-3 py-2 text-xs font-mono rounded-lg border border-[#D4CFC5]"
                  />
                  <select
                    value={npCategory}
                    onChange={(e) => setNpCategory(e.target.value)}
                    className="px-3 py-2 text-xs rounded-lg border border-[#D4CFC5]"
                  >
                    {categories.map((c) => (
                      <option key={c.slug} value={c.slug}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                  <input
                    value={npFit}
                    onChange={(e) => setNpFit(e.target.value)}
                    placeholder="Fit (e.g. Slim Straight / Boxy)"
                    className="px-3 py-2 text-xs rounded-lg border border-[#D4CFC5]"
                  />
                  <input
                    required
                    type="number"
                    value={npPrice}
                    onChange={(e) => setNpPrice(e.target.value)}
                    placeholder="Regular Price (PKR)"
                    className="px-3 py-2 text-xs font-mono rounded-lg border border-[#D4CFC5]"
                  />
                  <input
                    type="number"
                    value={npSalePrice}
                    onChange={(e) => setNpSalePrice(e.target.value)}
                    placeholder="Sale Price PKR (Optional)"
                    className="px-3 py-2 text-xs font-mono rounded-lg border border-[#D4CFC5]"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <input
                    value={npSize}
                    onChange={(e) => setNpSize(e.target.value)}
                    placeholder="Initial Size (e.g. 32 or M)"
                    className="px-3 py-2 text-xs rounded-lg border border-[#D4CFC5]"
                  />
                  <input
                    value={npColor}
                    onChange={(e) => setNpColor(e.target.value)}
                    placeholder="Colour (e.g. Raw Indigo)"
                    className="px-3 py-2 text-xs rounded-lg border border-[#D4CFC5]"
                  />
                  <input
                    type="number"
                    value={npStock}
                    onChange={(e) => setNpStock(e.target.value)}
                    placeholder="Initial Stock Qty"
                    className="px-3 py-2 text-xs font-mono rounded-lg border border-[#D4CFC5]"
                  />
                </div>

                <input
                  value={npFabric}
                  onChange={(e) => setNpFabric(e.target.value)}
                  placeholder="Fabric & GSM"
                  className="w-full px-3 py-2 text-xs rounded-lg border border-[#D4CFC5]"
                />
                <textarea
                  rows={2}
                  value={npDesc}
                  onChange={(e) => setNpDesc(e.target.value)}
                  placeholder="Product description..."
                  className="w-full px-3 py-2 text-xs rounded-lg border border-[#D4CFC5]"
                />

                <div className="flex flex-wrap items-center gap-4">
                  <label className="px-4 py-2 rounded-lg border border-[#14233C] text-[#14233C] text-xs font-medium cursor-pointer hover:bg-[#EFECE6] flex items-center gap-2">
                    <Upload className="w-4 h-4" />
                    {uploadingPic ? 'Uploading...' : 'Upload Product Picture'}
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      className="hidden"
                      onChange={async (e) => {
                        const f = e.target.files?.[0];
                        if (f) {
                          const url = await handleUploadFile(f);
                          if (url) setNpImageUrl(url);
                        }
                      }}
                    />
                  </label>
                  {npImageUrl && (
                    <span className="text-xs font-mono text-[#14233C]">Uploaded: {npImageUrl}</span>
                  )}
                </div>

                <div className="flex gap-2">
                  <button
                    type="submit"
                    className="px-5 py-2.5 rounded-lg bg-[#14233C] text-white text-xs font-medium"
                  >
                    Save & Publish Product
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowNewProduct(false)}
                    className="px-4 py-2.5 rounded-lg border border-[#D4CFC5] text-xs"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            )}

            <div className="space-y-4">
              {products.map((p) => {
                const totalStock = p.variants.reduce((s, v) => s + v.stock_qty, 0);
                const isExpanded = editingProductId === p.id;
                return (
                  <div key={p.id} className="p-5 rounded-xl bg-white border border-[#E5E2DC] space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-4">
                      <div className="flex items-center gap-4">
                        <div className="w-20 aspect-[4/3] rounded-lg bg-[#EFECE6] overflow-hidden shrink-0">
                          <ResilientImage
                            src={p.images[0]?.image_url}
                            alt={p.name}
                            className="w-full h-full object-cover"
                          />
                        </div>
                        <div>
                          <div className="text-xs text-[#52525B] font-mono">
                            {p.sku} · {p.category_name} · {p.status}
                          </div>
                          <div className="text-base font-semibold text-[#18181B]">{p.name}</div>
                          <div className="text-xs font-mono tabular-nums text-[#14233C] mt-0.5">
                            {formatPkr(p.sale_price_pkr ?? p.price_pkr)} · Total Stock: {totalStock} units ({p.images.length} pics)
                          </div>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          onClick={() => setEditingProductId(isExpanded ? null : p.id)}
                          className="px-3 py-1.5 rounded-lg border border-[#14233C] text-[#14233C] text-xs font-medium hover:bg-[#EFECE6] flex items-center gap-1.5"
                        >
                          <ImagePlus className="w-3.5 h-3.5" />
                          {isExpanded ? 'Hide Pictures' : 'Manage Pictures'}
                        </button>
                        <button
                          type="button"
                          onClick={() => handleToggleProductStatus(p)}
                          className="px-3 py-1.5 rounded-lg border border-[#D4CFC5] text-xs font-medium hover:bg-[#EFECE6]"
                        >
                          {p.status === 'published' ? 'Archive' : 'Publish'}
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteProduct(p.id)}
                          className="px-3 py-1.5 rounded-lg border border-red-200 text-red-700 text-xs font-medium hover:bg-red-50 flex items-center gap-1"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          Delete
                        </button>
                      </div>
                    </div>

                    {/* Picture Manager */}
                    {isExpanded && (
                      <div className="pt-4 border-t border-[#E5E2DC] space-y-3">
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-semibold text-[#18181B]">
                            Product Pictures ({p.images.length})
                          </span>
                          <label className="px-3 py-1.5 rounded-lg bg-[#14233C] text-white text-xs font-medium cursor-pointer hover:bg-[#1D3254] flex items-center gap-1.5">
                            <Upload className="w-3.5 h-3.5" />
                            Add Picture
                            <input
                              type="file"
                              accept="image/jpeg,image/png,image/webp"
                              className="hidden"
                              onChange={(e) => {
                                const f = e.target.files?.[0];
                                if (f) handleAddProductImage(p.id, f);
                              }}
                            />
                          </label>
                        </div>

                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                          {p.images.map((img) => (
                            <div key={img.id} className="rounded-lg border border-[#E5E2DC] bg-[#F9F8F6] overflow-hidden">
                              <div className="aspect-[4/3] bg-[#EFECE6]">
                                <ResilientImage
                                  src={img.image_url}
                                  alt={img.alt_text}
                                  className="w-full h-full object-cover"
                                />
                              </div>
                              <div className="p-2 flex items-center justify-between gap-1 text-[11px]">
                                {img.is_primary === 1 ? (
                                  <span className="font-semibold text-[#14233C]">Primary</span>
                                ) : (
                                  <button
                                    type="button"
                                    onClick={() => handleSetPrimaryImage(p.id, img.id)}
                                    className="text-[#52525B] hover:text-[#14233C] underline"
                                  >
                                    Set Primary
                                  </button>
                                )}
                                <button
                                  type="button"
                                  onClick={() => handleDeleteProductImage(p.id, img.id)}
                                  className="text-red-600 hover:text-red-800 flex items-center gap-1"
                                >
                                  <Trash2 className="w-3 h-3" />
                                  Delete Pic
                                </button>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* STOCK & VARIANTS */}
        {activeModule === 'stock' && (
          <div className="space-y-6">
            <div>
              <h1 className="text-2xl font-semibold">Stock & Variant Inventory</h1>
              <p className="text-xs text-[#52525B]">
                Add stock, reduce or delete stock per size/colour SKU, add new variants, and audit every movement.
              </p>
            </div>

            {/* Add Variant Form */}
            <form onSubmit={handleAddVariant} className="p-5 rounded-xl bg-white border border-[#E5E2DC] grid grid-cols-1 sm:grid-cols-6 gap-3 items-end">
              <div className="sm:col-span-2">
                <label className="text-xs font-medium text-[#52525B] block mb-1">Product</label>
                <select
                  value={varProductId}
                  onChange={(e) => setVarProductId(Number(e.target.value))}
                  className="w-full px-3 py-2 text-xs rounded-lg border border-[#D4CFC5]"
                >
                  {products.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="text-xs font-medium text-[#52525B] block mb-1">Size</label>
                <input
                  required
                  value={varSize}
                  onChange={(e) => setVarSize(e.target.value)}
                  placeholder="32 / M"
                  className="w-full px-3 py-2 text-xs rounded-lg border border-[#D4CFC5]"
                />
              </div>
              <div>
                <label className="text-xs font-medium text-[#52525B] block mb-1">Colour</label>
                <input
                  required
                  value={varColor}
                  onChange={(e) => setVarColor(e.target.value)}
                  placeholder="Raw Indigo"
                  className="w-full px-3 py-2 text-xs rounded-lg border border-[#D4CFC5]"
                />
              </div>
              <div>
                <label className="text-xs font-medium text-[#52525B] block mb-1">Initial Qty</label>
                <input
                  required
                  type="number"
                  min={0}
                  value={varQty}
                  onChange={(e) => setVarQty(e.target.value)}
                  className="w-full px-3 py-2 text-xs font-mono rounded-lg border border-[#D4CFC5]"
                />
              </div>
              <button
                type="submit"
                className="py-2 px-4 rounded-lg bg-[#14233C] text-white text-xs font-medium hover:bg-[#1D3254]"
              >
                Add Variant
              </button>
            </form>

            {/* Variant Matrix Table */}
            <div className="bg-white rounded-xl border border-[#E5E2DC] overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-[#F9F8F6] border-b border-[#E5E2DC] text-[#52525B]">
                  <tr>
                    <th className="py-3 px-4">Product</th>
                    <th className="py-3 px-4">SKU</th>
                    <th className="py-3 px-4">Size / Colour</th>
                    <th className="py-3 px-4">In Stock</th>
                    <th className="py-3 px-4">Add / Remove Stock</th>
                    <th className="py-3 px-4 text-right">Delete Variant</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F4F2EE]">
                  {products.flatMap((p) =>
                    p.variants.map((v) => {
                      const customVal = Number(customStockQty[v.id] || '5');
                      return (
                        <tr key={v.id} className="hover:bg-[#F9F8F6]/60">
                          <td className="py-3 px-4 font-medium text-[#18181B]">{p.name}</td>
                          <td className="py-3 px-4 font-mono text-[#52525B]">{v.sku}</td>
                          <td className="py-3 px-4">
                            Size {v.size} · {v.color}
                          </td>
                          <td className="py-3 px-4 font-mono font-semibold tabular-nums">
                            <span className={v.stock_qty <= v.low_stock_threshold ? 'text-red-700' : 'text-[#14233C]'}>
                              {v.stock_qty}
                            </span>
                          </td>
                          <td className="py-3 px-4">
                            <div className="flex items-center gap-1.5">
                              <button
                                type="button"
                                onClick={() => handleAdjustStock(v.id, 'delta', -1, 'Manual Stock Deduction (-1)')}
                                className="px-2 py-1 rounded border border-[#D4CFC5] hover:bg-[#EFECE6] font-mono"
                              >
                                -1
                              </button>
                              <button
                                type="button"
                                onClick={() => handleAdjustStock(v.id, 'delta', 1, 'Manual Stock Addition (+1)')}
                                className="px-2 py-1 rounded border border-[#D4CFC5] hover:bg-[#EFECE6] font-mono"
                              >
                                +1
                              </button>
                              <input
                                type="number"
                                min={1}
                                value={customStockQty[v.id] ?? '5'}
                                onChange={(e) =>
                                  setCustomStockQty((prev) => ({ ...prev, [v.id]: e.target.value }))
                                }
                                className="w-14 px-2 py-1 rounded border border-[#D4CFC5] font-mono text-center"
                              />
                              <button
                                type="button"
                                onClick={() =>
                                  handleAdjustStock(v.id, 'delta', customVal, `Added +${customVal} Stock`)
                                }
                                className="px-2.5 py-1 rounded bg-[#14233C] text-white font-medium"
                              >
                                Add
                              </button>
                              <button
                                type="button"
                                onClick={() =>
                                  handleAdjustStock(v.id, 'delta', -customVal, `Removed -${customVal} Stock`)
                                }
                                className="px-2.5 py-1 rounded border border-red-200 text-red-700 font-medium hover:bg-red-50"
                              >
                                Remove
                              </button>
                            </div>
                          </td>
                          <td className="py-3 px-4 text-right">
                            <button
                              type="button"
                              onClick={() => handleDeleteVariant(v.id)}
                              className="px-2.5 py-1 rounded text-red-700 hover:bg-red-50 inline-flex items-center gap-1"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                              Delete Stock
                            </button>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>

            {/* Stock Movement Ledger */}
            <div className="bg-white rounded-xl border border-[#E5E2DC] p-5 space-y-3">
              <div className="text-sm font-semibold">Stock Movement History</div>
              <div className="max-h-72 overflow-y-auto divide-y divide-[#F4F2EE] text-xs">
                {movements.map((m) => (
                  <div key={m.id} className="py-2 flex items-center justify-between gap-4">
                    <div>
                      <span className="font-mono font-medium text-[#18181B]">{m.sku}</span>
                      <span className="text-[#52525B] ml-2">{m.reason}</span>
                    </div>
                    <div className="flex items-center gap-4 shrink-0 font-mono tabular-nums">
                      <span className={m.qty_change >= 0 ? 'text-[#14233C] font-semibold' : 'text-red-700 font-semibold'}>
                        {m.qty_change >= 0 ? `+${m.qty_change}` : m.qty_change}
                      </span>
                      <span className="text-[#71717A]">{m.staff_name}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ORDERS */}
        {activeModule === 'orders' && (
          <div className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <h1 className="text-2xl font-semibold">Order Fulfilment</h1>
                <p className="text-xs text-[#52525B]">Process orders, assign courier tracking, and verify payments.</p>
              </div>
              <div className="flex items-center gap-2">
                <select
                  value={orderStatusFilter}
                  onChange={(e) => setOrderStatusFilter(e.target.value)}
                  className="px-3 py-2 text-xs rounded-lg border border-[#D4CFC5] bg-white"
                >
                  <option value="ALL">All Statuses ({orders.length})</option>
                  {ORDER_STATUSES.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
                <button
                  type="button"
                  onClick={handleExportOrdersCsv}
                  className="px-3.5 py-2 rounded-lg border border-[#D4CFC5] bg-white text-xs font-medium hover:bg-[#EFECE6] flex items-center gap-1.5"
                >
                  <Download className="w-3.5 h-3.5" />
                  Export CSV
                </button>
              </div>
            </div>

            <div className="space-y-4">
              {filteredOrders.map((o) => {
                const edit = orderEdits[o.id];
                return (
                  <div key={o.id} className="p-5 rounded-xl bg-white border border-[#E5E2DC] space-y-4">
                    <div className="flex flex-wrap items-start justify-between gap-4">
                      <div>
                        <div className="text-xs font-mono font-semibold text-[#14233C]">
                          {o.order_number} · {new Date(o.created_at).toLocaleString()}
                        </div>
                        <div className="text-base font-semibold mt-0.5">
                          {o.customer_name} · {o.customer_phone}
                        </div>
                        <div className="text-xs text-[#52525B]">
                          {o.address}, {o.area}, {o.city} · {o.payment_method}
                          {o.payment_reference ? ` (Ref: ${o.payment_reference})` : ''}
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="text-base font-mono font-semibold tabular-nums text-[#14233C]">
                          {formatPkr(o.total_pkr)}
                        </div>
                        <div className="text-xs text-[#52525B]">{o.items?.length || 0} item(s)</div>
                      </div>
                    </div>

                    <div className="text-xs text-[#3F3F46] bg-[#F9F8F6] rounded-lg p-3 space-y-1">
                      {o.items?.map((item) => (
                        <div key={item.id} className="flex justify-between font-mono">
                          <span>
                            {item.quantity}x {item.product_name} ({item.size} / {item.color})
                          </span>
                          <span>{formatPkr(item.unit_price_pkr * item.quantity)}</span>
                        </div>
                      ))}
                    </div>

                    {edit && (
                      <div className="grid grid-cols-1 sm:grid-cols-5 gap-2.5 items-end pt-1">
                        <div>
                          <label className="text-[11px] text-[#52525B] block mb-1">Order Status</label>
                          <select
                            value={edit.order_status}
                            onChange={(e) =>
                              setOrderEdits((prev) => ({
                                ...prev,
                                [o.id]: { ...edit, order_status: e.target.value as OrderStatus },
                              }))
                            }
                            className="w-full px-2.5 py-2 text-xs rounded-lg border border-[#D4CFC5]"
                          >
                            {ORDER_STATUSES.map((s) => (
                              <option key={s} value={s}>
                                {s}
                              </option>
                            ))}
                          </select>
                        </div>
                        <div>
                          <label className="text-[11px] text-[#52525B] block mb-1">Payment</label>
                          <select
                            value={edit.payment_status}
                            onChange={(e) =>
                              setOrderEdits((prev) => ({
                                ...prev,
                                [o.id]: { ...edit, payment_status: e.target.value as PaymentStatus },
                              }))
                            }
                            className="w-full px-2.5 py-2 text-xs rounded-lg border border-[#D4CFC5]"
                          >
                            {PAYMENT_STATUSES.map((s) => (
                              <option key={s} value={s}>
                                {s}
                              </option>
                            ))}
                          </select>
                        </div>
                        <div>
                          <label className="text-[11px] text-[#52525B] block mb-1">Courier</label>
                          <input
                            value={edit.courier_name}
                            onChange={(e) =>
                              setOrderEdits((prev) => ({
                                ...prev,
                                [o.id]: { ...edit, courier_name: e.target.value },
                              }))
                            }
                            placeholder="TCS / Leopards"
                            className="w-full px-2.5 py-2 text-xs rounded-lg border border-[#D4CFC5]"
                          />
                        </div>
                        <div>
                          <label className="text-[11px] text-[#52525B] block mb-1">Tracking ID</label>
                          <input
                            value={edit.tracking_number}
                            onChange={(e) =>
                              setOrderEdits((prev) => ({
                                ...prev,
                                [o.id]: { ...edit, tracking_number: e.target.value },
                              }))
                            }
                            placeholder="Tracking #"
                            className="w-full px-2.5 py-2 text-xs font-mono rounded-lg border border-[#D4CFC5]"
                          />
                        </div>
                        <button
                          type="button"
                          onClick={() => handleSaveOrder(o.id)}
                          className="py-2 px-4 rounded-lg bg-[#14233C] text-white text-xs font-medium hover:bg-[#1D3254]"
                        >
                          Update Order
                        </button>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* CATEGORIES & COUPONS */}
        {activeModule === 'catalog' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="p-5 rounded-xl bg-white border border-[#E5E2DC] space-y-4">
              <h2 className="text-lg font-semibold">Categories</h2>
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  await apiRequest('/admin/categories', {
                    method: 'POST',
                    body: JSON.stringify({ name: newCatName, description: newCatDesc }),
                  });
                  setNewCatName('');
                  setNewCatDesc('');
                  notify('Category added.');
                  await loadAdminData();
                  onStorefrontRefresh();
                }}
                className="flex gap-2"
              >
                <input
                  required
                  value={newCatName}
                  onChange={(e) => setNewCatName(e.target.value)}
                  placeholder="Category Name"
                  className="flex-1 px-3 py-2 text-xs rounded-lg border border-[#D4CFC5]"
                />
                <button type="submit" className="px-4 py-2 rounded-lg bg-[#14233C] text-white text-xs font-medium">
                  Add
                </button>
              </form>
              <div className="divide-y divide-[#F4F2EE] text-xs">
                {categories.map((c) => (
                  <div key={c.id} className="py-2.5 flex items-center justify-between">
                    <div>
                      <span className="font-medium text-[#18181B]">{c.name}</span>
                      <span className="text-[#71717A] font-mono ml-2">/{c.slug}</span>
                    </div>
                    <button
                      type="button"
                      onClick={async () => {
                        await apiRequest(`/admin/categories/${c.id}`, { method: 'DELETE' });
                        await loadAdminData();
                        onStorefrontRefresh();
                      }}
                      className="text-red-600 hover:underline"
                    >
                      Delete
                    </button>
                  </div>
                ))}
              </div>
            </div>

            <div className="p-5 rounded-xl bg-white border border-[#E5E2DC] space-y-4">
              <h2 className="text-lg font-semibold">Promotional Coupons</h2>
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  await apiRequest('/admin/coupons', {
                    method: 'POST',
                    body: JSON.stringify({
                      code: newCouponCode,
                      discount_type: newCouponType,
                      discount_value: Number(newCouponValue),
                      min_order_pkr: Number(newCouponMin),
                    }),
                  });
                  setNewCouponCode('');
                  notify('Coupon created.');
                  await loadAdminData();
                }}
                className="grid grid-cols-2 sm:grid-cols-4 gap-2"
              >
                <input
                  required
                  value={newCouponCode}
                  onChange={(e) => setNewCouponCode(e.target.value)}
                  placeholder="CODE"
                  className="px-2.5 py-2 text-xs font-mono uppercase rounded-lg border border-[#D4CFC5]"
                />
                <select
                  value={newCouponType}
                  onChange={(e) => setNewCouponType(e.target.value as 'percent' | 'fixed')}
                  className="px-2 py-2 text-xs rounded-lg border border-[#D4CFC5]"
                >
                  <option value="percent">% Off</option>
                  <option value="fixed">PKR Off</option>
                </select>
                <input
                  required
                  type="number"
                  value={newCouponValue}
                  onChange={(e) => setNewCouponValue(e.target.value)}
                  placeholder="Value"
                  className="px-2.5 py-2 text-xs font-mono rounded-lg border border-[#D4CFC5]"
                />
                <button type="submit" className="px-3 py-2 rounded-lg bg-[#14233C] text-white text-xs font-medium">
                  Create
                </button>
              </form>
              <div className="divide-y divide-[#F4F2EE] text-xs">
                {coupons.map((cp) => (
                  <div key={cp.id} className="py-2.5 flex items-center justify-between">
                    <div>
                      <span className="font-mono font-semibold text-[#14233C]">{cp.code}</span>
                      <span className="text-[#52525B] ml-2">
                        {cp.discount_type === 'percent' ? `${cp.discount_value}%` : formatPkr(cp.discount_value)} off · Min {formatPkr(cp.min_order_pkr)}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={async () => {
                        await apiRequest(`/admin/coupons/${cp.id}`, { method: 'DELETE' });
                        await loadAdminData();
                      }}
                      className="text-red-600 hover:underline"
                    >
                      Delete
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* REVIEWS & RETURNS */}
        {activeModule === 'engagement' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="p-5 rounded-xl bg-white border border-[#E5E2DC] space-y-3">
              <h2 className="text-lg font-semibold">Product Reviews Moderation</h2>
              <div className="divide-y divide-[#F4F2EE] text-xs">
                {reviews.map((r) => (
                  <div key={r.id} className="py-3 space-y-1.5">
                    <div className="flex justify-between">
                      <span className="font-semibold">{r.author_name} on {r.product_name}</span>
                      <span className="font-mono">{r.rating}/5 · {r.status}</span>
                    </div>
                    <p className="text-[#52525B]">{r.comment}</p>
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={async () => {
                          await apiRequest(`/admin/reviews/${r.id}`, {
                            method: 'PATCH',
                            body: JSON.stringify({ status: r.status === 'approved' ? 'hidden' : 'approved' }),
                          });
                          await loadAdminData();
                        }}
                        className="text-[#14233C] underline"
                      >
                        {r.status === 'approved' ? 'Hide Review' : 'Approve Review'}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="p-5 rounded-xl bg-white border border-[#E5E2DC] space-y-3">
              <h2 className="text-lg font-semibold">Return & Exchange Requests</h2>
              {returns.length === 0 ? (
                <p className="text-xs text-[#52525B]">No open return requests.</p>
              ) : (
                <div className="divide-y divide-[#F4F2EE] text-xs">
                  {returns.map((ret) => (
                    <div key={ret.id} className="py-3 space-y-2">
                      <div className="flex justify-between font-medium">
                        <span className="font-mono">{ret.order_number} · {ret.customer_name}</span>
                        <span>{ret.status}</span>
                      </div>
                      <p className="text-[#52525B]">{ret.reason}</p>
                      <div className="flex gap-2">
                        {(['Approved', 'Rejected', 'Resolved'] as const).map((st) => (
                          <button
                            key={st}
                            type="button"
                            onClick={async () => {
                              await apiRequest(`/admin/returns/${ret.id}`, {
                                method: 'PATCH',
                                body: JSON.stringify({ status: st, resolution_note: `Marked ${st} by staff` }),
                              });
                              await loadAdminData();
                            }}
                            className="px-2.5 py-1 rounded border border-[#D4CFC5] hover:bg-[#EFECE6]"
                          >
                            Mark {st}
                          </button>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* CMS, SHIPPING & STAFF */}
        {activeModule === 'settings' && settings && (
          <div className="space-y-6">
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                await apiRequest('/admin/settings', {
                  method: 'PATCH',
                  body: JSON.stringify(settings),
                });
                notify('Storefront CMS and shipping settings saved.');
                onStorefrontRefresh();
              }}
              className="p-6 rounded-xl bg-white border border-[#E5E2DC] space-y-4"
            >
              <h2 className="text-lg font-semibold">Storefront CMS, Shipping & Payments</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                <div>
                  <label className="font-medium text-[#52525B] block mb-1">Hero Headline</label>
                  <input
                    value={settings.hero_headline}
                    onChange={(e) => setSettings({ ...settings, hero_headline: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg border border-[#D4CFC5]"
                  />
                </div>
                <div>
                  <label className="font-medium text-[#52525B] block mb-1">Top Promo Banner</label>
                  <input
                    value={settings.promo_banner}
                    onChange={(e) => setSettings({ ...settings, promo_banner: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg border border-[#D4CFC5]"
                  />
                </div>
                <div>
                  <label className="font-medium text-[#52525B] block mb-1">Free Shipping Threshold (PKR)</label>
                  <input
                    type="number"
                    value={settings.free_shipping_threshold_pkr}
                    onChange={(e) =>
                      setSettings({ ...settings, free_shipping_threshold_pkr: Number(e.target.value) })
                    }
                    className="w-full px-3 py-2 font-mono rounded-lg border border-[#D4CFC5]"
                  />
                </div>
                <div>
                  <label className="font-medium text-[#52525B] block mb-1">Standard Nationwide Shipping (PKR)</label>
                  <input
                    type="number"
                    value={settings.shipping_other_pkr}
                    onChange={(e) =>
                      setSettings({ ...settings, shipping_other_pkr: Number(e.target.value) })
                    }
                    className="w-full px-3 py-2 font-mono rounded-lg border border-[#D4CFC5]"
                  />
                </div>
              </div>
              <div className="text-xs">
                <label className="font-medium text-[#52525B] block mb-1">Bank Transfer Instructions</label>
                <input
                  value={settings.bank_transfer_instructions}
                  onChange={(e) => setSettings({ ...settings, bank_transfer_instructions: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-[#D4CFC5]"
                />
              </div>
              <button
                type="submit"
                className="px-5 py-2.5 rounded-lg bg-[#14233C] text-white text-xs font-medium"
              >
                Save Store Settings
              </button>
            </form>

            {user?.role === 'admin' && (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="p-5 rounded-xl bg-white border border-[#E5E2DC] space-y-4">
                  <div className="flex items-center gap-2 text-sm font-semibold">
                    <Users className="w-4 h-4 text-[#14233C]" />
                    Staff & Role Access Control
                  </div>
                  <form
                    onSubmit={async (e) => {
                      e.preventDefault();
                      try {
                        await apiRequest('/admin/staff', {
                          method: 'POST',
                          body: JSON.stringify({
                            name: staffName,
                            email: staffEmail,
                            password: staffPassword,
                            role: staffRole,
                          }),
                        });
                        setStaffName('');
                        setStaffEmail('');
                        setStaffPassword('');
                        notify('Staff account created.');
                        await loadAdminData();
                      } catch (err) {
                        notify(err instanceof Error ? err.message : 'Unable to create staff.');
                      }
                    }}
                    className="grid grid-cols-2 gap-2.5 text-xs"
                  >
                    <input
                      required
                      value={staffName}
                      onChange={(e) => setStaffName(e.target.value)}
                      placeholder="Staff Name"
                      className="px-3 py-2 rounded-lg border border-[#D4CFC5]"
                    />
                    <input
                      required
                      type="email"
                      value={staffEmail}
                      onChange={(e) => setStaffEmail(e.target.value)}
                      placeholder="Staff Email"
                      className="px-3 py-2 rounded-lg border border-[#D4CFC5]"
                    />
                    <input
                      required
                      type="password"
                      minLength={6}
                      value={staffPassword}
                      onChange={(e) => setStaffPassword(e.target.value)}
                      placeholder="Password (6+ chars)"
                      className="px-3 py-2 rounded-lg border border-[#D4CFC5]"
                    />
                    <select
                      value={staffRole}
                      onChange={(e) => setStaffRole(e.target.value as UserRole)}
                      className="px-3 py-2 rounded-lg border border-[#D4CFC5]"
                    >
                      <option value="manager">Store Manager</option>
                      <option value="editor">Content / Product Editor</option>
                      <option value="order_staff">Order Staff</option>
                    </select>
                    <button
                      type="submit"
                      className="col-span-2 py-2 rounded-lg bg-[#14233C] text-white font-medium"
                    >
                      Create Staff Account
                    </button>
                  </form>

                  <div className="divide-y divide-[#F4F2EE] text-xs">
                    {staffList.map((s) => (
                      <div key={s.id} className="py-2 flex items-center justify-between">
                        <div>
                          <div className="font-medium">{s.name}</div>
                          <div className="text-[#52525B]">{s.email} · {s.role}</div>
                        </div>
                        <span className="font-mono text-[#14233C]">{s.status}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="p-5 rounded-xl bg-white border border-[#E5E2DC] space-y-3">
                  <div className="text-sm font-semibold">Admin Audit Log</div>
                  <div className="max-h-72 overflow-y-auto divide-y divide-[#F4F2EE] text-xs">
                    {auditLogs.map((log) => (
                      <div key={log.id} className="py-2">
                        <div className="flex justify-between font-mono text-[11px] text-[#71717A]">
                          <span>{log.action} · {log.target}</span>
                          <span>{log.staff_name}</span>
                        </div>
                        <p className="text-[#3F3F46] mt-0.5">{log.details}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
}
