export type UserRole = 'customer' | 'admin' | 'manager' | 'editor' | 'order_staff';

export type OrderStatus =
  | 'Pending'
  | 'Confirmed'
  | 'Processing'
  | 'Shipped'
  | 'Delivered'
  | 'Cancelled'
  | 'Return Requested'
  | 'Returned / Refunded';

export type PaymentMethod = 'COD' | 'Bank Transfer' | 'JazzCash' | 'Easypaisa' | 'Card';
export type PaymentStatus = 'unpaid' | 'pending' | 'paid' | 'failed' | 'refunded';

export interface UserProfile {
  id: number;
  name: string;
  email: string;
  phone: string;
  role: UserRole;
  status: 'active' | 'inactive';
  created_at: string;
}

export interface CustomerAddress {
  id: number;
  user_id: number;
  recipient: string;
  phone: string;
  city: string;
  area: string;
  address: string;
  is_default: number;
}

export interface Category {
  id: number;
  name: string;
  slug: string;
  description: string;
  sort_order: number;
  status: 'active' | 'inactive';
}

export interface ProductImage {
  id: number;
  product_id: number;
  image_url: string;
  alt_text: string;
  sort_order: number;
  is_primary: number;
}

export interface ProductVariant {
  id: number;
  product_id: number;
  sku: string;
  size: string;
  color: string;
  color_hex: string;
  price_override_pkr: number | null;
  stock_qty: number;
  reserved_qty: number;
  low_stock_threshold: number;
  active: number;
}

export interface Product {
  id: number;
  name: string;
  slug: string;
  sku: string;
  category_slug: string;
  category_name?: string;
  collection_name: string;
  fit: string;
  short_description: string;
  description: string;
  fabric: string;
  care_instructions: string;
  price_pkr: number;
  sale_price_pkr: number | null;
  cost_price_pkr?: number | null;
  status: 'published' | 'draft' | 'archived';
  featured: number;
  best_seller: number;
  created_at: string;
  images: ProductImage[];
  variants: ProductVariant[];
  avg_rating?: number;
  review_count?: number;
}

export interface StockMovement {
  id: number;
  variant_id: number;
  product_id: number;
  product_name?: string;
  sku: string;
  size?: string;
  color?: string;
  qty_change: number;
  reason: string;
  staff_name: string;
  created_at: string;
}

export interface Coupon {
  id: number;
  code: string;
  discount_type: 'percent' | 'fixed';
  discount_value: number;
  min_order_pkr: number;
  max_uses: number;
  used_count: number;
  active: number;
  expires_at: string | null;
}

export interface OrderItem {
  id: number;
  order_id: number;
  product_id: number;
  variant_id: number;
  product_name: string;
  sku: string;
  size: string;
  color: string;
  unit_price_pkr: number;
  quantity: number;
  image_url: string;
}

export interface OrderTimelineEntry {
  id: number;
  order_id: number;
  status: string;
  note: string;
  staff_name: string;
  created_at: string;
}

export interface Order {
  id: number;
  order_number: string;
  user_id: number | null;
  customer_name: string;
  customer_phone: string;
  customer_email: string;
  city: string;
  area: string;
  address: string;
  delivery_notes: string;
  shipping_method: string;
  shipping_fee_pkr: number;
  subtotal_pkr: number;
  discount_pkr: number;
  coupon_code: string | null;
  total_pkr: number;
  payment_method: PaymentMethod;
  payment_status: PaymentStatus;
  payment_reference: string;
  order_status: OrderStatus;
  courier_name: string;
  tracking_number: string;
  created_at: string;
  updated_at: string;
  items?: OrderItem[];
  timeline?: OrderTimelineEntry[];
}

export interface ProductReview {
  id: number;
  product_id: number;
  product_name?: string;
  user_id: number | null;
  author_name: string;
  rating: number;
  comment: string;
  verified_purchase: number;
  status: 'approved' | 'pending' | 'hidden';
  created_at: string;
}

export interface ReturnRequest {
  id: number;
  order_id: number;
  order_number: string;
  customer_name: string;
  reason: string;
  status: 'Requested' | 'Approved' | 'Rejected' | 'Resolved';
  resolution_note: string;
  created_at: string;
}

export interface AuditLog {
  id: number;
  staff_name: string;
  staff_role: string;
  action: string;
  target: string;
  details: string;
  created_at: string;
}

export interface StoreSettings {
  store_name: string;
  support_email: string;
  support_phone: string;
  whatsapp_number: string;
  hero_headline: string;
  hero_subheadline: string;
  hero_image: string;
  promo_banner: string;
  free_shipping_threshold_pkr: number;
  shipping_lahore_pkr: number;
  shipping_karachi_pkr: number;
  shipping_islamabad_pkr: number;
  shipping_other_pkr: number;
  bank_transfer_instructions: string;
  wallet_instructions: string;
  cod_enabled: boolean;
  about_story: string;
  return_policy: string;
  shipping_policy: string;
  privacy_policy: string;
}

export interface CartItem {
  productId: number;
  variantId: number;
  productName: string;
  slug: string;
  sku: string;
  size: string;
  color: string;
  unitPricePkr: number;
  quantity: number;
  maxStock: number;
  imageUrl: string;
}

export interface AdminOverview {
  sales_today_pkr: number;
  sales_week_pkr: number;
  sales_month_pkr: number;
  gross_sales_pkr: number;
  total_discounts_pkr: number;
  total_shipping_pkr: number;
  refunded_pkr: number;
  net_sales_pkr: number;
  total_orders: number;
  pending_orders: number;
  fulfilled_orders: number;
  cancelled_orders: number;
  total_customers: number;
  repeat_customers: number;
  low_stock_variants: Array<{
    id: number;
    product_id: number;
    product_name: string;
    sku: string;
    size: string;
    color: string;
    stock_qty: number;
    low_stock_threshold: number;
  }>;
  top_products: Array<{
    product_id: number;
    product_name: string;
    units_sold: number;
    revenue_pkr: number;
  }>;
  recent_orders: Order[];
}
