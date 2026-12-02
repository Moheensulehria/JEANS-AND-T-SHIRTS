import { useCallback, useEffect, useMemo, useState } from 'react';
import { ArrowRight, Heart, Search, ShoppingBag, SlidersHorizontal, User, X } from 'lucide-react';
import type {
  CartItem,
  Category,
  Order,
  Product,
  ProductVariant,
  StoreSettings,
  UserProfile,
} from './types.ts';
import { apiRequest, formatPkr, getPrimaryImage, setAuthToken } from './lib/api.ts';
import { ResilientImage } from './components/ResilientImage.tsx';
import { ProductDetailModal } from './components/ProductDetailModal.tsx';
import { CartDrawer } from './components/CartDrawer.tsx';
import { TrackOrderView } from './components/TrackOrderView.tsx';
import { AccountModal } from './components/AccountModal.tsx';
import { AdminPortal } from './components/AdminPortal.tsx';
import { InfoPagesModal, type InfoModalType } from './components/InfoPagesModal.tsx';

type ActiveView = 'storefront' | 'track' | 'admin';

export default function App() {
  const [view, setView] = useState<ActiveView>('storefront');
  const [settings, setSettings] = useState<StoreSettings | null>(null);
  const [categories, setCategories] = useState<Category[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [promoVisible, setPromoVisible] = useState(true);

  // Filters & Discovery
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [selectedSize, setSelectedSize] = useState<string>('all');
  const [selectedFit, setSelectedFit] = useState<string>('all');
  const [inStockOnly, setInStockOnly] = useState(false);
  const [sortBy, setSortBy] = useState<'featured' | 'newest' | 'price_asc' | 'price_desc'>('featured');

  // Interactive Modals / Drawers
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [cartOpen, setCartOpen] = useState(false);
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [user, setUser] = useState<UserProfile | null>(null);
  const [wishlistedIds, setWishlistedIds] = useState<number[]>([]);
  const [accountOpen, setAccountOpen] = useState(false);
  const [accountMode, setAccountMode] = useState<'customer' | 'admin_claim'>('customer');
  const [trackedOrder, setTrackedOrder] = useState<Order | null>(null);
  const [infoPage, setInfoPage] = useState<InfoModalType>(null);

  const loadBootstrap = useCallback(async () => {
    try {
      const data = await apiRequest<{
        settings: StoreSettings;
        categories: Category[];
        products: Product[];
      }>('/storefront/bootstrap');
      setSettings(data.settings);
      setCategories(data.categories);
      setProducts(data.products);
    } catch {
      // keep existing state on transient failure
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadBootstrap();
  }, [loadBootstrap]);

  useEffect(() => {
    if (!user) {
      setWishlistedIds([]);
      return;
    }
    apiRequest<{ productIds: number[] }>('/account/wishlist')
      .then((res) => setWishlistedIds(res.productIds || []))
      .catch(() => {});
  }, [user]);

  const availableSizes = useMemo(() => {
    const s = new Set<string>();
    products.forEach((p) => p.variants.forEach((v) => s.add(v.size)));
    return Array.from(s);
  }, [products]);

  const availableFits = useMemo(() => {
    const f = new Set<string>();
    products.forEach((p) => {
      if (p.fit) f.add(p.fit);
    });
    return Array.from(f);
  }, [products]);

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = products.filter((p) => {
      if (selectedCategory !== 'all' && p.category_slug !== selectedCategory) return false;
      if (selectedFit !== 'all' && p.fit !== selectedFit) return false;
      if (selectedSize !== 'all' && !p.variants.some((v) => v.size === selectedSize && v.stock_qty > 0)) {
        return false;
      }
      if (inStockOnly && !p.variants.some((v) => v.stock_qty > 0)) return false;
      if (q) {
        const hay = `${p.name} ${p.sku} ${p.category_name || ''} ${p.collection_name} ${p.fit} ${p.short_description}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    if (sortBy === 'price_asc') {
      return [...list].sort((a, b) => (a.sale_price_pkr ?? a.price_pkr) - (b.sale_price_pkr ?? b.price_pkr));
    }
    if (sortBy === 'price_desc') {
      return [...list].sort((a, b) => (b.sale_price_pkr ?? b.price_pkr) - (a.sale_price_pkr ?? a.price_pkr));
    }
    if (sortBy === 'newest') {
      return [...list].sort((a, b) => b.id - a.id);
    }
    return [...list].sort((a, b) => b.featured - a.featured || b.best_seller - a.best_seller);
  }, [products, searchQuery, selectedCategory, selectedFit, selectedSize, inStockOnly, sortBy]);

  const hasActiveFilters =
    searchQuery.trim() !== '' ||
    selectedCategory !== 'all' ||
    selectedSize !== 'all' ||
    selectedFit !== 'all' ||
    inStockOnly;

  function clearFilters() {
    setSearchQuery('');
    setSelectedCategory('all');
    setSelectedSize('all');
    setSelectedFit('all');
    setInStockOnly(false);
    setSortBy('featured');
  }

  function handleAddToCart(product: Product, variant: ProductVariant, quantity: number) {
    const unitPricePkr = variant.price_override_pkr ?? product.sale_price_pkr ?? product.price_pkr;
    const imageUrl = getPrimaryImage(product.images);
    setCartItems((prev) => {
      const existing = prev.find((i) => i.variantId === variant.id);
      if (existing) {
        return prev.map((i) =>
          i.variantId === variant.id
            ? { ...i, quantity: Math.min(variant.stock_qty, i.quantity + quantity) }
            : i
        );
      }
      return [
        ...prev,
        {
          productId: product.id,
          variantId: variant.id,
          productName: product.name,
          slug: product.slug,
          sku: variant.sku,
          size: variant.size,
          color: variant.color,
          unitPricePkr,
          quantity,
          maxStock: variant.stock_qty,
          imageUrl,
        },
      ];
    });
    setCartOpen(true);
  }

  async function handleToggleWishlist(productId: number) {
    if (!user) {
      setAccountMode('customer');
      setAccountOpen(true);
      return;
    }
    const res = await apiRequest<{ wishlisted: boolean }>(`/account/wishlist/${productId}`, {
      method: 'POST',
    });
    setWishlistedIds((prev) =>
      res.wishlisted ? [...prev, productId] : prev.filter((id) => id !== productId)
    );
  }

  async function handleLogout() {
    await apiRequest('/auth/logout', { method: 'POST' }).catch(() => {});
    setAuthToken(null);
    setUser(null);
    if (view === 'admin') setView('storefront');
  }

  function jumpToCategory(slug: string) {
    setView('storefront');
    setSelectedCategory(slug);
    setTimeout(() => {
      document.getElementById('catalogue-section')?.scrollIntoView({ behavior: 'smooth' });
    }, 50);
  }

  const totalCartCount = cartItems.reduce((sum, i) => sum + i.quantity, 0);

  if (view === 'admin') {
    return (
      <AdminPortal
        user={user}
        onAuthSuccess={(u) => setUser(u)}
        onExitAdmin={() => setView('storefront')}
        onStorefrontRefresh={loadBootstrap}
      />
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#F9F8F6] text-[#18181B]">
      {/* Slim Dismissible Top Announcement (<= 40px) */}
      {promoVisible && settings?.promo_banner && (
        <div className="bg-[#14233C] text-white h-9 px-4 flex items-center justify-center relative text-xs tracking-wide no-print">
          <span className="truncate pr-6">{settings.promo_banner}</span>
          <button
            type="button"
            onClick={() => setPromoVisible(false)}
            className="absolute right-3 p-1 text-white/75 hover:text-white"
            aria-label="Dismiss announcement"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* 3-Zone Top Bar Contract */}
      <header className="sticky top-0 z-30 bg-[#F9F8F6]/95 backdrop-blur-sm border-b border-[#E5E2DC] no-print">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Single-line Brand Wordmark */}
          <button
            type="button"
            onClick={() => {
              setView('storefront');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className="text-lg sm:text-xl font-semibold tracking-tight text-[#14233C] font-editorial whitespace-nowrap shrink-0 text-left"
          >
            FBM Denim Atelier
          </button>

          {/* Zone 2: 5 Concise Nav Links */}
          <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-[#52525B]">
            <button
              type="button"
              onClick={() => jumpToCategory('all')}
              className="hover:text-[#14233C] transition-colors whitespace-nowrap shrink-0"
            >
              Shop
            </button>
            <button
              type="button"
              onClick={() => jumpToCategory('denim-jeans')}
              className="hover:text-[#14233C] transition-colors whitespace-nowrap shrink-0"
            >
              Jeans
            </button>
            <button
              type="button"
              onClick={() => jumpToCategory('t-shirts')}
              className="hover:text-[#14233C] transition-colors whitespace-nowrap shrink-0"
            >
              T-Shirts
            </button>
            <button
              type="button"
              onClick={() => setView('track')}
              className={`hover:text-[#14233C] transition-colors whitespace-nowrap shrink-0 ${
                view === 'track' ? 'text-[#14233C] underline underline-offset-4' : ''
              }`}
            >
              Track Order
            </button>
            <button
              type="button"
              onClick={() => setView('admin')}
              className="hover:text-[#14233C] transition-colors whitespace-nowrap shrink-0"
            >
              Admin
            </button>
          </nav>

          {/* Zone 3: 1 Primary Bag Action */}
          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => setCartOpen(true)}
              className="px-4 py-2 rounded-lg bg-[#14233C] text-white text-xs font-medium hover:bg-[#1D3254] transition-colors flex items-center gap-2 whitespace-nowrap shrink-0"
            >
              <ShoppingBag className="w-3.5 h-3.5" />
              <span className="tabular-nums">Bag ({totalCartCount})</span>
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Compact Navigation Row */}
      <div className="md:hidden border-b border-[#E5E2DC] bg-[#F9F8F6] px-4 py-2 flex items-center gap-4 overflow-x-auto text-xs font-medium text-[#52525B] no-print">
        <button type="button" onClick={() => jumpToCategory('all')} className="whitespace-nowrap shrink-0">
          Shop
        </button>
        <button type="button" onClick={() => jumpToCategory('denim-jeans')} className="whitespace-nowrap shrink-0">
          Jeans
        </button>
        <button type="button" onClick={() => jumpToCategory('t-shirts')} className="whitespace-nowrap shrink-0">
          T-Shirts
        </button>
        <button type="button" onClick={() => setView('track')} className="whitespace-nowrap shrink-0">
          Track Order
        </button>
        <button type="button" onClick={() => setView('admin')} className="whitespace-nowrap shrink-0 text-[#14233C]">
          Admin
        </button>
      </div>

      {view === 'track' ? (
        <main className="flex-1">
          <TrackOrderView initialOrder={trackedOrder} />
        </main>
      ) : (
        <main className="flex-1">
          {/* Section 1: Editorial Split Hero */}
          <section className="max-w-7xl mx-auto px-6 py-10 lg:py-14">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch">
              <div className="lg:col-span-5 flex flex-col justify-between py-2 space-y-6">
                <div className="space-y-4">
                  <div className="text-xs text-[#52525B] tracking-wide">
                    Pakistan Atelier · Raw Selvedge &amp; 280gsm Cotton
                  </div>
                  <h1 className="text-4xl sm:text-5xl font-semibold text-[#18181B] leading-[1.1] tracking-tight text-balance">
                    {settings?.hero_headline || 'Selvedge craft, cut for daily wear'}
                  </h1>
                  <p className="text-base text-[#52525B] leading-relaxed max-w-lg">
                    {settings?.hero_subheadline ||
                      'Small-batch 14oz raw denim, washed archive jeans, and heavyweight organic cotton tees tailored in Pakistan with nationwide Cash on Delivery.'}
                  </p>
                </div>

                <div className="space-y-4">
                  <div className="flex flex-wrap items-center gap-3">
                    <button
                      type="button"
                      onClick={() =>
                        document.getElementById('catalogue-section')?.scrollIntoView({ behavior: 'smooth' })
                      }
                      className="px-6 py-3 rounded-lg bg-[#14233C] text-white text-sm font-medium hover:bg-[#1D3254] transition-colors inline-flex items-center gap-2 whitespace-nowrap"
                    >
                      Explore Collection
                      <ArrowRight className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setAccountMode('customer');
                        setAccountOpen(true);
                      }}
                      className="px-5 py-3 rounded-lg border border-[#D4CFC5] bg-white text-sm font-medium text-[#18181B] hover:border-[#14233C] transition-colors inline-flex items-center gap-2 whitespace-nowrap"
                    >
                      <User className="w-4 h-4" />
                      {user ? user.name : 'Account / Sign In'}
                    </button>
                  </div>

                  <div className="pt-4 border-t border-[#E5E2DC] flex flex-wrap items-center gap-x-5 gap-y-1 text-xs text-[#52525B]">
                    <span>Cash on Delivery</span>
                    <span aria-hidden="true">·</span>
                    <span>JazzCash / Easypaisa / Bank IBAN</span>
                    <span aria-hidden="true">·</span>
                    <span>14-Day Size Exchange</span>
                  </div>
                </div>
              </div>

              <div className="lg:col-span-7">
                <div className="aspect-[16/9] lg:h-full rounded-xl overflow-hidden border border-[#E5E2DC] bg-[#EFECE6]">
                  <ResilientImage
                    src={
                      settings?.hero_image ||
                      '/src/assets/images/hero_fbm_atelier_1795963014691.jpg'
                    }
                    alt="FBM Denim Atelier raw indigo selvedge jeans and heavyweight cotton t-shirts"
                    className="w-full h-full object-cover"
                  />
                </div>
              </div>
            </div>
          </section>

          {/* Section 2: Catalogue & Discovery */}
          <section id="catalogue-section" className="max-w-7xl mx-auto px-6 py-10 border-t border-[#E5E2DC] space-y-8">
            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
              <div>
                <div className="text-xs text-[#52525B] tracking-wide mb-1">Seasonal Collection</div>
                <h2 className="text-2xl sm:text-3xl font-semibold text-[#18181B]">
                  Denim, T-Shirts &amp; Outerwear
                </h2>
              </div>

              {/* Search & Sort Controls */}
              <div className="flex flex-wrap items-center gap-3">
                <div className="relative flex-1 sm:w-64">
                  <Search className="w-4 h-4 text-[#71717A] absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="search"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search jeans, tee, SKU..."
                    className="w-full pl-9 pr-3 py-2 text-sm rounded-lg border border-[#D4CFC5] bg-white focus:outline-none focus:border-[#14233C]"
                  />
                </div>

                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
                  className="px-3 py-2 text-sm rounded-lg border border-[#D4CFC5] bg-white focus:outline-none focus:border-[#14233C]"
                  aria-label="Sort products"
                >
                  <option value="featured">Sort: Featured</option>
                  <option value="newest">Sort: Newest</option>
                  <option value="price_asc">Price: Low to High</option>
                  <option value="price_desc">Price: High to Low</option>
                </select>
              </div>
            </div>

            {/* Category & Variant Filter Bar */}
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-1.5 p-1 bg-[#EFECE6] rounded-lg overflow-x-auto max-w-full">
                <button
                  type="button"
                  onClick={() => setSelectedCategory('all')}
                  className={`px-3.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                    selectedCategory === 'all'
                      ? 'bg-white text-[#18181B] shadow-xs'
                      : 'text-[#52525B] hover:text-[#18181B]'
                  }`}
                >
                  All Pieces
                </button>
                {categories.map((cat) => (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setSelectedCategory(cat.slug)}
                    className={`px-3.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                      selectedCategory === cat.slug
                        ? 'bg-white text-[#18181B] shadow-xs'
                        : 'text-[#52525B] hover:text-[#18181B]'
                    }`}
                  >
                    {cat.name}
                  </button>
                ))}
              </div>

              <div className="flex flex-wrap items-center gap-2 text-xs">
                <SlidersHorizontal className="w-3.5 h-3.5 text-[#52525B]" />
                <select
                  value={selectedSize}
                  onChange={(e) => setSelectedSize(e.target.value)}
                  className="px-2.5 py-1.5 rounded-md border border-[#D4CFC5] bg-white"
                  aria-label="Filter by size"
                >
                  <option value="all">All Sizes</option>
                  {availableSizes.map((sz) => (
                    <option key={sz} value={sz}>
                      Size {sz}
                    </option>
                  ))}
                </select>

                <select
                  value={selectedFit}
                  onChange={(e) => setSelectedFit(e.target.value)}
                  className="px-2.5 py-1.5 rounded-md border border-[#D4CFC5] bg-white"
                  aria-label="Filter by fit"
                >
                  <option value="all">All Fits</option>
                  {availableFits.map((ft) => (
                    <option key={ft} value={ft}>
                      {ft}
                    </option>
                  ))}
                </select>

                <label className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-md border border-[#D4CFC5] bg-white cursor-pointer">
                  <input
                    type="checkbox"
                    checked={inStockOnly}
                    onChange={(e) => setInStockOnly(e.target.checked)}
                  />
                  <span>In Stock Only</span>
                </label>

                {hasActiveFilters && (
                  <button
                    type="button"
                    onClick={clearFilters}
                    className="text-[#14233C] font-medium underline ml-1"
                  >
                    Clear All
                  </button>
                )}
              </div>
            </div>

            {/* 3-Column Product Grid */}
            {loading ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="aspect-[4/3] rounded-xl bg-[#EFECE6] animate-pulse" />
                ))}
              </div>
            ) : filteredProducts.length === 0 ? (
              <div className="p-12 rounded-xl bg-white border border-[#E5E2DC] text-center space-y-3">
                <p className="text-base font-medium text-[#18181B]">No matching garments found</p>
                <p className="text-sm text-[#52525B]">
                  Adjust your size, fit, or category filter to inspect available atelier pieces.
                </p>
                <button
                  type="button"
                  onClick={clearFilters}
                  className="px-4 py-2 rounded-lg bg-[#14233C] text-white text-xs font-medium"
                >
                  Reset Filters
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
                {filteredProducts.map((product) => {
                  const totalStock = product.variants.reduce((sum, v) => sum + v.stock_qty, 0);
                  const displayPrice = product.sale_price_pkr ?? product.price_pkr;
                  const onSale = product.sale_price_pkr !== null && product.sale_price_pkr < product.price_pkr;
                  const primaryImg = getPrimaryImage(product.images);
                  const wishlisted = wishlistedIds.includes(product.id);

                  return (
                    <article
                      key={product.id}
                      className="group bg-white rounded-xl border border-[#E5E2DC] overflow-hidden flex flex-col transition-transform duration-200 hover:-translate-y-0.5 hover:shadow-md"
                    >
                      <div className="relative aspect-[4/3] bg-[#EFECE6] overflow-hidden">
                        <button
                          type="button"
                          onClick={() => setSelectedProduct(product)}
                          className="w-full h-full block text-left"
                        >
                          <ResilientImage
                            src={primaryImg}
                            alt={product.name}
                            label={product.name}
                            className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                          />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleToggleWishlist(product.id)}
                          className={`absolute top-3 right-3 p-2 rounded-full border transition-colors ${
                            wishlisted
                              ? 'bg-[#14233C] border-[#14233C] text-white'
                              : 'bg-white/90 border-[#E5E2DC] text-[#18181B] hover:bg-white'
                          }`}
                          aria-label={wishlisted ? 'Remove from wishlist' : 'Save to wishlist'}
                        >
                          <Heart className={`w-3.5 h-3.5 ${wishlisted ? 'fill-current' : ''}`} />
                        </button>
                      </div>

                      <div className="p-5 flex-1 flex flex-col justify-between space-y-3">
                        <div>
                          <div className="flex items-center justify-between gap-2 text-xs text-[#52525B]">
                            <span className="truncate">
                              {product.category_name} · {product.fit}
                            </span>
                            <span className="shrink-0 font-mono text-[11px]">
                              {totalStock > 0 ? `${totalStock} in stock` : 'Out of stock'}
                            </span>
                          </div>
                          <button
                            type="button"
                            onClick={() => setSelectedProduct(product)}
                            className="mt-1.5 text-left text-base font-semibold text-[#18181B] hover:text-[#14233C] transition-colors block"
                          >
                            {product.name}
                          </button>
                          <p className="mt-1 text-xs text-[#52525B] line-clamp-2">
                            {product.short_description}
                          </p>
                        </div>

                        <div className="pt-3 border-t border-[#F4F2EE] flex items-center justify-between gap-3">
                          <div className="flex items-baseline gap-2">
                            <span className="text-sm font-mono font-semibold tabular-nums text-[#14233C]">
                              {formatPkr(displayPrice)}
                            </span>
                            {onSale && (
                              <span className="text-xs font-mono tabular-nums line-through text-[#71717A]">
                                {formatPkr(product.price_pkr)}
                              </span>
                            )}
                          </div>
                          <button
                            type="button"
                            onClick={() => setSelectedProduct(product)}
                            className="px-3.5 py-1.5 rounded-lg border border-[#14233C] text-[#14233C] text-xs font-medium hover:bg-[#14233C] hover:text-white transition-colors whitespace-nowrap shrink-0"
                          >
                            Select Size
                          </button>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </section>

          {/* Section 3: Brand Craftsmanship Story */}
          <section className="max-w-7xl mx-auto px-6 py-12 border-t border-[#E5E2DC]">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center bg-[#EFECE6] rounded-xl p-8 lg:p-10 border border-[#E5E2DC]">
              <div className="lg:col-span-7 space-y-3">
                <div className="text-xs text-[#52525B] tracking-wide">The Atelier Standard</div>
                <h2 className="text-2xl sm:text-3xl font-semibold text-[#18181B]">
                  Milled for longevity, verified by variant
                </h2>
                <p className="text-sm text-[#3F3F46] leading-relaxed">
                  {settings?.about_story}
                </p>
              </div>
              <div className="lg:col-span-5 grid grid-cols-2 gap-4 text-xs">
                <div className="p-4 rounded-lg bg-white border border-[#E5E2DC]">
                  <div className="font-mono font-semibold text-lg text-[#14233C]">14oz</div>
                  <div className="text-[#52525B] mt-1">Shuttle-loomed red-line selvedge twill</div>
                </div>
                <div className="p-4 rounded-lg bg-white border border-[#E5E2DC]">
                  <div className="font-mono font-semibold text-lg text-[#14233C]">280gsm</div>
                  <div className="text-[#52525B] mt-1">Combed long-staple cotton jersey</div>
                </div>
                <div className="p-4 rounded-lg bg-white border border-[#E5E2DC]">
                  <div className="font-mono font-semibold text-lg text-[#14233C]">2–4 Days</div>
                  <div className="text-[#52525B] mt-1">Courier dispatch across Pakistan</div>
                </div>
                <div className="p-4 rounded-lg bg-white border border-[#E5E2DC]">
                  <div className="font-mono font-semibold text-lg text-[#14233C]">14 Days</div>
                  <div className="text-[#52525B] mt-1">Hassle-free size exchange window</div>
                </div>
              </div>
            </div>
          </section>
        </main>
      )}

      {/* Editorial Footer */}
      <footer className="border-t border-[#E5E2DC] bg-white no-print">
        <div className="max-w-7xl mx-auto px-6 py-10 grid grid-cols-1 md:grid-cols-4 gap-8 text-xs text-[#52525B]">
          <div className="space-y-2">
            <div className="text-base font-semibold text-[#14233C] font-editorial">FBM Denim Atelier</div>
            <p className="leading-relaxed">
              Premium selvedge denim, heavyweight cotton tees, and tailored apparel crafted for everyday wear.
            </p>
          </div>

          <div className="space-y-2">
            <div className="font-semibold text-[#18181B]">Storefront</div>
            <div className="flex flex-col items-start gap-1.5">
              <button type="button" onClick={() => jumpToCategory('denim-jeans')} className="hover:text-[#14233C]">Denim &amp; Jeans</button>
              <button type="button" onClick={() => jumpToCategory('t-shirts')} className="hover:text-[#14233C]">Heavyweight T-Shirts</button>
              <button type="button" onClick={() => jumpToCategory('jackets-outerwear')} className="hover:text-[#14233C]">Jackets &amp; Outerwear</button>
              <button type="button" onClick={() => setView('track')} className="hover:text-[#14233C]">Track Your Order</button>
            </div>
          </div>

          <div className="space-y-2">
            <div className="font-semibold text-[#18181B]">Client Care &amp; Policies</div>
            <div className="flex flex-col items-start gap-1.5">
              <button type="button" onClick={() => setInfoPage('faq')} className="hover:text-[#14233C]">FAQ &amp; Sizing</button>
              <button type="button" onClick={() => setInfoPage('shipping')} className="hover:text-[#14233C]">Shipping Policy</button>
              <button type="button" onClick={() => setInfoPage('returns')} className="hover:text-[#14233C]">Returns &amp; Exchanges</button>
              <button type="button" onClick={() => setInfoPage('privacy')} className="hover:text-[#14233C]">Privacy Policy</button>
              <button type="button" onClick={() => setInfoPage('terms')} className="hover:text-[#14233C]">Terms &amp; Conditions</button>
            </div>
          </div>

          <div className="space-y-2">
            <div className="font-semibold text-[#18181B]">Atelier Support</div>
            <p>{settings?.support_email || 'atelier@fbmdenim.pk'}</p>
            <p className="font-mono">{settings?.whatsapp_number || '+92 300 8421900'}</p>
            <div className="pt-1 flex items-center gap-3">
              <button type="button" onClick={() => setInfoPage('contact')} className="text-[#14233C] font-medium underline">
                Contact Form
              </button>
              <button
                type="button"
                onClick={() => setView('admin')}
                className="text-[#14233C] font-medium underline"
              >
                Staff Admin Portal
              </button>
            </div>
          </div>
        </div>
        <div className="border-t border-[#E5E2DC] px-6 py-4 text-center text-xs text-[#71717A]">
          © {new Date().getFullYear()} FBM Denim Atelier. All rights reserved.
        </div>
      </footer>

      {/* Modals & Drawers */}
      {selectedProduct && (
        <ProductDetailModal
          product={selectedProduct}
          allProducts={products}
          wishlistedIds={wishlistedIds}
          onClose={() => setSelectedProduct(null)}
          onAddToCart={handleAddToCart}
          onToggleWishlist={handleToggleWishlist}
          onSelectProduct={(p) => setSelectedProduct(p)}
        />
      )}

      {settings && (
        <CartDrawer
          open={cartOpen}
          items={cartItems}
          settings={settings}
          user={user}
          onClose={() => setCartOpen(false)}
          onUpdateQty={(variantId, qty) => {
            if (qty <= 0) {
              setCartItems((prev) => prev.filter((i) => i.variantId !== variantId));
            } else {
              setCartItems((prev) =>
                prev.map((i) => (i.variantId === variantId ? { ...i, quantity: qty } : i))
              );
            }
          }}
          onRemoveItem={(variantId) =>
            setCartItems((prev) => prev.filter((i) => i.variantId !== variantId))
          }
          onClearCart={() => setCartItems([])}
          onOrderSuccess={(order) => {
            setTrackedOrder(order);
            loadBootstrap();
          }}
        />
      )}

      <AccountModal
        open={accountOpen}
        user={user}
        allProducts={products}
        wishlistedIds={wishlistedIds}
        initialMode={accountMode}
        onClose={() => setAccountOpen(false)}
        onAuthSuccess={(u) => setUser(u)}
        onLogout={handleLogout}
        onSelectProduct={(p) => setSelectedProduct(p)}
        onTrackOrder={(o) => {
          setTrackedOrder(o);
          setView('track');
        }}
        onOpenAdmin={() => setView('admin')}
      />

      {settings && (
        <InfoPagesModal
          activePage={infoPage}
          settings={settings}
          onClose={() => setInfoPage(null)}
        />
      )}
    </div>
  );
}
