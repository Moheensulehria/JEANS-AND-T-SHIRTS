import { useEffect, useState } from 'react';
import { LogOut, MapPin, ShieldCheck, Trash2, User, X } from 'lucide-react';
import type { CustomerAddress, Order, Product, UserProfile } from '../types.ts';
import { apiRequest, formatPkr, getPrimaryImage, setAuthToken } from '../lib/api.ts';
import { ResilientImage } from './ResilientImage.tsx';

interface AccountModalProps {
  open: boolean;
  user: UserProfile | null;
  allProducts: Product[];
  wishlistedIds: number[];
  initialMode?: 'customer' | 'admin_claim';
  onClose: () => void;
  onAuthSuccess: (user: UserProfile, token: string) => void;
  onLogout: () => void;
  onSelectProduct: (p: Product) => void;
  onTrackOrder: (order: Order) => void;
  onOpenAdmin: () => void;
}

export function AccountModal({
  open,
  user,
  allProducts,
  wishlistedIds,
  initialMode = 'customer',
  onClose,
  onAuthSuccess,
  onLogout,
  onSelectProduct,
  onTrackOrder,
  onOpenAdmin,
}: AccountModalProps) {
  const [authTab, setAuthTab] = useState<'login' | 'register' | 'claim_admin'>('login');
  const [hasAdmin, setHasAdmin] = useState(true);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const [profileTab, setProfileTab] = useState<'orders' | 'addresses' | 'wishlist'>('orders');
  const [orders, setOrders] = useState<Order[]>([]);
  const [addresses, setAddresses] = useState<CustomerAddress[]>([]);
  const [addrRecipient, setAddrRecipient] = useState('');
  const [addrPhone, setAddrPhone] = useState('');
  const [addrCity, setAddrCity] = useState('Lahore');
  const [addrArea, setAddrArea] = useState('');
  const [addrLine, setAddrLine] = useState('');

  useEffect(() => {
    if (!open) return;
    setError('');
    apiRequest<{ hasAdmin: boolean }>('/auth/admin-status')
      .then((res) => {
        setHasAdmin(res.hasAdmin);
        if (!res.hasAdmin && initialMode === 'admin_claim') {
          setAuthTab('claim_admin');
        }
      })
      .catch(() => {});
  }, [open, initialMode]);

  useEffect(() => {
    if (!open || !user) return;
    apiRequest<{ orders: Order[] }>('/account/orders')
      .then((r) => setOrders(r.orders || []))
      .catch(() => {});
    apiRequest<{ addresses: CustomerAddress[] }>('/account/addresses')
      .then((r) => setAddresses(r.addresses || []))
      .catch(() => {});
  }, [open, user]);

  if (!open) return null;

  async function handleAuthSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const endpoint =
        authTab === 'claim_admin'
          ? '/auth/claim-admin'
          : authTab === 'register'
            ? '/auth/register'
            : '/auth/login';
      const res = await apiRequest<{ token: string; user: UserProfile }>(endpoint, {
        method: 'POST',
        body: JSON.stringify({ name, email, phone, password }),
      });
      setAuthToken(res.token);
      onAuthSuccess(res.user, res.token);
      setPassword('');
      if (authTab === 'claim_admin' || res.user.role !== 'customer') {
        onClose();
        onOpenAdmin();
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Authentication failed.');
    } finally {
      setLoading(false);
    }
  }

  async function handleAddAddress(e: React.FormEvent) {
    e.preventDefault();
    try {
      await apiRequest('/account/addresses', {
        method: 'POST',
        body: JSON.stringify({
          recipient: addrRecipient,
          phone: addrPhone,
          city: addrCity,
          area: addrArea,
          address: addrLine,
          isDefault: addresses.length === 0,
        }),
      });
      setAddrRecipient('');
      setAddrPhone('');
      setAddrArea('');
      setAddrLine('');
      const r = await apiRequest<{ addresses: CustomerAddress[] }>('/account/addresses');
      setAddresses(r.addresses || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to save address.');
    }
  }

  async function handleDeleteAddress(id: number) {
    await apiRequest(`/account/addresses/${id}`, { method: 'DELETE' });
    setAddresses((prev) => prev.filter((a) => a.id !== id));
  }

  const wishlistedProducts = allProducts.filter((p) => wishlistedIds.includes(p.id));

  return (
    <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-[#F9F8F6] text-[#18181B] w-full max-w-2xl rounded-xl border border-[#E5E2DC] shadow-2xl max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between px-6 py-4 bg-white border-b border-[#E5E2DC]">
          <div className="flex items-center gap-2">
            <User className="w-4 h-4 text-[#14233C]" />
            <h2 className="text-base font-semibold">
              {user ? `${user.name} · ${user.role.replace('_', ' ')}` : 'Account & Atelier Portal'}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-lg text-[#52525B] hover:bg-[#EFECE6]"
            aria-label="Close account modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6">
          {!user ? (
            <div className="space-y-5">
              <div className="flex items-center gap-1 p-1 bg-[#EFECE6] rounded-lg w-fit">
                <button
                  type="button"
                  onClick={() => {
                    setAuthTab('login');
                    setError('');
                  }}
                  className={`px-3.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                    authTab === 'login' ? 'bg-white text-[#18181B] shadow-xs' : 'text-[#52525B]'
                  }`}
                >
                  Sign In
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setAuthTab('register');
                    setError('');
                  }}
                  className={`px-3.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                    authTab === 'register' ? 'bg-white text-[#18181B] shadow-xs' : 'text-[#52525B]'
                  }`}
                >
                  Create Customer Account
                </button>
                {!hasAdmin && (
                  <button
                    type="button"
                    onClick={() => {
                      setAuthTab('claim_admin');
                      setError('');
                    }}
                    className={`px-3.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                      authTab === 'claim_admin' ? 'bg-[#14233C] text-white shadow-xs' : 'text-[#14233C]'
                    }`}
                  >
                    Claim Store Admin
                  </button>
                )}
              </div>

              {authTab === 'claim_admin' && !hasAdmin && (
                <div className="p-4 rounded-lg bg-[#EFECE6] border border-[#D4CFC5] text-xs text-[#3F3F46] flex items-start gap-2.5">
                  <ShieldCheck className="w-4 h-4 text-[#14233C] shrink-0 mt-0.5" />
                  <div>
                    <span className="font-semibold text-[#18181B] block">First-Run Store Owner Setup</span>
                    No Store Admin account has been claimed yet. Choose your admin email and password below to initialize full catalogue, stock, photo, and order control.
                  </div>
                </div>
              )}

              <form onSubmit={handleAuthSubmit} className="space-y-3.5">
                {(authTab === 'register' || authTab === 'claim_admin') && (
                  <div>
                    <label className="text-xs font-medium text-[#52525B] block mb-1">Full Name</label>
                    <input
                      required
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder={authTab === 'claim_admin' ? 'Store Owner' : 'Ayesha Khan'}
                      className="w-full px-3 py-2.5 text-sm rounded-lg border border-[#D4CFC5] bg-white focus:outline-none focus:border-[#14233C]"
                    />
                  </div>
                )}

                <div>
                  <label className="text-xs font-medium text-[#52525B] block mb-1">Email Address</label>
                  <input
                    required
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="w-full px-3 py-2.5 text-sm rounded-lg border border-[#D4CFC5] bg-white focus:outline-none focus:border-[#14233C]"
                  />
                </div>

                {authTab === 'register' && (
                  <div>
                    <label className="text-xs font-medium text-[#52525B] block mb-1">Mobile Number</label>
                    <input
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="0300-1234567"
                      className="w-full px-3 py-2.5 text-sm rounded-lg border border-[#D4CFC5] bg-white focus:outline-none focus:border-[#14233C]"
                    />
                  </div>
                )}

                <div>
                  <label className="text-xs font-medium text-[#52525B] block mb-1">Password</label>
                  <input
                    required
                    type="password"
                    minLength={6}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="At least 6 characters"
                    className="w-full px-3 py-2.5 text-sm rounded-lg border border-[#D4CFC5] bg-white focus:outline-none focus:border-[#14233C]"
                  />
                </div>

                {error && (
                  <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-xs text-red-700">
                    {error}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-3 rounded-lg bg-[#14233C] text-white text-sm font-medium hover:bg-[#1D3254] disabled:opacity-60 transition-colors"
                >
                  {loading
                    ? 'Please wait...'
                    : authTab === 'claim_admin'
                      ? 'Initialize Store Admin & Open Portal'
                      : authTab === 'register'
                        ? 'Create Account'
                        : 'Sign In'}
                </button>
              </form>
            </div>
          ) : (
            <div className="space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-3 p-4 rounded-xl bg-white border border-[#E5E2DC]">
                <div>
                  <div className="text-sm font-semibold">{user.name}</div>
                  <div className="text-xs text-[#52525B]">{user.email}</div>
                </div>
                <div className="flex items-center gap-2">
                  {user.role !== 'customer' && (
                    <button
                      type="button"
                      onClick={() => {
                        onClose();
                        onOpenAdmin();
                      }}
                      className="px-3.5 py-2 rounded-lg bg-[#14233C] text-white text-xs font-medium hover:bg-[#1D3254]"
                    >
                      Open Admin Portal
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={onLogout}
                    className="px-3 py-2 rounded-lg border border-[#D4CFC5] text-xs font-medium hover:bg-[#EFECE6] flex items-center gap-1.5"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                    Sign Out
                  </button>
                </div>
              </div>

              <div className="flex items-center gap-1 p-1 bg-[#EFECE6] rounded-lg w-fit">
                {(['orders', 'addresses', 'wishlist'] as const).map((tab) => (
                  <button
                    key={tab}
                    type="button"
                    onClick={() => setProfileTab(tab)}
                    className={`px-3.5 py-1.5 text-xs font-medium rounded-md capitalize transition-colors ${
                      profileTab === tab ? 'bg-white text-[#18181B]' : 'text-[#52525B]'
                    }`}
                  >
                    {tab === 'orders'
                      ? `Orders (${orders.length})`
                      : tab === 'addresses'
                        ? `Addresses (${addresses.length})`
                        : `Wishlist (${wishlistedProducts.length})`}
                  </button>
                ))}
              </div>

              {profileTab === 'orders' && (
                <div className="space-y-3">
                  {orders.length === 0 ? (
                    <p className="text-sm text-[#52525B]">You have not placed any orders under this account yet.</p>
                  ) : (
                    orders.map((o) => (
                      <div key={o.id} className="p-4 rounded-lg bg-white border border-[#E5E2DC] flex items-center justify-between gap-4">
                        <div>
                          <div className="text-xs font-mono font-semibold text-[#14233C]">{o.order_number}</div>
                          <div className="text-sm font-medium mt-0.5">
                            {o.order_status} · {formatPkr(o.total_pkr)}
                          </div>
                          <div className="text-xs text-[#52525B] mt-0.5">
                            {new Date(o.created_at).toLocaleDateString()} · {o.payment_method}
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            onClose();
                            onTrackOrder(o);
                          }}
                          className="px-3 py-1.5 rounded-lg border border-[#D4CFC5] text-xs font-medium hover:border-[#14233C]"
                        >
                          View Details
                        </button>
                      </div>
                    ))
                  )}
                </div>
              )}

              {profileTab === 'addresses' && (
                <div className="space-y-4">
                  {addresses.map((a) => (
                    <div key={a.id} className="p-4 rounded-lg bg-white border border-[#E5E2DC] flex items-start justify-between">
                      <div className="text-xs space-y-1">
                        <div className="font-semibold text-sm flex items-center gap-1.5">
                          <MapPin className="w-3.5 h-3.5 text-[#14233C]" />
                          {a.recipient} {a.is_default === 1 && <span className="text-[#A37E3B]">· Default</span>}
                        </div>
                        <p className="text-[#52525B]">{a.address}, {a.area}, {a.city}</p>
                        <p className="font-mono text-[#52525B]">{a.phone}</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleDeleteAddress(a.id)}
                        className="p-1.5 text-[#71717A] hover:text-red-600"
                        aria-label="Delete address"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))}

                  <form onSubmit={handleAddAddress} className="p-4 rounded-lg bg-white border border-[#E5E2DC] space-y-3">
                    <div className="text-xs font-semibold">Add Delivery Address</div>
                    <div className="grid grid-cols-2 gap-2.5">
                      <input
                        required
                        value={addrRecipient}
                        onChange={(e) => setAddrRecipient(e.target.value)}
                        placeholder="Recipient Name"
                        className="px-3 py-2 text-xs rounded border border-[#D4CFC5]"
                      />
                      <input
                        required
                        value={addrPhone}
                        onChange={(e) => setAddrPhone(e.target.value)}
                        placeholder="Mobile Number"
                        className="px-3 py-2 text-xs rounded border border-[#D4CFC5]"
                      />
                      <input
                        required
                        value={addrCity}
                        onChange={(e) => setAddrCity(e.target.value)}
                        placeholder="City"
                        className="px-3 py-2 text-xs rounded border border-[#D4CFC5]"
                      />
                      <input
                        required
                        value={addrArea}
                        onChange={(e) => setAddrArea(e.target.value)}
                        placeholder="Area / Sector"
                        className="px-3 py-2 text-xs rounded border border-[#D4CFC5]"
                      />
                    </div>
                    <input
                      required
                      value={addrLine}
                      onChange={(e) => setAddrLine(e.target.value)}
                      placeholder="House / Street Address"
                      className="w-full px-3 py-2 text-xs rounded border border-[#D4CFC5]"
                    />
                    <button
                      type="submit"
                      className="px-4 py-2 rounded-lg bg-[#14233C] text-white text-xs font-medium"
                    >
                      Save Address
                    </button>
                  </form>
                </div>
              )}

              {profileTab === 'wishlist' && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {wishlistedProducts.length === 0 ? (
                    <p className="text-sm text-[#52525B] col-span-2">No saved garments in your wishlist yet.</p>
                  ) : (
                    wishlistedProducts.map((p) => (
                      <button
                        key={p.id}
                        type="button"
                        onClick={() => {
                          onClose();
                          onSelectProduct(p);
                        }}
                        className="flex items-center gap-3 p-3 rounded-lg bg-white border border-[#E5E2DC] hover:border-[#14233C] text-left"
                      >
                        <div className="w-16 aspect-[4/3] rounded bg-[#EFECE6] overflow-hidden shrink-0">
                          <ResilientImage src={getPrimaryImage(p.images)} alt={p.name} className="w-full h-full object-cover" />
                        </div>
                        <div className="min-w-0">
                          <div className="text-sm font-medium truncate">{p.name}</div>
                          <div className="text-xs font-mono text-[#14233C] mt-0.5">
                            {formatPkr(p.sale_price_pkr ?? p.price_pkr)}
                          </div>
                        </div>
                      </button>
                    ))
                  )}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
