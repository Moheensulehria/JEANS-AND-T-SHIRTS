import { useEffect, useState } from 'react';
import { Heart, Ruler, Star, X, ZoomIn } from 'lucide-react';
import type { Product, ProductReview, ProductVariant } from '../types.ts';
import { apiRequest, formatPkr } from '../lib/api.ts';
import { ResilientImage } from './ResilientImage.tsx';

interface ProductDetailModalProps {
  product: Product;
  allProducts: Product[];
  wishlistedIds: number[];
  onClose: () => void;
  onAddToCart: (product: Product, variant: ProductVariant, quantity: number) => void;
  onToggleWishlist: (productId: number) => void;
  onSelectProduct: (product: Product) => void;
}

export function ProductDetailModal({
  product,
  allProducts,
  wishlistedIds,
  onClose,
  onAddToCart,
  onToggleWishlist,
  onSelectProduct,
}: ProductDetailModalProps) {
  const [selectedImageIdx, setSelectedImageIdx] = useState(0);
  const [zoomed, setZoomed] = useState(false);
  const [showSizeGuide, setShowSizeGuide] = useState(false);
  const [unit, setUnit] = useState<'in' | 'cm'>('in');
  const [qty, setQty] = useState(1);

  const colors = Array.from(new Set(product.variants.map((v) => v.color)));
  const [selectedColor, setSelectedColor] = useState<string>(colors[0] || '');
  const colorVariants = product.variants.filter((v) => v.color === selectedColor);
  const firstInStock = colorVariants.find((v) => v.stock_qty > 0) || colorVariants[0];
  const [selectedVariantId, setSelectedVariantId] = useState<number>(firstInStock?.id || 0);

  const [reviews, setReviews] = useState<ProductReview[]>([]);
  const [reviewAuthor, setReviewAuthor] = useState('');
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState('');
  const [reviewNotice, setReviewNotice] = useState('');
  const [addedFeedback, setAddedFeedback] = useState(false);

  useEffect(() => {
    setSelectedImageIdx(0);
    setZoomed(false);
    setQty(1);
    const nextColors = Array.from(new Set(product.variants.map((v) => v.color)));
    const nextColor = nextColors[0] || '';
    setSelectedColor(nextColor);
    const nextVars = product.variants.filter((v) => v.color === nextColor);
    const nextInStock = nextVars.find((v) => v.stock_qty > 0) || nextVars[0];
    setSelectedVariantId(nextInStock?.id || 0);

    apiRequest<{ reviews: ProductReview[] }>(`/products/${product.slug}`)
      .then((res) => setReviews(res.reviews || []))
      .catch(() => setReviews([]));
  }, [product]);

  const activeVariant =
    product.variants.find((v) => v.id === selectedVariantId) ||
    colorVariants.find((v) => v.stock_qty > 0) ||
    product.variants[0];

  const activePrice =
    activeVariant?.price_override_pkr ?? product.sale_price_pkr ?? product.price_pkr;
  const hasDiscount =
    product.sale_price_pkr !== null && product.sale_price_pkr < product.price_pkr;
  const discountPercent = hasDiscount
    ? Math.round(((product.price_pkr - (product.sale_price_pkr || 0)) / product.price_pkr) * 100)
    : 0;

  const images = product.images.length > 0 ? product.images : [];
  const activeImage = images[selectedImageIdx]?.image_url || '';
  const isWishlisted = wishlistedIds.includes(product.id);
  const related = allProducts
    .filter((p) => p.id !== product.id && (p.category_slug === product.category_slug || p.featured === 1))
    .slice(0, 3);

  function handleColorPick(color: string) {
    setSelectedColor(color);
    const matching = product.variants.filter((v) => v.color === color);
    const firstAvail = matching.find((v) => v.stock_qty > 0) || matching[0];
    if (firstAvail) {
      setSelectedVariantId(firstAvail.id);
      setQty(1);
    }
  }

  function handleAdd() {
    if (!activeVariant || activeVariant.stock_qty < 1) return;
    onAddToCart(product, activeVariant, Math.min(qty, activeVariant.stock_qty));
    setAddedFeedback(true);
    setTimeout(() => setAddedFeedback(false), 1600);
  }

  async function handleReviewSubmit(e: React.FormEvent) {
    e.preventDefault();
    setReviewNotice('');
    try {
      await apiRequest(`/products/${product.id}/reviews`, {
        method: 'POST',
        body: JSON.stringify({
          authorName: reviewAuthor,
          rating: reviewRating,
          comment: reviewComment,
        }),
      });
      setReviewAuthor('');
      setReviewComment('');
      setReviewRating(5);
      setReviewNotice('Thank you. Your review has been published.');
      const res = await apiRequest<{ reviews: ProductReview[] }>(`/products/${product.slug}`);
      setReviews(res.reviews || []);
    } catch (err) {
      setReviewNotice(err instanceof Error ? err.message : 'Unable to post review.');
    }
  }

  const isBottoms = product.category_slug === 'denim-jeans' || product.category_slug === 'trousers-pants';

  return (
    <div
      className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-3 sm:p-6 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-label={product.name}
    >
      <div className="bg-[#F9F8F6] text-[#18181B] w-full max-w-6xl rounded-xl border border-[#E5E2DC] shadow-2xl max-h-[92vh] overflow-y-auto">
        {/* Top bar */}
        <div className="sticky top-0 z-20 flex items-center justify-between px-6 py-4 bg-[#F9F8F6]/95 backdrop-blur-sm border-b border-[#E5E2DC]">
          <nav className="text-xs text-[#52525B] flex items-center gap-2 truncate">
            <span>Shop</span>
            <span aria-hidden="true">/</span>
            <span>{product.category_name || product.category_slug}</span>
            <span aria-hidden="true">/</span>
            <span className="text-[#18181B] font-medium truncate">{product.name}</span>
          </nav>
          <button
            onClick={onClose}
            className="p-2 rounded-lg text-[#52525B] hover:text-[#18181B] hover:bg-[#EFECE6] transition-colors"
            aria-label="Close product details"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Main 2-column Contiguous Purchase Module */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 p-6 lg:p-8 items-start">
          {/* Gallery Left */}
          <div className="lg:col-span-7 space-y-3 lg:sticky lg:top-20">
            <div className="relative aspect-[4/3] w-full bg-[#EFECE6] rounded-lg overflow-hidden border border-[#E5E2DC]">
              <ResilientImage
                src={activeImage}
                alt={images[selectedImageIdx]?.alt_text || product.name}
                label={product.name}
                className={`w-full h-full object-cover transition-transform duration-300 ${
                  zoomed ? 'scale-150 cursor-zoom-out' : 'cursor-zoom-in'
                }`}
              />
              <button
                type="button"
                onClick={() => setZoomed((z) => !z)}
                className="absolute bottom-3 right-3 px-3 py-1.5 rounded-md bg-white/90 text-[#18181B] text-xs font-medium flex items-center gap-1.5 border border-[#E5E2DC] hover:bg-white transition-colors"
              >
                <ZoomIn className="w-3.5 h-3.5" />
                {zoomed ? 'Reset Zoom' : 'Zoom'}
              </button>
            </div>

            {images.length > 1 && (
              <div className="flex items-center gap-3 overflow-x-auto pb-1">
                {images.map((img, idx) => (
                  <button
                    key={img.id}
                    type="button"
                    onClick={() => {
                      setSelectedImageIdx(idx);
                      setZoomed(false);
                    }}
                    className={`w-20 aspect-[4/3] rounded-md overflow-hidden border transition-all shrink-0 ${
                      selectedImageIdx === idx
                        ? 'border-[#14233C] ring-2 ring-[#14233C]/20'
                        : 'border-[#E5E2DC] opacity-75 hover:opacity-100'
                    }`}
                  >
                    <ResilientImage
                      src={img.image_url}
                      alt={img.alt_text || `${product.name} view ${idx + 1}`}
                      className="w-full h-full object-cover"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Purchase Module Right */}
          <div className="lg:col-span-5 space-y-6">
            <div>
              <div className="flex items-center gap-2 text-xs text-[#52525B] mb-2">
                <span>{product.collection_name}</span>
                <span aria-hidden="true">·</span>
                <span>{product.fit}</span>
                <span aria-hidden="true">·</span>
                <span className="font-mono">{activeVariant?.sku || product.sku}</span>
              </div>
              <h2 className="text-2xl sm:text-3xl font-semibold text-[#18181B] tracking-tight">
                {product.name}
              </h2>

              <div className="mt-3 flex items-baseline gap-3">
                <span className="text-xl font-semibold font-mono tabular-nums text-[#14233C]">
                  {formatPkr(activePrice)}
                </span>
                {hasDiscount && (
                  <>
                    <span className="text-sm font-mono tabular-nums line-through text-[#71717A]">
                      {formatPkr(product.price_pkr)}
                    </span>
                    <span className="text-xs font-medium text-[#A37E3B]">
                      Save {discountPercent}%
                    </span>
                  </>
                )}
              </div>
            </div>

            <p className="text-sm leading-relaxed text-[#3F3F46]">
              {product.description || product.short_description}
            </p>

            {/* Colour Picker */}
            <div>
              <div className="flex items-center justify-between text-xs mb-2">
                <span className="font-medium text-[#18181B]">
                  Colour: <span className="text-[#52525B] font-normal">{selectedColor}</span>
                </span>
              </div>
              <div className="flex flex-wrap gap-2">
                {colors.map((color) => {
                  const sampleVar = product.variants.find((v) => v.color === color);
                  const active = selectedColor === color;
                  return (
                    <button
                      key={color}
                      type="button"
                      onClick={() => handleColorPick(color)}
                      className={`px-3 py-2 rounded-md text-xs font-medium border flex items-center gap-2 transition-colors whitespace-nowrap shrink-0 ${
                        active
                          ? 'border-[#14233C] bg-[#14233C] text-white'
                          : 'border-[#D4CFC5] bg-white text-[#18181B] hover:border-[#14233C]'
                      }`}
                    >
                      <span
                        className="w-3 h-3 rounded-full border border-black/20 shrink-0"
                        style={{ backgroundColor: sampleVar?.color_hex || '#14233C' }}
                      />
                      {color}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Size Picker with Real Stock */}
            <div>
              <div className="flex items-center justify-between text-xs mb-2">
                <span className="font-medium text-[#18181B]">Select Size</span>
                <button
                  type="button"
                  onClick={() => setShowSizeGuide((s) => !s)}
                  className="text-[#14233C] hover:underline flex items-center gap-1 font-medium"
                >
                  <Ruler className="w-3.5 h-3.5" />
                  Size Guide
                </button>
              </div>
              <div className="grid grid-cols-4 gap-2">
                {colorVariants.map((v) => {
                  const outOfStock = v.stock_qty <= 0 || v.active !== 1;
                  const selected = activeVariant?.id === v.id;
                  return (
                    <button
                      key={v.id}
                      type="button"
                      disabled={outOfStock}
                      onClick={() => {
                        setSelectedVariantId(v.id);
                        setQty(1);
                      }}
                      className={`py-2.5 px-2 rounded-md border text-center transition-colors ${
                        outOfStock
                          ? 'border-[#E5E2DC] bg-[#EFECE6]/60 text-[#A1A1AA] cursor-not-allowed line-through'
                          : selected
                            ? 'border-[#14233C] bg-[#14233C] text-white'
                            : 'border-[#D4CFC5] bg-white text-[#18181B] hover:border-[#14233C]'
                      }`}
                    >
                      <div className="text-sm font-medium">{v.size}</div>
                      <div
                        className={`text-[11px] font-mono tabular-nums ${
                          selected ? 'text-white/80' : 'text-[#52525B]'
                        }`}
                      >
                        {outOfStock ? 'Sold out' : `${v.stock_qty} left`}
                      </div>
                    </button>
                  );
                })}
              </div>

              {showSizeGuide && (
                <div className="mt-3 p-4 rounded-lg bg-white border border-[#E5E2DC] text-xs space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-[#18181B]">
                      {isBottoms ? 'Denim Waist & Inseam Guide' : 'Tops & Outerwear Chest Guide'}
                    </span>
                    <div className="flex items-center gap-1 bg-[#EFECE6] p-0.5 rounded-md">
                      <button
                        type="button"
                        onClick={() => setUnit('in')}
                        className={`px-2 py-0.5 rounded text-[11px] font-medium ${
                          unit === 'in' ? 'bg-white text-[#18181B]' : 'text-[#52525B]'
                        }`}
                      >
                        Inches
                      </button>
                      <button
                        type="button"
                        onClick={() => setUnit('cm')}
                        className={`px-2 py-0.5 rounded text-[11px] font-medium ${
                          unit === 'cm' ? 'bg-white text-[#18181B]' : 'text-[#52525B]'
                        }`}
                      >
                        CM
                      </button>
                    </div>
                  </div>
                  <table className="w-full text-left font-mono tabular-nums">
                    <thead>
                      <tr className="border-b border-[#E5E2DC] text-[#52525B]">
                        <th className="py-1.5">Size</th>
                        <th className="py-1.5">{isBottoms ? 'Waist' : 'Chest'}</th>
                        <th className="py-1.5">{isBottoms ? 'Inseam' : 'Length'}</th>
                      </tr>
                    </thead>
                    <tbody>
                      {isBottoms ? (
                        <>
                          <tr className="border-b border-[#F4F2EE]">
                            <td className="py-1.5">30</td>
                            <td>{unit === 'in' ? '30.5"' : '77.5 cm'}</td>
                            <td>{unit === 'in' ? '31.5"' : '80.0 cm'}</td>
                          </tr>
                          <tr className="border-b border-[#F4F2EE]">
                            <td className="py-1.5">32</td>
                            <td>{unit === 'in' ? '32.5"' : '82.5 cm'}</td>
                            <td>{unit === 'in' ? '32.0"' : '81.3 cm'}</td>
                          </tr>
                          <tr className="border-b border-[#F4F2EE]">
                            <td className="py-1.5">34</td>
                            <td>{unit === 'in' ? '34.5"' : '87.6 cm'}</td>
                            <td>{unit === 'in' ? '32.5"' : '82.5 cm'}</td>
                          </tr>
                          <tr>
                            <td className="py-1.5">36</td>
                            <td>{unit === 'in' ? '36.5"' : '92.7 cm'}</td>
                            <td>{unit === 'in' ? '32.5"' : '82.5 cm'}</td>
                          </tr>
                        </>
                      ) : (
                        <>
                          <tr className="border-b border-[#F4F2EE]">
                            <td className="py-1.5">S</td>
                            <td>{unit === 'in' ? '42"' : '106.7 cm'}</td>
                            <td>{unit === 'in' ? '27.0"' : '68.6 cm'}</td>
                          </tr>
                          <tr className="border-b border-[#F4F2EE]">
                            <td className="py-1.5">M</td>
                            <td>{unit === 'in' ? '44"' : '111.8 cm'}</td>
                            <td>{unit === 'in' ? '28.0"' : '71.1 cm'}</td>
                          </tr>
                          <tr className="border-b border-[#F4F2EE]">
                            <td className="py-1.5">L</td>
                            <td>{unit === 'in' ? '46"' : '116.8 cm'}</td>
                            <td>{unit === 'in' ? '29.0"' : '73.7 cm'}</td>
                          </tr>
                          <tr>
                            <td className="py-1.5">XL</td>
                            <td>{unit === 'in' ? '48"' : '121.9 cm'}</td>
                            <td>{unit === 'in' ? '30.0"' : '76.2 cm'}</td>
                          </tr>
                        </>
                      )}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

            {/* Quantity & Primary Action */}
            <div className="flex items-center gap-3 pt-1">
              <div className="flex items-center border border-[#D4CFC5] rounded-lg bg-white">
                <button
                  type="button"
                  onClick={() => setQty((q) => Math.max(1, q - 1))}
                  className="px-3 py-2.5 text-sm font-medium hover:bg-[#EFECE6]"
                  aria-label="Decrease quantity"
                >
                  -
                </button>
                <span className="px-3 text-sm font-mono tabular-nums">{qty}</span>
                <button
                  type="button"
                  onClick={() =>
                    setQty((q) => Math.min(activeVariant?.stock_qty || 1, q + 1))
                  }
                  className="px-3 py-2.5 text-sm font-medium hover:bg-[#EFECE6]"
                  aria-label="Increase quantity"
                >
                  +
                </button>
              </div>

              <button
                type="button"
                disabled={!activeVariant || activeVariant.stock_qty < 1}
                onClick={handleAdd}
                className="flex-1 py-3 px-6 rounded-lg bg-[#14233C] text-white text-sm font-medium hover:bg-[#1D3254] disabled:bg-[#A1A1AA] disabled:cursor-not-allowed transition-colors whitespace-nowrap"
              >
                {!activeVariant || activeVariant.stock_qty < 1
                  ? 'Out of Stock'
                  : addedFeedback
                    ? 'Added to Bag'
                    : `Add to Bag · ${formatPkr(activePrice * qty)}`}
              </button>

              <button
                type="button"
                onClick={() => onToggleWishlist(product.id)}
                className={`p-3 rounded-lg border transition-colors ${
                  isWishlisted
                    ? 'border-[#14233C] bg-[#14233C] text-white'
                    : 'border-[#D4CFC5] bg-white text-[#18181B] hover:border-[#14233C]'
                }`}
                aria-label={isWishlisted ? 'Remove from wishlist' : 'Save to wishlist'}
              >
                <Heart className={`w-4 h-4 ${isWishlisted ? 'fill-current' : ''}`} />
              </button>
            </div>

            {/* Fabric & Care Details */}
            <div className="border-t border-[#E5E2DC] pt-5 space-y-3 text-xs text-[#3F3F46]">
              <div>
                <span className="font-semibold text-[#18181B] block mb-0.5">Fabric & Construction</span>
                <span>{product.fabric}</span>
              </div>
              <div>
                <span className="font-semibold text-[#18181B] block mb-0.5">Garment Care</span>
                <span>{product.care_instructions}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Customer Reviews & Related Products */}
        <div className="border-t border-[#E5E2DC] px-6 lg:px-8 py-8 grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-7 space-y-5">
            <h3 className="text-lg font-semibold text-[#18181B]">
              Verified Customer Reviews ({reviews.length})
            </h3>
            {reviews.length === 0 ? (
              <p className="text-sm text-[#52525B]">No reviews yet. Be the first to review this piece.</p>
            ) : (
              <div className="space-y-4">
                {reviews.map((r) => (
                  <div key={r.id} className="p-4 rounded-lg bg-white border border-[#E5E2DC]">
                    <div className="flex items-center justify-between text-xs mb-1.5">
                      <div className="flex items-center gap-2">
                        <span className="font-semibold text-[#18181B]">{r.author_name}</span>
                        {r.verified_purchase === 1 && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span className="text-[#14233C] font-medium">Verified Buyer</span>
                          </>
                        )}
                      </div>
                      <div className="flex items-center gap-0.5 text-[#A37E3B]">
                        {Array.from({ length: r.rating }).map((_, idx) => (
                          <Star key={idx} className="w-3.5 h-3.5 fill-current" />
                        ))}
                      </div>
                    </div>
                    <p className="text-sm text-[#3F3F46]">{r.comment}</p>
                  </div>
                ))}
              </div>
            )}

            <form onSubmit={handleReviewSubmit} className="p-4 rounded-lg bg-[#EFECE6]/60 border border-[#E5E2DC] space-y-3">
              <div className="text-sm font-semibold text-[#18181B]">Write a Review</div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input
                  type="text"
                  required
                  value={reviewAuthor}
                  onChange={(e) => setReviewAuthor(e.target.value)}
                  placeholder="Your name"
                  className="px-3 py-2 text-sm rounded-md border border-[#D4CFC5] bg-white focus:outline-none focus:border-[#14233C]"
                />
                <select
                  value={reviewRating}
                  onChange={(e) => setReviewRating(Number(e.target.value))}
                  className="px-3 py-2 text-sm rounded-md border border-[#D4CFC5] bg-white focus:outline-none focus:border-[#14233C]"
                >
                  <option value={5}>5 Stars — Exceptional</option>
                  <option value={4}>4 Stars — Very Good</option>
                  <option value={3}>3 Stars — Good</option>
                  <option value={2}>2 Stars — Fair</option>
                  <option value={1}>1 Star — Poor</option>
                </select>
              </div>
              <textarea
                required
                rows={2}
                value={reviewComment}
                onChange={(e) => setReviewComment(e.target.value)}
                placeholder="Share sizing, fabric weight, and delivery feedback..."
                className="w-full px-3 py-2 text-sm rounded-md border border-[#D4CFC5] bg-white focus:outline-none focus:border-[#14233C]"
              />
              <div className="flex items-center justify-between gap-3">
                <button
                  type="submit"
                  className="px-4 py-2 rounded-md bg-[#14233C] text-white text-xs font-medium hover:bg-[#1D3254] transition-colors"
                >
                  Submit Review
                </button>
                {reviewNotice && <span className="text-xs text-[#14233C]">{reviewNotice}</span>}
              </div>
            </form>
          </div>

          <div className="lg:col-span-5 space-y-4">
            <h3 className="text-lg font-semibold text-[#18181B]">Pair With</h3>
            <div className="space-y-3">
              {related.map((rel) => (
                <button
                  key={rel.id}
                  type="button"
                  onClick={() => onSelectProduct(rel)}
                  className="w-full flex items-center gap-4 p-3 rounded-lg bg-white border border-[#E5E2DC] hover:border-[#14233C] text-left transition-colors"
                >
                  <div className="w-20 aspect-[4/3] rounded bg-[#EFECE6] overflow-hidden shrink-0">
                    <ResilientImage
                      src={rel.images[0]?.image_url}
                      alt={rel.name}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="text-xs text-[#52525B] truncate">{rel.category_name}</div>
                    <div className="text-sm font-medium text-[#18181B] truncate">{rel.name}</div>
                    <div className="text-xs font-mono tabular-nums text-[#14233C] mt-0.5">
                      {formatPkr(rel.sale_price_pkr ?? rel.price_pkr)}
                    </div>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
