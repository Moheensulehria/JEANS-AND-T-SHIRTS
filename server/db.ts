import fs from 'node:fs';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import type { StoreSettings } from '../src/types.ts';

export const DATA_DIR = path.resolve(process.cwd(), 'data');
export const UPLOADS_DIR = path.join(DATA_DIR, 'uploads');
const DB_PATH = path.join(DATA_DIR, 'fbm_atelier.db');

fs.mkdirSync(DATA_DIR, { recursive: true });
fs.mkdirSync(UPLOADS_DIR, { recursive: true });

export const db = new DatabaseSync(DB_PATH);
db.exec('PRAGMA journal_mode = WAL;');
db.exec('PRAGMA foreign_keys = ON;');

export function initDatabase(): void {
  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      email TEXT NOT NULL UNIQUE,
      phone TEXT NOT NULL DEFAULT '',
      password_hash TEXT NOT NULL,
      role TEXT NOT NULL DEFAULT 'customer',
      status TEXT NOT NULL DEFAULT 'active',
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS sessions (
      token_hash TEXT PRIMARY KEY,
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      expires_at TEXT NOT NULL,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS customer_addresses (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      recipient TEXT NOT NULL,
      phone TEXT NOT NULL,
      city TEXT NOT NULL,
      area TEXT NOT NULL,
      address TEXT NOT NULL,
      is_default INTEGER NOT NULL DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS wishlists (
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      product_id INTEGER NOT NULL REFERENCES products(id) ON DELETE CASCADE,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      PRIMARY KEY (user_id, product_id)
    );

    CREATE TABLE IF NOT EXISTS categories (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      slug TEXT NOT NULL UNIQUE,
      description TEXT NOT NULL DEFAULT '',
      sort_order INTEGER NOT NULL DEFAULT 0,
      status TEXT NOT NULL DEFAULT 'active'
    );

    CREATE TABLE IF NOT EXISTS products (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      slug TEXT NOT NULL UNIQUE,
      sku TEXT NOT NULL UNIQUE,
      category_slug TEXT NOT NULL,
      collection_name TEXT NOT NULL DEFAULT 'Core Atelier',
      fit TEXT NOT NULL DEFAULT 'Regular',
      short_description TEXT NOT NULL DEFAULT '',
      description TEXT NOT NULL DEFAULT '',
      fabric TEXT NOT NULL DEFAULT '',
      care_instructions TEXT NOT NULL DEFAULT '',
      price_pkr INTEGER NOT NULL,
      sale_price_pkr INTEGER,
      cost_price_pkr INTEGER,
      status TEXT NOT NULL DEFAULT 'published',
      featured INTEGER NOT NULL DEFAULT 0,
      best_seller INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS product_images (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      product_id INTEGER NOT NULL REFERENCES products(id) ON DELETE CASCADE,
      image_url TEXT NOT NULL,
      alt_text TEXT NOT NULL DEFAULT '',
      sort_order INTEGER NOT NULL DEFAULT 0,
      is_primary INTEGER NOT NULL DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS product_variants (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      product_id INTEGER NOT NULL REFERENCES products(id) ON DELETE CASCADE,
      sku TEXT NOT NULL UNIQUE,
      size TEXT NOT NULL,
      color TEXT NOT NULL,
      color_hex TEXT NOT NULL DEFAULT '#14233C',
      price_override_pkr INTEGER,
      stock_qty INTEGER NOT NULL DEFAULT 0,
      reserved_qty INTEGER NOT NULL DEFAULT 0,
      low_stock_threshold INTEGER NOT NULL DEFAULT 5,
      active INTEGER NOT NULL DEFAULT 1
    );

    CREATE TABLE IF NOT EXISTS stock_movements (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      variant_id INTEGER NOT NULL,
      product_id INTEGER NOT NULL,
      sku TEXT NOT NULL,
      qty_change INTEGER NOT NULL,
      reason TEXT NOT NULL,
      staff_name TEXT NOT NULL DEFAULT 'System',
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS coupons (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      code TEXT NOT NULL UNIQUE,
      discount_type TEXT NOT NULL DEFAULT 'percent',
      discount_value INTEGER NOT NULL,
      min_order_pkr INTEGER NOT NULL DEFAULT 0,
      max_uses INTEGER NOT NULL DEFAULT 500,
      used_count INTEGER NOT NULL DEFAULT 0,
      active INTEGER NOT NULL DEFAULT 1,
      expires_at TEXT
    );

    CREATE TABLE IF NOT EXISTS orders (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      order_number TEXT NOT NULL UNIQUE,
      user_id INTEGER,
      customer_name TEXT NOT NULL,
      customer_phone TEXT NOT NULL,
      customer_email TEXT NOT NULL DEFAULT '',
      city TEXT NOT NULL,
      area TEXT NOT NULL,
      address TEXT NOT NULL,
      delivery_notes TEXT NOT NULL DEFAULT '',
      shipping_method TEXT NOT NULL DEFAULT 'Standard Courier',
      shipping_fee_pkr INTEGER NOT NULL DEFAULT 0,
      subtotal_pkr INTEGER NOT NULL,
      discount_pkr INTEGER NOT NULL DEFAULT 0,
      coupon_code TEXT,
      total_pkr INTEGER NOT NULL,
      payment_method TEXT NOT NULL DEFAULT 'COD',
      payment_status TEXT NOT NULL DEFAULT 'unpaid',
      payment_reference TEXT NOT NULL DEFAULT '',
      order_status TEXT NOT NULL DEFAULT 'Pending',
      courier_name TEXT NOT NULL DEFAULT '',
      tracking_number TEXT NOT NULL DEFAULT '',
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS order_items (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      order_id INTEGER NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
      product_id INTEGER NOT NULL,
      variant_id INTEGER NOT NULL,
      product_name TEXT NOT NULL,
      sku TEXT NOT NULL,
      size TEXT NOT NULL,
      color TEXT NOT NULL,
      unit_price_pkr INTEGER NOT NULL,
      quantity INTEGER NOT NULL,
      image_url TEXT NOT NULL DEFAULT ''
    );

    CREATE TABLE IF NOT EXISTS order_timeline (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      order_id INTEGER NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
      status TEXT NOT NULL,
      note TEXT NOT NULL DEFAULT '',
      staff_name TEXT NOT NULL DEFAULT 'System',
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS reviews (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      product_id INTEGER NOT NULL REFERENCES products(id) ON DELETE CASCADE,
      user_id INTEGER,
      author_name TEXT NOT NULL,
      rating INTEGER NOT NULL,
      comment TEXT NOT NULL,
      verified_purchase INTEGER NOT NULL DEFAULT 0,
      status TEXT NOT NULL DEFAULT 'approved',
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS returns (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      order_id INTEGER NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
      order_number TEXT NOT NULL,
      customer_name TEXT NOT NULL,
      reason TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'Requested',
      resolution_note TEXT NOT NULL DEFAULT '',
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS store_settings (
      key TEXT PRIMARY KEY,
      value TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS audit_logs (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      staff_name TEXT NOT NULL,
      staff_role TEXT NOT NULL,
      action TEXT NOT NULL,
      target TEXT NOT NULL,
      details TEXT NOT NULL DEFAULT '',
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );
  `);

  seedInitialData();
}

export const DEFAULT_SETTINGS: StoreSettings = {
  store_name: 'FBM Denim Atelier',
  support_email: 'atelier@fbmdenim.pk',
  support_phone: '+92 300 8421900',
  whatsapp_number: '+92 300 8421900',
  hero_headline: 'Selvedge craft, cut for daily wear',
  hero_subheadline:
    'Small-batch 14oz raw denim, washed archive jeans, and heavyweight organic cotton tees tailored in Pakistan with nationwide Cash on Delivery.',
  hero_image: '/src/assets/images/hero_fbm_atelier_1795963014691.jpg',
  promo_banner: 'Complimentary nationwide courier delivery on orders above PKR 12,000 · Use code FBM10 for 10% off',
  free_shipping_threshold_pkr: 12000,
  shipping_lahore_pkr: 250,
  shipping_karachi_pkr: 300,
  shipping_islamabad_pkr: 300,
  shipping_other_pkr: 350,
  bank_transfer_instructions:
    'Meezan Bank · Account Title: FBM Denim Atelier · IBAN: PK36MEZN0002110104928174 · Share transfer reference in checkout or WhatsApp.',
  wallet_instructions:
    'JazzCash / Easypaisa Merchant Till: 0300-8421900 (FBM Denim Atelier). Enter your transaction ID during checkout.',
  cod_enabled: true,
  about_story:
    'Founded with a single shuttle-loom standard, FBM Denim Atelier pairs heavyweight Pakistani ring-spun cotton with disciplined pattern cutting. Every pair of jeans and 280gsm jersey tee is finished with antique brass hardware, reinforced chain-stitching, and transparent variant-level quality checks before dispatch.',
  return_policy:
    'Unworn garments with original tags may be exchanged or returned within 14 days of delivery. Washed, altered, or final-sale items are ineligible unless defective.',
  shipping_policy:
    'Orders confirmed before 3:00 PM PKT dispatch the same business day via TCS or Leopards Courier. Estimated transit is 2–4 working days across major Pakistani cities.',
  privacy_policy:
    'We collect only the contact and delivery details required to fulfil your order and provide courier notifications. Payment cards are never stored on our servers.',
};

function seedInitialData(): void {
  const existingSettings = db.prepare('SELECT COUNT(*) as c FROM store_settings').get() as { c: number };
  if (existingSettings.c === 0) {
    const insertSetting = db.prepare('INSERT INTO store_settings (key, value) VALUES (?, ?)');
    for (const [k, v] of Object.entries(DEFAULT_SETTINGS)) {
      insertSetting.run(k, JSON.stringify(v));
    }
  }

  const catCount = db.prepare('SELECT COUNT(*) as c FROM categories').get() as { c: number };
  if (catCount.c === 0) {
    const insertCat = db.prepare(
      'INSERT INTO categories (name, slug, description, sort_order, status) VALUES (?, ?, ?, ?, ?)'
    );
    const cats = [
      ['Denim & Jeans', 'denim-jeans', 'Raw selvedge, straight fit, relaxed tapered, and vintage washed jeans.', 1, 'active'],
      ['T-Shirts', 't-shirts', '280gsm heavyweight boxy tees and pigment-dyed organic cotton jerseys.', 2, 'active'],
      ['Jackets & Outerwear', 'jackets-outerwear', 'Structured denim trucker jackets, overshirts, and layered coats.', 3, 'active'],
      ['Shirts', 'shirts', 'Chambray work shirts, denim button-downs, and tailored casuals.', 4, 'active'],
      ['Trousers & Pants', 'trousers-pants', 'Twill chinos, cargo silhouettes, and relaxed utility trousers.', 5, 'active'],
      ['Hoodies & Sweatshirts', 'hoodies-sweatshirts', 'Heavy loopwheel French terry pullovers and zip hoodies.', 6, 'active'],
    ];
    for (const c of cats) insertCat.run(...c);
  }

  const prodCount = db.prepare('SELECT COUNT(*) as c FROM products').get() as { c: number };
  if (prodCount.c === 0) {
    const insertProd = db.prepare(`
      INSERT INTO products (
        name, slug, sku, category_slug, collection_name, fit, short_description, description,
        fabric, care_instructions, price_pkr, sale_price_pkr, cost_price_pkr, status, featured, best_seller
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    const insertImg = db.prepare(
      'INSERT INTO product_images (product_id, image_url, alt_text, sort_order, is_primary) VALUES (?, ?, ?, ?, ?)'
    );
    const insertVar = db.prepare(
      'INSERT INTO product_variants (product_id, sku, size, color, color_hex, stock_qty, low_stock_threshold) VALUES (?, ?, ?, ?, ?, ?, ?)'
    );
    const insertMove = db.prepare(
      'INSERT INTO stock_movements (variant_id, product_id, sku, qty_change, reason, staff_name) VALUES (?, ?, ?, ?, ?, ?)'
    );

    const seedProducts = [
      {
        name: 'Atelier 14oz Raw Selvedge Jeans',
        slug: 'atelier-14oz-raw-selvedge-jeans',
        sku: 'FBM-JNS-001',
        category_slug: 'denim-jeans',
        collection_name: 'Signature Selvedge',
        fit: 'Slim Straight',
        short_description: '14oz unwashed red-line selvedge denim with antique brass rivets and chain-stitched hem.',
        description:
          'Cut from 14oz shuttle-loomed indigo denim milled in Faisalabad. Built to mold naturally to your stride with reinforced pocket bags, custom FBM brass tack buttons, and tobacco-gold felled seams.',
        fabric: '100% Ring-Spun Cotton · 14oz Red-Line Selvedge Twill',
        care_instructions: 'Spot clean or cold soak inside-out after extended wear. Hang dry away from direct heat.',
        price_pkr: 9800,
        sale_price_pkr: null,
        cost_price_pkr: 4600,
        featured: 1,
        best_seller: 1,
        images: [
          {
            url: '/src/assets/images/product_selvedge_jeans_1795963014343.jpg',
            alt: 'Atelier 14oz Raw Selvedge Jeans front flat lay on travertine',
            primary: 1,
          },
          {
            url: '/src/assets/images/hero_fbm_atelier_1795963014691.jpg',
            alt: 'Atelier denim studio display',
            primary: 0,
          },
        ],
        variants: [
          { sku: 'FBM-JNS-001-IND-30', size: '30', color: 'Raw Indigo', hex: '#14233C', qty: 14 },
          { sku: 'FBM-JNS-001-IND-32', size: '32', color: 'Raw Indigo', hex: '#14233C', qty: 22 },
          { sku: 'FBM-JNS-001-IND-34', size: '34', color: 'Raw Indigo', hex: '#14233C', qty: 16 },
          { sku: 'FBM-JNS-001-IND-36', size: '36', color: 'Raw Indigo', hex: '#14233C', qty: 4 },
          { sku: 'FBM-JNS-001-OBS-32', size: '32', color: 'Obsidian Rinse', hex: '#1C2029', qty: 9 },
        ],
      },
      {
        name: 'Karachi Archive Washed Straight Jeans',
        slug: 'karachi-archive-washed-straight-jeans',
        sku: 'FBM-JNS-002',
        category_slug: 'denim-jeans',
        collection_name: 'Archive Wash',
        fit: 'Straight Fit',
        short_description: 'Enzyme-stone washed vintage slate denim with subtle hand-brushed whiskers.',
        description:
          'Inspired by 1990s coastal workwear, this straight-leg silhouette offers effortless drape from hip to ankle. Softened through an eco-conscious enzyme wash for broken-in comfort from day one.',
        fabric: '100% Combed Cotton · 12.5oz Rigid-Feel Denim',
        care_instructions: 'Machine wash cold with similar colours. Do not bleach. Line dry.',
        price_pkr: 8900,
        sale_price_pkr: 7650,
        cost_price_pkr: 4100,
        featured: 1,
        best_seller: 1,
        images: [
          {
            url: '/src/assets/images/product_distressed_jeans_1795963016734.jpg',
            alt: 'Karachi Archive Washed Straight Jeans in vintage slate indigo',
            primary: 1,
          },
        ],
        variants: [
          { sku: 'FBM-JNS-002-SLT-30', size: '30', color: 'Vintage Slate', hex: '#4B637E', qty: 11 },
          { sku: 'FBM-JNS-002-SLT-32', size: '32', color: 'Vintage Slate', hex: '#4B637E', qty: 18 },
          { sku: 'FBM-JNS-002-SLT-34', size: '34', color: 'Vintage Slate', hex: '#4B637E', qty: 12 },
          { sku: 'FBM-JNS-002-SLT-36', size: '36', color: 'Vintage Slate', hex: '#4B637E', qty: 7 },
        ],
      },
      {
        name: '280gsm Heavyweight Boxy Tee — Chalk',
        slug: '280gsm-heavyweight-boxy-tee-chalk',
        sku: 'FBM-TEE-001',
        category_slug: 't-shirts',
        collection_name: 'Core Jersey',
        fit: 'Boxy Oversized',
        short_description: 'Architectural 280gsm combed cotton tee with thick 1-inch ribbed neckline.',
        description:
          'Designed specifically to pair with raw denim. Knitted from dense 280gsm long-staple Pakistani cotton with dropped shoulders, wide sleeves, and a collar engineered to hold its tension wash after wash.',
        fabric: '100% Combed Organic Cotton · 280gsm Single Jersey',
        care_instructions: 'Machine wash cold gentle cycle. Lay flat or hang dry.',
        price_pkr: 3600,
        sale_price_pkr: null,
        cost_price_pkr: 1450,
        featured: 1,
        best_seller: 1,
        images: [
          {
            url: '/src/assets/images/product_heavyweight_tshirt_1795963016060.jpg',
            alt: '280gsm Heavyweight Boxy Tee in Chalk Off-White folded on stone',
            primary: 1,
          },
        ],
        variants: [
          { sku: 'FBM-TEE-001-CHK-S', size: 'S', color: 'Chalk Off-White', hex: '#EFECE6', qty: 15 },
          { sku: 'FBM-TEE-001-CHK-M', size: 'M', color: 'Chalk Off-White', hex: '#EFECE6', qty: 24 },
          { sku: 'FBM-TEE-001-CHK-L', size: 'L', color: 'Chalk Off-White', hex: '#EFECE6', qty: 20 },
          { sku: 'FBM-TEE-001-CHK-XL', size: 'XL', color: 'Chalk Off-White', hex: '#EFECE6', qty: 3 },
        ],
      },
      {
        name: 'Pigment-Dyed Atelier Tee — Deep Indigo',
        slug: 'pigment-dyed-atelier-tee-deep-indigo',
        sku: 'FBM-TEE-002',
        category_slug: 't-shirts',
        collection_name: 'Core Jersey',
        fit: 'Relaxed Fit',
        short_description: 'Garment-dyed charcoal-indigo heavyweight t-shirt with matte sun-faded seam character.',
        description:
          'Garment-dyed in small dye lots for nuanced highs and lows along twin-needle hems. Cut with generous room through the chest and a clean straight hem.',
        fabric: '100% Cotton · 260gsm Pigment-Dyed Jersey',
        care_instructions: 'Wash separately on first cycle in cold water. Dry in shade.',
        price_pkr: 3850,
        sale_price_pkr: 3400,
        cost_price_pkr: 1550,
        featured: 1,
        best_seller: 0,
        images: [
          {
            url: '/src/assets/images/product_indigo_tee_1795963015553.jpg',
            alt: 'Pigment-Dyed Atelier Tee in Deep Charcoal Indigo',
            primary: 1,
          },
        ],
        variants: [
          { sku: 'FBM-TEE-002-CHR-S', size: 'S', color: 'Charcoal Indigo', hex: '#2B333E', qty: 10 },
          { sku: 'FBM-TEE-002-CHR-M', size: 'M', color: 'Charcoal Indigo', hex: '#2B333E', qty: 19 },
          { sku: 'FBM-TEE-002-CHR-L', size: 'L', color: 'Charcoal Indigo', hex: '#2B333E', qty: 14 },
          { sku: 'FBM-TEE-002-CHR-XL', size: 'XL', color: 'Charcoal Indigo', hex: '#2B333E', qty: 8 },
        ],
      },
      {
        name: 'Type-III Raw Selvedge Trucker Jacket',
        slug: 'type-iii-raw-selvedge-trucker-jacket',
        sku: 'FBM-JKT-001',
        category_slug: 'jackets-outerwear',
        collection_name: 'Signature Selvedge',
        fit: 'Tailored Cropped',
        short_description: 'Structured 14oz indigo denim jacket with felled seams, chest flap pockets, and brass shanks.',
        description:
          'Our flagship outerwear piece. Constructed from matching 14oz raw selvedge denim with side welt handwarmer pockets, interior selvedge placket, and adjustable waist tabs.',
        fabric: '100% Ring-Spun Cotton · 14oz Sanforized Selvedge',
        care_instructions: 'Spot clean or cold hand wash sparingly. Air dry flat.',
        price_pkr: 14500,
        sale_price_pkr: null,
        cost_price_pkr: 6900,
        featured: 1,
        best_seller: 1,
        images: [
          {
            url: '/src/assets/images/product_denim_jacket_1795963016645.jpg',
            alt: 'Type-III Raw Selvedge Trucker Jacket in Deep Indigo',
            primary: 1,
          },
        ],
        variants: [
          { sku: 'FBM-JKT-001-IND-S', size: 'S', color: 'Deep Indigo', hex: '#14233C', qty: 6 },
          { sku: 'FBM-JKT-001-IND-M', size: 'M', color: 'Deep Indigo', hex: '#14233C', qty: 10 },
          { sku: 'FBM-JKT-001-IND-L', size: 'L', color: 'Deep Indigo', hex: '#14233C', qty: 8 },
          { sku: 'FBM-JKT-001-IND-XL', size: 'XL', color: 'Deep Indigo', hex: '#14233C', qty: 2 },
        ],
      },
      {
        name: 'Relaxed Tapered Selvedge Jeans — Midnight',
        slug: 'relaxed-tapered-selvedge-jeans-midnight',
        sku: 'FBM-JNS-003',
        category_slug: 'denim-jeans',
        collection_name: 'Signature Selvedge',
        fit: 'Relaxed Tapered',
        short_description: 'Roomier top block with a clean tapered ankle cut for sneakers and boots alike.',
        description:
          'Tailored for athletic builds and modern proportions. Features a comfortable mid-high rise, generous thigh room, and a clean taper below the knee.',
        fabric: '99% Cotton, 1% Comfort Elastane · 13.5oz Dark Indigo',
        care_instructions: 'Cold wash inside-out. Do not tumble dry.',
        price_pkr: 9400,
        sale_price_pkr: null,
        cost_price_pkr: 4400,
        featured: 0,
        best_seller: 1,
        images: [
          {
            url: '/src/assets/images/product_selvedge_jeans_1795963014343.jpg',
            alt: 'Relaxed Tapered Selvedge Jeans in Midnight Indigo',
            primary: 1,
          },
          {
            url: '/src/assets/images/product_distressed_jeans_1795963016734.jpg',
            alt: 'Alternative wash preview',
            primary: 0,
          },
        ],
        variants: [
          { sku: 'FBM-JNS-003-MID-30', size: '30', color: 'Midnight Indigo', hex: '#101B2E', qty: 9 },
          { sku: 'FBM-JNS-003-MID-32', size: '32', color: 'Midnight Indigo', hex: '#101B2E', qty: 14 },
          { sku: 'FBM-JNS-003-MID-34', size: '34', color: 'Midnight Indigo', hex: '#101B2E', qty: 11 },
        ],
      },
    ];

    for (const p of seedProducts) {
      const res = insertProd.run(
        p.name,
        p.slug,
        p.sku,
        p.category_slug,
        p.collection_name,
        p.fit,
        p.short_description,
        p.description,
        p.fabric,
        p.care_instructions,
        p.price_pkr,
        p.sale_price_pkr,
        p.cost_price_pkr,
        'published',
        p.featured,
        p.best_seller
      );
      const productId = Number(res.lastInsertRowid);
      p.images.forEach((img, idx) => {
        insertImg.run(productId, img.url, img.alt, idx, img.primary);
      });
      for (const v of p.variants) {
        const vRes = insertVar.run(productId, v.sku, v.size, v.color, v.hex, v.qty, 5);
        insertMove.run(Number(vRes.lastInsertRowid), productId, v.sku, v.qty, 'Initial Atelier Stock', 'System Seed');
      }
    }

    // Seed reviews
    const insertReview = db.prepare(
      'INSERT INTO reviews (product_id, author_name, rating, comment, verified_purchase, status) VALUES (?, ?, ?, ?, ?, ?)'
    );
    insertReview.run(1, 'Hamza Tariq', 5, 'Heavy 14oz fabric feels substantial and the red-line selvedge cuff looks razor sharp. Delivery to Lahore took 2 days.', 1, 'approved');
    insertReview.run(2, 'Zainab Raza', 5, 'Bought the straight fit in 32 — vintage slate wash is spot on with zero chemical smell.', 1, 'approved');
    insertReview.run(3, 'Bilal Ahmed', 5, 'Finally a Pakistani tee with a proper thick collar that does not bacon after washing.', 1, 'approved');
    insertReview.run(5, 'Saad Mansoor', 4, 'Structured jacket with great brass hardware. Runs slightly tailored so size up if layering over hoodies.', 1, 'approved');
  }

  const couponCount = db.prepare('SELECT COUNT(*) as c FROM coupons').get() as { c: number };
  if (couponCount.c === 0) {
    db.prepare(
      'INSERT INTO coupons (code, discount_type, discount_value, min_order_pkr, max_uses, active) VALUES (?, ?, ?, ?, ?, ?)'
    ).run('FBM10', 'percent', 10, 5000, 1000, 1);
    db.prepare(
      'INSERT INTO coupons (code, discount_type, discount_value, min_order_pkr, max_uses, active) VALUES (?, ?, ?, ?, ?, ?)'
    ).run('ATELIER1000', 'fixed', 1000, 8000, 500, 1);
  }

  const orderCount = db.prepare('SELECT COUNT(*) as c FROM orders').get() as { c: number };
  if (orderCount.c === 0) {
    const o1 = db
      .prepare(
        `INSERT INTO orders (
          order_number, customer_name, customer_phone, customer_email, city, area, address,
          delivery_notes, shipping_method, shipping_fee_pkr, subtotal_pkr, discount_pkr, coupon_code,
          total_pkr, payment_method, payment_status, order_status, courier_name, tracking_number
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
      )
      .run(
        'FBM-2026-1041',
        'Hamza Tariq',
        '03004128911',
        'hamza.t@example.pk',
        'Lahore',
        'DHA Phase 5',
        'House 48-B, Street 9, Sector K, DHA Phase 5',
        'Call before arrival',
        'Express Courier',
        0,
        13400,
        1340,
        'FBM10',
        12060,
        'COD',
        'paid',
        'Delivered',
        'TCS Express',
        'TCS-774829104'
      );
    const o1Id = Number(o1.lastInsertRowid);
    db.prepare(
      `INSERT INTO order_items (order_id, product_id, variant_id, product_name, sku, size, color, unit_price_pkr, quantity, image_url)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    ).run(o1Id, 1, 2, 'Atelier 14oz Raw Selvedge Jeans', 'FBM-JNS-001-IND-32', '32', 'Raw Indigo', 9800, 1, '/src/assets/images/product_selvedge_jeans_1795963014343.jpg');
    db.prepare(
      `INSERT INTO order_items (order_id, product_id, variant_id, product_name, sku, size, color, unit_price_pkr, quantity, image_url)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    ).run(o1Id, 3, 11, '280gsm Heavyweight Boxy Tee — Chalk', 'FBM-TEE-001-CHK-M', 'M', 'Chalk Off-White', 3600, 1, '/src/assets/images/product_heavyweight_tshirt_1795963016060.jpg');
    db.prepare('INSERT INTO order_timeline (order_id, status, note, staff_name) VALUES (?, ?, ?, ?)').run(o1Id, 'Pending', 'Order placed via COD', 'Customer');
    db.prepare('INSERT INTO order_timeline (order_id, status, note, staff_name) VALUES (?, ?, ?, ?)').run(o1Id, 'Shipped', 'Dispatched via TCS Express (TCS-774829104)', 'Order Desk');
    db.prepare('INSERT INTO order_timeline (order_id, status, note, staff_name) VALUES (?, ?, ?, ?)').run(o1Id, 'Delivered', 'COD collected & delivered', 'TCS Express');

    const o2 = db
      .prepare(
        `INSERT INTO orders (
          order_number, customer_name, customer_phone, customer_email, city, area, address,
          delivery_notes, shipping_method, shipping_fee_pkr, subtotal_pkr, discount_pkr, coupon_code,
          total_pkr, payment_method, payment_status, order_status, courier_name, tracking_number
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
      )
      .run(
        'FBM-2026-1042',
        'Amina Farooq',
        '03219981204',
        'amina.f@example.pk',
        'Karachi',
        'Clifton Block 4',
        'Apt 12, Emerald Crest, Clifton Block 4',
        'Leave with concierge if unavailable',
        'Standard Courier',
        300,
        7650,
        0,
        null,
        7950,
        'JazzCash',
        'pending',
        'Confirmed',
        '',
        ''
      );
    const o2Id = Number(o2.lastInsertRowid);
    db.prepare(
      `INSERT INTO order_items (order_id, product_id, variant_id, product_name, sku, size, color, unit_price_pkr, quantity, image_url)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    ).run(o2Id, 2, 7, 'Karachi Archive Washed Straight Jeans', 'FBM-JNS-002-SLT-32', '32', 'Vintage Slate', 7650, 1, '/src/assets/images/product_distressed_jeans_1795963016734.jpg');
    db.prepare('INSERT INTO order_timeline (order_id, status, note, staff_name) VALUES (?, ?, ?, ?)').run(o2Id, 'Pending', 'Order placed via JazzCash', 'Customer');
    db.prepare('INSERT INTO order_timeline (order_id, status, note, staff_name) VALUES (?, ?, ?, ?)').run(o2Id, 'Confirmed', 'Stock verified and queued for packing', 'Order Desk');
  }
}

export function getSettings(): StoreSettings {
  const rows = db.prepare('SELECT key, value FROM store_settings').all() as Array<{ key: string; value: string }>;
  const merged: Record<string, unknown> = { ...DEFAULT_SETTINGS };
  for (const r of rows) {
    try {
      merged[r.key] = JSON.parse(r.value);
    } catch {
      merged[r.key] = r.value;
    }
  }
  return merged as unknown as StoreSettings;
}
