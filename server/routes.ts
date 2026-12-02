import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import express from 'express';
import { db, getSettings, UPLOADS_DIR } from './db.ts';
import {
  attachOptionalUser,
  createSession,
  deleteSession,
  hashPassword,
  logAudit,
  rateLimit,
  requireAuth,
  requireRoles,
  verifyPassword,
  type AuthenticatedRequest,
} from './auth.ts';
import type { OrderStatus, PaymentMethod, PaymentStatus, Product, UserRole } from '../src/types.ts';

function slugify(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '') || `item-${Date.now()}`;
}

function hydrateProducts(rows: Array<Record<string, unknown>>, includeCost = false): Product[] {
  if (rows.length === 0) return [];
  const imagesStmt = db.prepare(
    'SELECT id, product_id, image_url, alt_text, sort_order, is_primary FROM product_images WHERE product_id = ? ORDER BY is_primary DESC, sort_order ASC, id ASC'
  );
  const variantsStmt = db.prepare(
    'SELECT id, product_id, sku, size, color, color_hex, price_override_pkr, stock_qty, reserved_qty, low_stock_threshold, active FROM product_variants WHERE product_id = ? ORDER BY id ASC'
  );
  const ratingStmt = db.prepare(
    "SELECT COALESCE(AVG(rating), 0) as avg_rating, COUNT(*) as review_count FROM reviews WHERE product_id = ? AND status = 'approved'"
  );
  const catStmt = db.prepare('SELECT name FROM categories WHERE slug = ?');

  return rows.map((row) => {
    const id = Number(row.id);
    const images = imagesStmt.all(id) as unknown as Product['images'];
    const variants = variantsStmt.all(id) as unknown as Product['variants'];
    const ratingRow = ratingStmt.get(id) as { avg_rating: number; review_count: number };
    const catRow = catStmt.get(String(row.category_slug)) as { name: string } | undefined;

    const product: Product = {
      id,
      name: String(row.name),
      slug: String(row.slug),
      sku: String(row.sku),
      category_slug: String(row.category_slug),
      category_name: catRow?.name || String(row.category_slug),
      collection_name: String(row.collection_name),
      fit: String(row.fit),
      short_description: String(row.short_description),
      description: String(row.description),
      fabric: String(row.fabric),
      care_instructions: String(row.care_instructions),
      price_pkr: Number(row.price_pkr),
      sale_price_pkr: row.sale_price_pkr !== null ? Number(row.sale_price_pkr) : null,
      status: row.status as Product['status'],
      featured: Number(row.featured),
      best_seller: Number(row.best_seller),
      created_at: String(row.created_at),
      images,
      variants,
      avg_rating: Number(Number(ratingRow.avg_rating).toFixed(1)),
      review_count: Number(ratingRow.review_count),
    };
    if (includeCost) {
      product.cost_price_pkr = row.cost_price_pkr !== null ? Number(row.cost_price_pkr) : null;
    }
    return product;
  });
}

function hydrateOrder(orderRow: Record<string, unknown>) {
  const id = Number(orderRow.id);
  const items = db
    .prepare(
      'SELECT id, order_id, product_id, variant_id, product_name, sku, size, color, unit_price_pkr, quantity, image_url FROM order_items WHERE order_id = ?'
    )
    .all(id);
  const timeline = db
    .prepare('SELECT id, order_id, status, note, staff_name, created_at FROM order_timeline WHERE order_id = ? ORDER BY id ASC')
    .all(id);
  return { ...orderRow, items, timeline };
}

function computeShippingFee(city: string, subtotalPkr: number): number {
  const s = getSettings();
  if (subtotalPkr >= s.free_shipping_threshold_pkr) return 0;
  const normalized = city.trim().toLowerCase();
  if (normalized === 'lahore') return s.shipping_lahore_pkr;
  if (normalized === 'karachi') return s.shipping_karachi_pkr;
  if (normalized === 'islamabad' || normalized === 'rawalpindi') return s.shipping_islamabad_pkr;
  return s.shipping_other_pkr;
}

function isSafeImageUrl(url: string): boolean {
  if (url.startsWith('/src/assets/images/') || url.startsWith('/uploads/')) return true;
  return false;
}

function removeUploadedFileIfUnused(imageUrl: string): void {
  if (!imageUrl.startsWith('/uploads/')) return;
  const ref = db.prepare('SELECT COUNT(*) as c FROM product_images WHERE image_url = ?').get(imageUrl) as { c: number };
  if (ref.c > 0) return;
  const filename = path.basename(imageUrl);
  const resolved = path.resolve(UPLOADS_DIR, filename);
  if (resolved.startsWith(UPLOADS_DIR + path.sep) && fs.existsSync(resolved)) {
    fs.unlinkSync(resolved);
  }
}

export function createApiRouter(): express.Router {
  const router = express.Router();
  router.use(attachOptionalUser);

  // ---------------------------------------------------------------------------
  // PUBLIC STOREFRONT & DISCOVERY
  // ---------------------------------------------------------------------------
  router.get('/storefront/bootstrap', (_req, res) => {
    const settings = getSettings();
    const categories = db
      .prepare("SELECT id, name, slug, description, sort_order, status FROM categories WHERE status = 'active' ORDER BY sort_order ASC, id ASC")
      .all();
    const prodRows = db
      .prepare("SELECT * FROM products WHERE status = 'published' ORDER BY featured DESC, id ASC")
      .all() as Array<Record<string, unknown>>;
    const products = hydrateProducts(prodRows, false);
    res.json({ settings, categories, products });
  });

  router.get('/products/:slug', (req, res) => {
    const row = db
      .prepare("SELECT * FROM products WHERE slug = ? AND status = 'published'")
      .get(req.params.slug) as Record<string, unknown> | undefined;
    if (!row) {
      res.status(404).json({ error: 'Product not found.' });
      return;
    }
    const [product] = hydrateProducts([row], false);
    const reviews = db
      .prepare(
        "SELECT id, product_id, user_id, author_name, rating, comment, verified_purchase, status, created_at FROM reviews WHERE product_id = ? AND status = 'approved' ORDER BY id DESC"
      )
      .all(product.id);
    res.json({ product, reviews });
  });

  router.post('/products/:id/reviews', (req: AuthenticatedRequest, res) => {
    const productId = Number(req.params.id);
    const authorName = String(req.body?.authorName || req.user?.name || '').trim();
    const rating = Number(req.body?.rating);
    const comment = String(req.body?.comment || '').trim();

    if (!Number.isInteger(productId) || !authorName || !comment || !Number.isInteger(rating) || rating < 1 || rating > 5) {
      res.status(400).json({ error: 'Please provide your name, a 1-5 rating, and review comments.' });
      return;
    }

    let verifiedPurchase = 0;
    if (req.user) {
      const bought = db
        .prepare(
          `SELECT COUNT(*) as c FROM orders o JOIN order_items oi ON oi.order_id = o.id
           WHERE o.user_id = ? AND oi.product_id = ? AND o.order_status != 'Cancelled'`
        )
        .get(req.user.id, productId) as { c: number };
      if (bought.c > 0) verifiedPurchase = 1;
    }

    const result = db
      .prepare(
        "INSERT INTO reviews (product_id, user_id, author_name, rating, comment, verified_purchase, status) VALUES (?, ?, ?, ?, ?, ?, 'approved')"
      )
      .run(productId, req.user?.id ?? null, authorName.slice(0, 80), rating, comment.slice(0, 800), verifiedPurchase);

    res.status(201).json({ id: Number(result.lastInsertRowid), verified_purchase: verifiedPurchase });
  });

  router.post('/coupons/validate', (req, res) => {
    const code = String(req.body?.code || '').trim().toUpperCase();
    const subtotalPkr = Number(req.body?.subtotalPkr || 0);
    if (!code) {
      res.status(400).json({ error: 'Enter a promo code.' });
      return;
    }
    const coupon = db
      .prepare('SELECT * FROM coupons WHERE code = ? AND active = 1')
      .get(code) as Record<string, unknown> | undefined;

    if (!coupon) {
      res.status(404).json({ error: 'Invalid or inactive coupon code.' });
      return;
    }
    if (coupon.expires_at && new Date(String(coupon.expires_at)).getTime() < Date.now()) {
      res.status(400).json({ error: 'This coupon has expired.' });
      return;
    }
    if (Number(coupon.used_count) >= Number(coupon.max_uses)) {
      res.status(400).json({ error: 'This coupon has reached its redemption limit.' });
      return;
    }
    if (subtotalPkr < Number(coupon.min_order_pkr)) {
      res.status(400).json({
        error: `Minimum order of PKR ${Number(coupon.min_order_pkr).toLocaleString()} required for ${code}.`,
      });
      return;
    }

    const discountPkr =
      coupon.discount_type === 'percent'
        ? Math.round((subtotalPkr * Number(coupon.discount_value)) / 100)
        : Math.min(subtotalPkr, Number(coupon.discount_value));

    res.json({
      code: String(coupon.code),
      discount_type: coupon.discount_type,
      discount_value: Number(coupon.discount_value),
      discount_pkr: discountPkr,
    });
  });

  // ---------------------------------------------------------------------------
  // ATOMIC CHECKOUT, ORDER TRACKING & RETURNS
  // ---------------------------------------------------------------------------
  router.post('/checkout', rateLimit('checkout', 15, 60_000), (req: AuthenticatedRequest, res) => {
    const body = req.body || {};
    const customerName = String(body.customerName || '').trim();
    const customerPhone = String(body.customerPhone || '').trim();
    const customerEmail = String(body.customerEmail || '').trim();
    const city = String(body.city || '').trim();
    const area = String(body.area || '').trim();
    const address = String(body.address || '').trim();
    const deliveryNotes = String(body.deliveryNotes || '').trim();
    const shippingMethod = String(body.shippingMethod || 'Standard Courier').trim();
    const paymentMethod = String(body.paymentMethod || 'COD') as PaymentMethod;
    const paymentReference = String(body.paymentReference || '').trim();
    const couponCode = body.couponCode ? String(body.couponCode).trim().toUpperCase() : null;
    const acceptedPolicies = Boolean(body.acceptedPolicies);
    const itemsInput = Array.isArray(body.items) ? body.items : [];

    if (!customerName || !customerPhone || !city || !area || !address) {
      res.status(400).json({ error: 'Please complete all required delivery details.' });
      return;
    }
    if (!acceptedPolicies) {
      res.status(400).json({ error: 'Please confirm store shipping and return policies before ordering.' });
      return;
    }
    if (itemsInput.length === 0) {
      res.status(400).json({ error: 'Your shopping bag is empty.' });
      return;
    }
    const allowedPayments: PaymentMethod[] = ['COD', 'Bank Transfer', 'JazzCash', 'Easypaisa', 'Card'];
    if (!allowedPayments.includes(paymentMethod)) {
      res.status(400).json({ error: 'Unsupported payment method.' });
      return;
    }

    try {
      db.exec('BEGIN IMMEDIATE');

      let subtotalPkr = 0;
      const verifiedItems: Array<{
        productId: number;
        variantId: number;
        productName: string;
        sku: string;
        size: string;
        color: string;
        unitPricePkr: number;
        quantity: number;
        imageUrl: string;
      }> = [];

      const getVariant = db.prepare(`
        SELECT v.id as variant_id, v.product_id, v.sku, v.size, v.color, v.price_override_pkr, v.stock_qty, v.active,
               p.name as product_name, p.price_pkr, p.sale_price_pkr, p.status as product_status
        FROM product_variants v
        JOIN products p ON p.id = v.product_id
        WHERE v.id = ?
      `);
      const getPrimaryImg = db.prepare(
        'SELECT image_url FROM product_images WHERE product_id = ? ORDER BY is_primary DESC, sort_order ASC LIMIT 1'
      );

      for (const rawItem of itemsInput) {
        const variantId = Number(rawItem?.variantId);
        const qty = Number(rawItem?.quantity);
        if (!Number.isInteger(variantId) || !Number.isInteger(qty) || qty < 1 || qty > 50) {
          throw new Error('Invalid bag item quantity.');
        }

        const row = getVariant.get(variantId) as Record<string, unknown> | undefined;
        if (!row || Number(row.active) !== 1 || row.product_status !== 'published') {
          throw new Error('One of the selected items is no longer available.');
        }

        const available = Number(row.stock_qty);
        if (available < qty) {
          throw new Error(
            `Insufficient stock for ${row.product_name} (${row.size} / ${row.color}). Only ${available} remaining.`
          );
        }

        const unitPrice =
          row.price_override_pkr !== null
            ? Number(row.price_override_pkr)
            : row.sale_price_pkr !== null
              ? Number(row.sale_price_pkr)
              : Number(row.price_pkr);

        const imgRow = getPrimaryImg.get(Number(row.product_id)) as { image_url: string } | undefined;

        subtotalPkr += unitPrice * qty;
        verifiedItems.push({
          productId: Number(row.product_id),
          variantId,
          productName: String(row.product_name),
          sku: String(row.sku),
          size: String(row.size),
          color: String(row.color),
          unitPricePkr: unitPrice,
          quantity: qty,
          imageUrl: imgRow?.image_url || '',
        });
      }

      let discountPkr = 0;
      let appliedCoupon: string | null = null;
      if (couponCode) {
        const coupon = db
          .prepare('SELECT * FROM coupons WHERE code = ? AND active = 1')
          .get(couponCode) as Record<string, unknown> | undefined;
        if (!coupon) throw new Error('Coupon code is no longer valid.');
        if (Number(coupon.used_count) >= Number(coupon.max_uses)) {
          throw new Error('Coupon redemption limit reached.');
        }
        if (subtotalPkr < Number(coupon.min_order_pkr)) {
          throw new Error(`Coupon ${couponCode} requires minimum order of PKR ${coupon.min_order_pkr}.`);
        }
        discountPkr =
          coupon.discount_type === 'percent'
            ? Math.round((subtotalPkr * Number(coupon.discount_value)) / 100)
            : Math.min(subtotalPkr, Number(coupon.discount_value));
        appliedCoupon = String(coupon.code);
        db.prepare('UPDATE coupons SET used_count = used_count + 1 WHERE id = ?').run(Number(coupon.id));
      }

      const baseShipping = computeShippingFee(city, subtotalPkr);
      const shippingFeePkr = shippingMethod === 'Express Courier' && baseShipping > 0 ? baseShipping + 150 : baseShipping;
      const totalPkr = Math.max(0, subtotalPkr - discountPkr + shippingFeePkr);

      const orderNumber = `FBM-${new Date().getFullYear()}-${crypto.randomInt(10000, 99999)}`;
      const paymentStatus: PaymentStatus = paymentMethod === 'Card' ? 'paid' : paymentMethod === 'COD' ? 'unpaid' : 'pending';
      const initialStatus: OrderStatus = 'Pending';

      const orderRes = db
        .prepare(
          `INSERT INTO orders (
            order_number, user_id, customer_name, customer_phone, customer_email, city, area, address,
            delivery_notes, shipping_method, shipping_fee_pkr, subtotal_pkr, discount_pkr, coupon_code,
            total_pkr, payment_method, payment_status, payment_reference, order_status
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
        )
        .run(
          orderNumber,
          req.user?.id ?? null,
          customerName,
          customerPhone,
          customerEmail,
          city,
          area,
          address,
          deliveryNotes,
          shippingMethod,
          shippingFeePkr,
          subtotalPkr,
          discountPkr,
          appliedCoupon,
          totalPkr,
          paymentMethod,
          paymentStatus,
          paymentReference,
          initialStatus
        );

      const orderId = Number(orderRes.lastInsertRowid);
      const insertOrderItem = db.prepare(
        `INSERT INTO order_items (order_id, product_id, variant_id, product_name, sku, size, color, unit_price_pkr, quantity, image_url)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
      );
      const decrementStock = db.prepare(
        'UPDATE product_variants SET stock_qty = stock_qty - ? WHERE id = ? AND stock_qty >= ?'
      );
      const insertMovement = db.prepare(
        'INSERT INTO stock_movements (variant_id, product_id, sku, qty_change, reason, staff_name) VALUES (?, ?, ?, ?, ?, ?)'
      );

      for (const item of verifiedItems) {
        const upd = decrementStock.run(item.quantity, item.variantId, item.quantity);
        if (upd.changes === 0) {
          throw new Error(`Stock changed during checkout for ${item.productName}. Please try again.`);
        }
        insertOrderItem.run(
          orderId,
          item.productId,
          item.variantId,
          item.productName,
          item.sku,
          item.size,
          item.color,
          item.unitPricePkr,
          item.quantity,
          item.imageUrl
        );
        insertMovement.run(
          item.variantId,
          item.productId,
          item.sku,
          -item.quantity,
          `Order ${orderNumber}`,
          customerName
        );
      }

      db.prepare('INSERT INTO order_timeline (order_id, status, note, staff_name) VALUES (?, ?, ?, ?)').run(
        orderId,
        'Pending',
        `Order placed via ${paymentMethod}${paymentReference ? ` (Ref: ${paymentReference})` : ''}`,
        'Storefront Checkout'
      );

      db.exec('COMMIT');

      const createdOrder = db.prepare('SELECT * FROM orders WHERE id = ?').get(orderId) as Record<string, unknown>;
      res.status(201).json({ order: hydrateOrder(createdOrder) });
    } catch (err) {
      try {
        db.exec('ROLLBACK');
      } catch {
        // ignore rollback error
      }
      const message = err instanceof Error ? err.message : 'Unable to place order.';
      res.status(400).json({ error: message });
    }
  });

  router.get('/orders/track', (req: AuthenticatedRequest, res) => {
    const orderNumber = String(req.query.orderNumber || '').trim().toUpperCase();
    const phone = String(req.query.phone || '').trim();
    if (!orderNumber) {
      res.status(400).json({ error: 'Order number is required.' });
      return;
    }

    const orderRow = db
      .prepare('SELECT * FROM orders WHERE UPPER(order_number) = ?')
      .get(orderNumber) as Record<string, unknown> | undefined;

    if (!orderRow) {
      res.status(404).json({ error: 'No order found with that order number.' });
      return;
    }

    const isStaff = req.user && ['admin', 'manager', 'order_staff'].includes(req.user.role);
    const isOwner = req.user && orderRow.user_id && Number(orderRow.user_id) === req.user.id;
    const phoneDigits = phone.replace(/\D/g, '').slice(-7);
    const storedDigits = String(orderRow.customer_phone).replace(/\D/g, '').slice(-7);

    if (!isStaff && !isOwner && (!phoneDigits || phoneDigits !== storedDigits)) {
      res.status(403).json({ error: 'Enter the matching customer mobile number to view this order.' });
      return;
    }

    res.json({ order: hydrateOrder(orderRow) });
  });

  router.post('/returns', (req: AuthenticatedRequest, res) => {
    const orderNumber = String(req.body?.orderNumber || '').trim().toUpperCase();
    const phone = String(req.body?.phone || '').trim();
    const reason = String(req.body?.reason || '').trim();
    if (!orderNumber || !reason) {
      res.status(400).json({ error: 'Order number and return reason are required.' });
      return;
    }
    const orderRow = db
      .prepare('SELECT * FROM orders WHERE UPPER(order_number) = ?')
      .get(orderNumber) as Record<string, unknown> | undefined;
    if (!orderRow) {
      res.status(404).json({ error: 'Order not found.' });
      return;
    }
    const isOwner = req.user && orderRow.user_id && Number(orderRow.user_id) === req.user.id;
    const phoneDigits = phone.replace(/\D/g, '').slice(-7);
    const storedDigits = String(orderRow.customer_phone).replace(/\D/g, '').slice(-7);
    if (!isOwner && (!phoneDigits || phoneDigits !== storedDigits)) {
      res.status(403).json({ error: 'Phone number does not match this order.' });
      return;
    }

    const r = db
      .prepare('INSERT INTO returns (order_id, order_number, customer_name, reason) VALUES (?, ?, ?, ?)')
      .run(Number(orderRow.id), String(orderRow.order_number), String(orderRow.customer_name), reason.slice(0, 600));
    db.prepare("UPDATE orders SET order_status = 'Return Requested', updated_at = datetime('now') WHERE id = ?").run(
      Number(orderRow.id)
    );
    db.prepare('INSERT INTO order_timeline (order_id, status, note, staff_name) VALUES (?, ?, ?, ?)').run(
      Number(orderRow.id),
      'Return Requested',
      reason.slice(0, 300),
      String(orderRow.customer_name)
    );

    res.status(201).json({ id: Number(r.lastInsertRowid) });
  });

  // ---------------------------------------------------------------------------
  // AUTHENTICATION & CUSTOMER ACCOUNT
  // ---------------------------------------------------------------------------
  router.get('/auth/admin-status', (_req, res) => {
    const row = db
      .prepare("SELECT COUNT(*) as c FROM users WHERE role = 'admin' AND status = 'active'")
      .get() as { c: number };
    const passcodeConfigured = Boolean(process.env.ADMIN_PASSCODE && process.env.ADMIN_PASSCODE.trim().length > 0);
    res.json({ hasAdmin: row.c > 0, passcodeConfigured });
  });

  router.post('/auth/claim-admin', rateLimit('claim_admin', 10, 60_000), (req, res) => {
    const name = String(req.body?.name || 'Store Owner').trim();
    const email = String(req.body?.email || '').trim().toLowerCase();
    const password = String(req.body?.password || '');

    if (!email || password.length < 6) {
      res.status(400).json({ error: 'Enter a valid email and a password of at least 6 characters.' });
      return;
    }

    const envPasscode = process.env.ADMIN_PASSCODE?.trim();
    const existingAdmin = db
      .prepare("SELECT id FROM users WHERE role = 'admin' AND status = 'active'")
      .get() as { id: number } | undefined;

    if (existingAdmin) {
      res.status(409).json({ error: 'A Store Admin account is already claimed. Please sign in.' });
      return;
    }
    if (envPasscode && password !== envPasscode) {
      res.status(403).json({ error: 'Passcode must match the configured server ADMIN_PASSCODE.' });
      return;
    }

    const existingEmail = db.prepare('SELECT id FROM users WHERE email = ?').get(email) as { id: number } | undefined;
    const passwordHash = hashPassword(password);
    let userId: number;
    if (existingEmail) {
      db.prepare("UPDATE users SET name = ?, password_hash = ?, role = 'admin', status = 'active' WHERE id = ?").run(
        name,
        passwordHash,
        existingEmail.id
      );
      userId = existingEmail.id;
    } else {
      const ins = db
        .prepare("INSERT INTO users (name, email, password_hash, role, status) VALUES (?, ?, ?, 'admin', 'active')")
        .run(name, email, passwordHash);
      userId = Number(ins.lastInsertRowid);
    }

    const token = createSession(userId);
    const user = db.prepare('SELECT id, name, email, phone, role, status, created_at FROM users WHERE id = ?').get(userId);
    logAudit(name, 'admin', 'CLAIM_ADMIN', email, 'Initial Store Admin account claimed');
    res.status(201).json({ token, user });
  });

  router.post('/auth/register', rateLimit('register', 12, 60_000), (req, res) => {
    const name = String(req.body?.name || '').trim();
    const email = String(req.body?.email || '').trim().toLowerCase();
    const phone = String(req.body?.phone || '').trim();
    const password = String(req.body?.password || '');

    if (!name || !email || password.length < 6) {
      res.status(400).json({ error: 'Name, email, and password (6+ characters) are required.' });
      return;
    }

    const exists = db.prepare('SELECT id FROM users WHERE email = ?').get(email);
    if (exists) {
      res.status(409).json({ error: 'An account with this email already exists.' });
      return;
    }

    const ins = db
      .prepare("INSERT INTO users (name, email, phone, password_hash, role, status) VALUES (?, ?, ?, ?, 'customer', 'active')")
      .run(name, email, phone, hashPassword(password));
    const userId = Number(ins.lastInsertRowid);
    const token = createSession(userId);
    const user = db.prepare('SELECT id, name, email, phone, role, status, created_at FROM users WHERE id = ?').get(userId);
    res.status(201).json({ token, user });
  });

  router.post('/auth/login', rateLimit('login', 15, 60_000), (req, res) => {
    const email = String(req.body?.email || '').trim().toLowerCase();
    const password = String(req.body?.password || '');
    if (!email || !password) {
      res.status(400).json({ error: 'Email and password are required.' });
      return;
    }

    const row = db
      .prepare('SELECT id, name, email, phone, password_hash, role, status, created_at FROM users WHERE email = ?')
      .get(email) as (Record<string, unknown> & { password_hash: string }) | undefined;

    const envPasscode = process.env.ADMIN_PASSCODE?.trim();
    const envPasscodeMatches = Boolean(envPasscode && row?.role === 'admin' && password === envPasscode);

    if (!row || row.status !== 'active' || (!envPasscodeMatches && !verifyPassword(password, row.password_hash))) {
      res.status(401).json({ error: 'Invalid email or password.' });
      return;
    }

    const token = createSession(Number(row.id));
    const user = {
      id: Number(row.id),
      name: String(row.name),
      email: String(row.email),
      phone: String(row.phone),
      role: row.role as UserRole,
      status: row.status as 'active' | 'inactive',
      created_at: String(row.created_at),
    };
    res.json({ token, user });
  });

  router.post('/auth/logout', (req: AuthenticatedRequest, res) => {
    if (req.authToken) deleteSession(req.authToken);
    res.json({ ok: true });
  });

  router.get('/auth/me', requireAuth, (req: AuthenticatedRequest, res) => {
    res.json({ user: req.user });
  });

  router.get('/account/orders', requireAuth, (req: AuthenticatedRequest, res) => {
    const rows = db
      .prepare('SELECT * FROM orders WHERE user_id = ? OR (customer_email != "" AND LOWER(customer_email) = LOWER(?)) ORDER BY id DESC')
      .all(req.user!.id, req.user!.email) as Array<Record<string, unknown>>;
    res.json({ orders: rows.map(hydrateOrder) });
  });

  router.get('/account/addresses', requireAuth, (req: AuthenticatedRequest, res) => {
    const addresses = db
      .prepare('SELECT * FROM customer_addresses WHERE user_id = ? ORDER BY is_default DESC, id DESC')
      .all(req.user!.id);
    res.json({ addresses });
  });

  router.post('/account/addresses', requireAuth, (req: AuthenticatedRequest, res) => {
    const { recipient, phone, city, area, address, isDefault } = req.body || {};
    if (!recipient || !phone || !city || !area || !address) {
      res.status(400).json({ error: 'All address fields are required.' });
      return;
    }
    if (isDefault) {
      db.prepare('UPDATE customer_addresses SET is_default = 0 WHERE user_id = ?').run(req.user!.id);
    }
    const ins = db
      .prepare('INSERT INTO customer_addresses (user_id, recipient, phone, city, area, address, is_default) VALUES (?, ?, ?, ?, ?, ?, ?)')
      .run(req.user!.id, String(recipient), String(phone), String(city), String(area), String(address), isDefault ? 1 : 0);
    res.status(201).json({ id: Number(ins.lastInsertRowid) });
  });

  router.delete('/account/addresses/:id', requireAuth, (req: AuthenticatedRequest, res) => {
    db.prepare('DELETE FROM customer_addresses WHERE id = ? AND user_id = ?').run(Number(req.params.id), req.user!.id);
    res.json({ ok: true });
  });

  router.get('/account/wishlist', requireAuth, (req: AuthenticatedRequest, res) => {
    const rows = db
      .prepare('SELECT product_id FROM wishlists WHERE user_id = ?')
      .all(req.user!.id) as Array<{ product_id: number }>;
    res.json({ productIds: rows.map((r) => r.product_id) });
  });

  router.post('/account/wishlist/:productId', requireAuth, (req: AuthenticatedRequest, res) => {
    const productId = Number(req.params.productId);
    const exists = db
      .prepare('SELECT 1 FROM wishlists WHERE user_id = ? AND product_id = ?')
      .get(req.user!.id, productId);
    if (exists) {
      db.prepare('DELETE FROM wishlists WHERE user_id = ? AND product_id = ?').run(req.user!.id, productId);
      res.json({ wishlisted: false });
    } else {
      db.prepare('INSERT INTO wishlists (user_id, product_id) VALUES (?, ?)').run(req.user!.id, productId);
      res.json({ wishlisted: true });
    }
  });

  // ---------------------------------------------------------------------------
  // ADMIN PORTAL (RBAC PROTECTED)
  // ---------------------------------------------------------------------------
  const staffRoles: UserRole[] = ['admin', 'manager', 'editor', 'order_staff'];
  const catalogRoles: UserRole[] = ['admin', 'manager', 'editor'];
  const inventoryRoles: UserRole[] = ['admin', 'manager'];
  const orderRoles: UserRole[] = ['admin', 'manager', 'order_staff'];

  router.get('/admin/overview', requireRoles(staffRoles), (_req, res) => {
    const todayRow = db
      .prepare("SELECT COALESCE(SUM(total_pkr), 0) as total FROM orders WHERE date(created_at) = date('now') AND order_status != 'Cancelled'")
      .get() as { total: number };
    const weekRow = db
      .prepare("SELECT COALESCE(SUM(total_pkr), 0) as total FROM orders WHERE created_at >= datetime('now', '-7 days') AND order_status != 'Cancelled'")
      .get() as { total: number };
    const monthRow = db
      .prepare("SELECT COALESCE(SUM(total_pkr), 0) as total FROM orders WHERE created_at >= datetime('now', '-30 days') AND order_status != 'Cancelled'")
      .get() as { total: number };
    const aggRow = db
      .prepare(`
        SELECT
          COALESCE(SUM(CASE WHEN order_status != 'Cancelled' THEN subtotal_pkr ELSE 0 END), 0) as gross_sales_pkr,
          COALESCE(SUM(CASE WHEN order_status != 'Cancelled' THEN discount_pkr ELSE 0 END), 0) as total_discounts_pkr,
          COALESCE(SUM(CASE WHEN order_status != 'Cancelled' THEN shipping_fee_pkr ELSE 0 END), 0) as total_shipping_pkr,
          COALESCE(SUM(CASE WHEN order_status = 'Returned / Refunded' THEN total_pkr ELSE 0 END), 0) as refunded_pkr,
          COALESCE(SUM(CASE WHEN order_status NOT IN ('Cancelled', 'Returned / Refunded') THEN total_pkr ELSE 0 END), 0) as net_sales_pkr,
          COUNT(*) as total_orders,
          SUM(CASE WHEN order_status IN ('Pending', 'Confirmed', 'Processing') THEN 1 ELSE 0 END) as pending_orders,
          SUM(CASE WHEN order_status IN ('Shipped', 'Delivered') THEN 1 ELSE 0 END) as fulfilled_orders,
          SUM(CASE WHEN order_status = 'Cancelled' THEN 1 ELSE 0 END) as cancelled_orders
        FROM orders
      `)
      .get() as Record<string, number>;

    const customerStats = db
      .prepare("SELECT COUNT(*) as c FROM users WHERE role = 'customer'")
      .get() as { c: number };
    const repeatStats = db
      .prepare('SELECT COUNT(*) as c FROM (SELECT customer_phone FROM orders GROUP BY customer_phone HAVING COUNT(*) > 1)')
      .get() as { c: number };

    const lowStock = db
      .prepare(`
        SELECT v.id, v.product_id, p.name as product_name, v.sku, v.size, v.color, v.stock_qty, v.low_stock_threshold
        FROM product_variants v
        JOIN products p ON p.id = v.product_id
        WHERE v.stock_qty <= v.low_stock_threshold AND v.active = 1
        ORDER BY v.stock_qty ASC
      `)
      .all();

    const topProducts = db
      .prepare(`
        SELECT oi.product_id, oi.product_name, SUM(oi.quantity) as units_sold, SUM(oi.unit_price_pkr * oi.quantity) as revenue_pkr
        FROM order_items oi
        JOIN orders o ON o.id = oi.order_id
        WHERE o.order_status != 'Cancelled'
        GROUP BY oi.product_id, oi.product_name
        ORDER BY revenue_pkr DESC
        LIMIT 6
      `)
      .all();

    const recentOrders = (
      db.prepare('SELECT * FROM orders ORDER BY id DESC LIMIT 10').all() as Array<Record<string, unknown>>
    ).map(hydrateOrder);

    res.json({
      sales_today_pkr: Number(todayRow.total),
      sales_week_pkr: Number(weekRow.total),
      sales_month_pkr: Number(monthRow.total),
      ...aggRow,
      total_customers: Number(customerStats.c),
      repeat_customers: Number(repeatStats.c),
      low_stock_variants: lowStock,
      top_products: topProducts,
      recent_orders: recentOrders,
    });
  });

  // Upload real product photo (base64 validated)
  router.post('/admin/upload', requireRoles(catalogRoles), (req: AuthenticatedRequest, res) => {
    const dataUrl = String(req.body?.dataUrl || '');
    const match = /^data:image\/(jpeg|jpg|png|webp);base64,([A-Za-z0-9+/=]+)$/.exec(dataUrl);
    if (!match) {
      res.status(400).json({ error: 'Only JPEG, PNG, or WebP images are supported.' });
      return;
    }
    const ext = match[1] === 'jpeg' ? 'jpg' : match[1];
    const buffer = Buffer.from(match[2], 'base64');
    if (buffer.length > 5 * 1024 * 1024) {
      res.status(400).json({ error: 'Image size must not exceed 5 MB.' });
      return;
    }
    const filename = `${crypto.randomUUID()}.${ext}`;
    const dest = path.resolve(UPLOADS_DIR, filename);
    if (!dest.startsWith(UPLOADS_DIR + path.sep)) {
      res.status(400).json({ error: 'Invalid upload destination.' });
      return;
    }
    fs.writeFileSync(dest, buffer);
    const url = `/uploads/${filename}`;
    logAudit(req.user!.name, req.user!.role, 'UPLOAD_IMAGE', url, `Uploaded ${buffer.length} bytes`);
    res.status(201).json({ url });
  });

  // Admin Products CRUD
  router.get('/admin/products', requireRoles(staffRoles), (_req, res) => {
    const rows = db.prepare('SELECT * FROM products ORDER BY id DESC').all() as Array<Record<string, unknown>>;
    res.json({ products: hydrateProducts(rows, true) });
  });

  router.post('/admin/products', requireRoles(catalogRoles), (req: AuthenticatedRequest, res) => {
    const b = req.body || {};
    const name = String(b.name || '').trim();
    const sku = String(b.sku || `FBM-${Date.now().toString().slice(-5)}`).trim().toUpperCase();
    const categorySlug = String(b.category_slug || 'denim-jeans').trim();
    const pricePkr = Number(b.price_pkr);

    if (!name || !Number.isFinite(pricePkr) || pricePkr <= 0) {
      res.status(400).json({ error: 'Product name and valid price (PKR) are required.' });
      return;
    }

    const baseSlug = slugify(name);
    const existingSlug = db.prepare('SELECT id FROM products WHERE slug = ?').get(baseSlug);
    const finalSlug = existingSlug ? `${baseSlug}-${crypto.randomInt(100, 999)}` : baseSlug;

    try {
      db.exec('BEGIN IMMEDIATE');
      const prodRes = db
        .prepare(
          `INSERT INTO products (
            name, slug, sku, category_slug, collection_name, fit, short_description, description,
            fabric, care_instructions, price_pkr, sale_price_pkr, cost_price_pkr, status, featured, best_seller
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
        )
        .run(
          name,
          finalSlug,
          sku,
          categorySlug,
          String(b.collection_name || 'Core Atelier'),
          String(b.fit || 'Regular Fit'),
          String(b.short_description || ''),
          String(b.description || ''),
          String(b.fabric || '100% Cotton'),
          String(b.care_instructions || 'Cold wash inside-out'),
          Math.round(pricePkr),
          b.sale_price_pkr ? Math.round(Number(b.sale_price_pkr)) : null,
          b.cost_price_pkr ? Math.round(Number(b.cost_price_pkr)) : null,
          String(b.status || 'published'),
          b.featured ? 1 : 0,
          b.best_seller ? 1 : 0
        );
      const productId = Number(prodRes.lastInsertRowid);

      const images = Array.isArray(b.images) ? b.images : [];
      images.forEach((img: { image_url?: string; alt_text?: string }, idx: number) => {
        if (img.image_url && isSafeImageUrl(img.image_url)) {
          db.prepare(
            'INSERT INTO product_images (product_id, image_url, alt_text, sort_order, is_primary) VALUES (?, ?, ?, ?, ?)'
          ).run(productId, img.image_url, String(img.alt_text || name), idx, idx === 0 ? 1 : 0);
        }
      });

      const variants = Array.isArray(b.variants) && b.variants.length > 0
        ? b.variants
        : [{ size: 'M', color: 'Raw Indigo', color_hex: '#14233C', stock_qty: 10 }];

      for (const v of variants) {
        const size = String(v.size || 'M').trim();
        const color = String(v.color || 'Raw Indigo').trim();
        const varSku = String(v.sku || `${sku}-${size}-${color.slice(0, 3)}`).toUpperCase().replace(/\s+/g, '-');
        const stockQty = Math.max(0, Math.round(Number(v.stock_qty ?? 0)));
        const vRes = db
          .prepare(
            'INSERT INTO product_variants (product_id, sku, size, color, color_hex, stock_qty, low_stock_threshold) VALUES (?, ?, ?, ?, ?, ?, ?)'
          )
          .run(productId, varSku, size, color, String(v.color_hex || '#14233C'), stockQty, Number(v.low_stock_threshold || 5));

        if (stockQty > 0) {
          db.prepare(
            'INSERT INTO stock_movements (variant_id, product_id, sku, qty_change, reason, staff_name) VALUES (?, ?, ?, ?, ?, ?)'
          ).run(Number(vRes.lastInsertRowid), productId, varSku, stockQty, 'Initial Product Stock', req.user!.name);
        }
      }

      db.exec('COMMIT');
      logAudit(req.user!.name, req.user!.role, 'CREATE_PRODUCT', sku, `Created product "${name}"`);
      const row = db.prepare('SELECT * FROM products WHERE id = ?').get(productId) as Record<string, unknown>;
      res.status(201).json({ product: hydrateProducts([row], true)[0] });
    } catch (err) {
      try {
        db.exec('ROLLBACK');
      } catch {
        // ignore
      }
      res.status(400).json({ error: err instanceof Error ? err.message : 'Unable to create product.' });
    }
  });

  router.patch('/admin/products/:id', requireRoles(catalogRoles), (req: AuthenticatedRequest, res) => {
    const id = Number(req.params.id);
    const existing = db.prepare('SELECT * FROM products WHERE id = ?').get(id) as Record<string, unknown> | undefined;
    if (!existing) {
      res.status(404).json({ error: 'Product not found.' });
      return;
    }
    const b = req.body || {};
    db.prepare(
      `UPDATE products SET
        name = ?, category_slug = ?, collection_name = ?, fit = ?, short_description = ?, description = ?,
        fabric = ?, care_instructions = ?, price_pkr = ?, sale_price_pkr = ?, cost_price_pkr = ?,
        status = ?, featured = ?, best_seller = ?
       WHERE id = ?`
    ).run(
      b.name !== undefined ? String(b.name).trim() : String(existing.name),
      b.category_slug !== undefined ? String(b.category_slug) : String(existing.category_slug),
      b.collection_name !== undefined ? String(b.collection_name) : String(existing.collection_name),
      b.fit !== undefined ? String(b.fit) : String(existing.fit),
      b.short_description !== undefined ? String(b.short_description) : String(existing.short_description),
      b.description !== undefined ? String(b.description) : String(existing.description),
      b.fabric !== undefined ? String(b.fabric) : String(existing.fabric),
      b.care_instructions !== undefined ? String(b.care_instructions) : String(existing.care_instructions),
      b.price_pkr !== undefined ? Math.round(Number(b.price_pkr)) : Number(existing.price_pkr),
      b.sale_price_pkr !== undefined
        ? b.sale_price_pkr
          ? Math.round(Number(b.sale_price_pkr))
          : null
        : existing.sale_price_pkr !== null
          ? Number(existing.sale_price_pkr)
          : null,
      b.cost_price_pkr !== undefined
        ? b.cost_price_pkr
          ? Math.round(Number(b.cost_price_pkr))
          : null
        : existing.cost_price_pkr !== null
          ? Number(existing.cost_price_pkr)
          : null,
      b.status !== undefined ? String(b.status) : String(existing.status),
      b.featured !== undefined ? (b.featured ? 1 : 0) : Number(existing.featured),
      b.best_seller !== undefined ? (b.best_seller ? 1 : 0) : Number(existing.best_seller),
      id
    );
    logAudit(req.user!.name, req.user!.role, 'UPDATE_PRODUCT', String(existing.sku), `Updated product #${id}`);
    const row = db.prepare('SELECT * FROM products WHERE id = ?').get(id) as Record<string, unknown>;
    res.json({ product: hydrateProducts([row], true)[0] });
  });

  router.delete('/admin/products/:id', requireRoles(inventoryRoles), (req: AuthenticatedRequest, res) => {
    const id = Number(req.params.id);
    const existing = db.prepare('SELECT sku, name FROM products WHERE id = ?').get(id) as { sku: string; name: string } | undefined;
    if (!existing) {
      res.status(404).json({ error: 'Product not found.' });
      return;
    }
    const imgs = db.prepare('SELECT image_url FROM product_images WHERE product_id = ?').all(id) as Array<{ image_url: string }>;
    db.prepare('DELETE FROM products WHERE id = ?').run(id);
    for (const img of imgs) removeUploadedFileIfUnused(img.image_url);
    logAudit(req.user!.name, req.user!.role, 'DELETE_PRODUCT', existing.sku, `Deleted product "${existing.name}"`);
    res.json({ ok: true });
  });

  // Add / Delete / Set Primary Product Images
  router.post('/admin/products/:id/images', requireRoles(catalogRoles), (req: AuthenticatedRequest, res) => {
    const productId = Number(req.params.id);
    const imageUrl = String(req.body?.imageUrl || '').trim();
    const altText = String(req.body?.altText || 'Product photo').trim();
    if (!isSafeImageUrl(imageUrl)) {
      res.status(400).json({ error: 'Invalid image path.' });
      return;
    }
    const countRow = db.prepare('SELECT COUNT(*) as c FROM product_images WHERE product_id = ?').get(productId) as { c: number };
    const isPrimary = countRow.c === 0 || req.body?.isPrimary ? 1 : 0;
    if (isPrimary) {
      db.prepare('UPDATE product_images SET is_primary = 0 WHERE product_id = ?').run(productId);
    }
    const ins = db
      .prepare('INSERT INTO product_images (product_id, image_url, alt_text, sort_order, is_primary) VALUES (?, ?, ?, ?, ?)')
      .run(productId, imageUrl, altText, countRow.c, isPrimary);
    logAudit(req.user!.name, req.user!.role, 'ADD_PRODUCT_PIC', `Product #${productId}`, `Added image ${imageUrl}`);
    res.status(201).json({ id: Number(ins.lastInsertRowid), image_url: imageUrl, is_primary: isPrimary });
  });

  router.delete('/admin/products/:id/images/:imageId', requireRoles(catalogRoles), (req: AuthenticatedRequest, res) => {
    const productId = Number(req.params.id);
    const imageId = Number(req.params.imageId);
    const img = db
      .prepare('SELECT id, image_url, is_primary FROM product_images WHERE id = ? AND product_id = ?')
      .get(imageId, productId) as { id: number; image_url: string; is_primary: number } | undefined;
    if (!img) {
      res.status(404).json({ error: 'Picture not found.' });
      return;
    }
    db.prepare('DELETE FROM product_images WHERE id = ?').run(imageId);
    if (img.is_primary) {
      const nextImg = db.prepare('SELECT id FROM product_images WHERE product_id = ? ORDER BY sort_order ASC, id ASC LIMIT 1').get(productId) as { id: number } | undefined;
      if (nextImg) db.prepare('UPDATE product_images SET is_primary = 1 WHERE id = ?').run(nextImg.id);
    }
    removeUploadedFileIfUnused(img.image_url);
    logAudit(req.user!.name, req.user!.role, 'DELETE_PRODUCT_PIC', `Product #${productId}`, `Deleted image ${img.image_url}`);
    res.json({ ok: true });
  });

  router.patch('/admin/products/:id/images/:imageId/primary', requireRoles(catalogRoles), (req: AuthenticatedRequest, res) => {
    const productId = Number(req.params.id);
    const imageId = Number(req.params.imageId);
    db.prepare('UPDATE product_images SET is_primary = 0 WHERE product_id = ?').run(productId);
    db.prepare('UPDATE product_images SET is_primary = 1 WHERE id = ? AND product_id = ?').run(imageId, productId);
    res.json({ ok: true });
  });

  // Add / Adjust / Delete Stock & Variants
  router.post('/admin/products/:id/variants', requireRoles(inventoryRoles), (req: AuthenticatedRequest, res) => {
    const productId = Number(req.params.id);
    const prod = db.prepare('SELECT id, sku FROM products WHERE id = ?').get(productId) as { id: number; sku: string } | undefined;
    if (!prod) {
      res.status(404).json({ error: 'Product not found.' });
      return;
    }
    const size = String(req.body?.size || '').trim();
    const color = String(req.body?.color || '').trim();
    const colorHex = String(req.body?.color_hex || '#14233C').trim();
    const stockQty = Math.max(0, Math.round(Number(req.body?.stock_qty ?? 0)));
    const sku = String(req.body?.sku || `${prod.sku}-${color.slice(0, 3)}-${size}`).toUpperCase().replace(/\s+/g, '-');

    if (!size || !color) {
      res.status(400).json({ error: 'Size and colour are required.' });
      return;
    }

    try {
      const ins = db
        .prepare('INSERT INTO product_variants (product_id, sku, size, color, color_hex, stock_qty) VALUES (?, ?, ?, ?, ?, ?)')
        .run(productId, sku, size, color, colorHex, stockQty);
      const variantId = Number(ins.lastInsertRowid);
      if (stockQty > 0) {
        db.prepare('INSERT INTO stock_movements (variant_id, product_id, sku, qty_change, reason, staff_name) VALUES (?, ?, ?, ?, ?, ?)').run(
          variantId,
          productId,
          sku,
          stockQty,
          'Added Variant Stock',
          req.user!.name
        );
      }
      logAudit(req.user!.name, req.user!.role, 'ADD_VARIANT', sku, `Added ${size} / ${color} (${stockQty} units)`);
      res.status(201).json({ id: variantId, sku });
    } catch (err) {
      res.status(400).json({ error: err instanceof Error ? err.message : 'SKU already exists or invalid variant.' });
    }
  });

  router.post('/admin/variants/:variantId/stock', requireRoles(inventoryRoles), (req: AuthenticatedRequest, res) => {
    const variantId = Number(req.params.variantId);
    const variant = db
      .prepare('SELECT id, product_id, sku, stock_qty FROM product_variants WHERE id = ?')
      .get(variantId) as { id: number; product_id: number; sku: string; stock_qty: number } | undefined;
    if (!variant) {
      res.status(404).json({ error: 'Variant not found.' });
      return;
    }

    const mode = req.body?.mode === 'set' ? 'set' : 'delta';
    const amount = Math.round(Number(req.body?.amount ?? 0));
    const reason = String(req.body?.reason || (amount >= 0 ? 'Manual Stock Addition' : 'Manual Stock Removal')).trim();

    const newQty = mode === 'set' ? Math.max(0, amount) : Math.max(0, variant.stock_qty + amount);
    const actualDelta = newQty - variant.stock_qty;

    db.prepare('UPDATE product_variants SET stock_qty = ? WHERE id = ?').run(newQty, variantId);
    if (actualDelta !== 0) {
      db.prepare('INSERT INTO stock_movements (variant_id, product_id, sku, qty_change, reason, staff_name) VALUES (?, ?, ?, ?, ?, ?)').run(
        variantId,
        variant.product_id,
        variant.sku,
        actualDelta,
        reason,
        req.user!.name
      );
      logAudit(req.user!.name, req.user!.role, 'ADJUST_STOCK', variant.sku, `${actualDelta >= 0 ? '+' : ''}${actualDelta} (${reason})`);
    }
    res.json({ id: variantId, stock_qty: newQty });
  });

  router.delete('/admin/variants/:variantId', requireRoles(inventoryRoles), (req: AuthenticatedRequest, res) => {
    const variantId = Number(req.params.variantId);
    const variant = db
      .prepare('SELECT id, product_id, sku, stock_qty FROM product_variants WHERE id = ?')
      .get(variantId) as { id: number; product_id: number; sku: string; stock_qty: number } | undefined;
    if (!variant) {
      res.status(404).json({ error: 'Variant not found.' });
      return;
    }
    if (variant.stock_qty > 0) {
      db.prepare('INSERT INTO stock_movements (variant_id, product_id, sku, qty_change, reason, staff_name) VALUES (?, ?, ?, ?, ?, ?)').run(
        variantId,
        variant.product_id,
        variant.sku,
        -variant.stock_qty,
        'Variant Deleted from Stock',
        req.user!.name
      );
    }
    db.prepare('DELETE FROM product_variants WHERE id = ?').run(variantId);
    logAudit(req.user!.name, req.user!.role, 'DELETE_VARIANT', variant.sku, `Deleted variant (had ${variant.stock_qty} units)`);
    res.json({ ok: true });
  });

  router.get('/admin/stock-movements', requireRoles(staffRoles), (_req, res) => {
    const rows = db
      .prepare(`
        SELECT sm.*, p.name as product_name
        FROM stock_movements sm
        LEFT JOIN products p ON p.id = sm.product_id
        ORDER BY sm.id DESC
        LIMIT 80
      `)
      .all();
    res.json({ movements: rows });
  });

  // Orders Management
  router.get('/admin/orders', requireRoles(orderRoles), (_req, res) => {
    const rows = db.prepare('SELECT * FROM orders ORDER BY id DESC').all() as Array<Record<string, unknown>>;
    res.json({ orders: rows.map(hydrateOrder) });
  });

  router.patch('/admin/orders/:id', requireRoles(orderRoles), (req: AuthenticatedRequest, res) => {
    const orderId = Number(req.params.id);
    const existing = db.prepare('SELECT * FROM orders WHERE id = ?').get(orderId) as Record<string, unknown> | undefined;
    if (!existing) {
      res.status(404).json({ error: 'Order not found.' });
      return;
    }

    const newStatus = (req.body?.order_status || existing.order_status) as OrderStatus;
    const newPayStatus = (req.body?.payment_status || existing.payment_status) as PaymentStatus;
    const courierName = req.body?.courier_name !== undefined ? String(req.body.courier_name).trim() : String(existing.courier_name);
    const trackingNumber = req.body?.tracking_number !== undefined ? String(req.body.tracking_number).trim() : String(existing.tracking_number);
    const note = String(req.body?.note || '').trim();

    try {
      db.exec('BEGIN IMMEDIATE');
      const wasCancelled = existing.order_status === 'Cancelled';
      const nowCancelled = newStatus === 'Cancelled';

      // Restore variant stock when cancelling an uncancelled order
      if (!wasCancelled && nowCancelled) {
        const items = db.prepare('SELECT product_id, variant_id, sku, quantity FROM order_items WHERE order_id = ?').all(orderId) as Array<{
          product_id: number;
          variant_id: number;
          sku: string;
          quantity: number;
        }>;
        for (const item of items) {
          db.prepare('UPDATE product_variants SET stock_qty = stock_qty + ? WHERE id = ?').run(item.quantity, item.variant_id);
          db.prepare('INSERT INTO stock_movements (variant_id, product_id, sku, qty_change, reason, staff_name) VALUES (?, ?, ?, ?, ?, ?)').run(
            item.variant_id,
            item.product_id,
            item.sku,
            item.quantity,
            `Order ${existing.order_number} Cancelled - Restocked`,
            req.user!.name
          );
        }
      }

      db.prepare(
        `UPDATE orders SET order_status = ?, payment_status = ?, courier_name = ?, tracking_number = ?, updated_at = datetime('now') WHERE id = ?`
      ).run(newStatus, newPayStatus, courierName, trackingNumber, orderId);

      const timelineNote =
        note ||
        (trackingNumber
          ? `Status: ${newStatus} · Courier: ${courierName || 'Courier'} (${trackingNumber})`
          : `Status updated to ${newStatus} · Payment: ${newPayStatus}`);

      db.prepare('INSERT INTO order_timeline (order_id, status, note, staff_name) VALUES (?, ?, ?, ?)').run(
        orderId,
        newStatus,
        timelineNote,
        req.user!.name
      );

      db.exec('COMMIT');
      logAudit(req.user!.name, req.user!.role, 'UPDATE_ORDER', String(existing.order_number), timelineNote);
      const updated = db.prepare('SELECT * FROM orders WHERE id = ?').get(orderId) as Record<string, unknown>;
      res.json({ order: hydrateOrder(updated) });
    } catch (err) {
      try {
        db.exec('ROLLBACK');
      } catch {
        // ignore
      }
      res.status(400).json({ error: err instanceof Error ? err.message : 'Unable to update order.' });
    }
  });

  // Categories CRUD
  router.get('/admin/categories', requireRoles(staffRoles), (_req, res) => {
    res.json({ categories: db.prepare('SELECT * FROM categories ORDER BY sort_order ASC, id ASC').all() });
  });

  router.post('/admin/categories', requireRoles(catalogRoles), (req: AuthenticatedRequest, res) => {
    const name = String(req.body?.name || '').trim();
    const description = String(req.body?.description || '').trim();
    const sortOrder = Number(req.body?.sort_order ?? 10);
    if (!name) {
      res.status(400).json({ error: 'Category name is required.' });
      return;
    }
    const slug = slugify(name);
    const ins = db
      .prepare("INSERT INTO categories (name, slug, description, sort_order, status) VALUES (?, ?, ?, ?, 'active')")
      .run(name, slug, description, sortOrder);
    logAudit(req.user!.name, req.user!.role, 'CREATE_CATEGORY', slug, name);
    res.status(201).json({ id: Number(ins.lastInsertRowid), name, slug });
  });

  router.patch('/admin/categories/:id', requireRoles(catalogRoles), (req: AuthenticatedRequest, res) => {
    const id = Number(req.params.id);
    const { name, description, sort_order, status } = req.body || {};
    db.prepare('UPDATE categories SET name = COALESCE(?, name), description = COALESCE(?, description), sort_order = COALESCE(?, sort_order), status = COALESCE(?, status) WHERE id = ?').run(
      name ?? null,
      description ?? null,
      sort_order !== undefined ? Number(sort_order) : null,
      status ?? null,
      id
    );
    res.json({ ok: true });
  });

  router.delete('/admin/categories/:id', requireRoles(inventoryRoles), (req, res) => {
    db.prepare('DELETE FROM categories WHERE id = ?').run(Number(req.params.id));
    res.json({ ok: true });
  });

  // Coupons CRUD
  router.get('/admin/coupons', requireRoles(staffRoles), (_req, res) => {
    res.json({ coupons: db.prepare('SELECT * FROM coupons ORDER BY id DESC').all() });
  });

  router.post('/admin/coupons', requireRoles(inventoryRoles), (req: AuthenticatedRequest, res) => {
    const code = String(req.body?.code || '').trim().toUpperCase();
    const discountType = req.body?.discount_type === 'fixed' ? 'fixed' : 'percent';
    const discountValue = Math.round(Number(req.body?.discount_value ?? 0));
    const minOrderPkr = Math.round(Number(req.body?.min_order_pkr ?? 0));
    const maxUses = Math.round(Number(req.body?.max_uses ?? 500));
    if (!code || discountValue <= 0) {
      res.status(400).json({ error: 'Coupon code and positive discount value are required.' });
      return;
    }
    try {
      const ins = db
        .prepare('INSERT INTO coupons (code, discount_type, discount_value, min_order_pkr, max_uses, active) VALUES (?, ?, ?, ?, ?, 1)')
        .run(code, discountType, discountValue, minOrderPkr, maxUses);
      logAudit(req.user!.name, req.user!.role, 'CREATE_COUPON', code, `${discountType} ${discountValue}`);
      res.status(201).json({ id: Number(ins.lastInsertRowid) });
    } catch {
      res.status(409).json({ error: 'Coupon code already exists.' });
    }
  });

  router.patch('/admin/coupons/:id', requireRoles(inventoryRoles), (req, res) => {
    db.prepare('UPDATE coupons SET active = ? WHERE id = ?').run(req.body?.active ? 1 : 0, Number(req.params.id));
    res.json({ ok: true });
  });

  router.delete('/admin/coupons/:id', requireRoles(inventoryRoles), (req, res) => {
    db.prepare('DELETE FROM coupons WHERE id = ?').run(Number(req.params.id));
    res.json({ ok: true });
  });

  // Reviews & Returns Moderation
  router.get('/admin/reviews', requireRoles(staffRoles), (_req, res) => {
    const reviews = db
      .prepare('SELECT r.*, p.name as product_name FROM reviews r LEFT JOIN products p ON p.id = r.product_id ORDER BY r.id DESC')
      .all();
    res.json({ reviews });
  });

  router.patch('/admin/reviews/:id', requireRoles(catalogRoles), (req: AuthenticatedRequest, res) => {
    const status = String(req.body?.status || 'approved');
    db.prepare('UPDATE reviews SET status = ? WHERE id = ?').run(status, Number(req.params.id));
    logAudit(req.user!.name, req.user!.role, 'MODERATE_REVIEW', `Review #${req.params.id}`, status);
    res.json({ ok: true });
  });

  router.get('/admin/returns', requireRoles(orderRoles), (_req, res) => {
    res.json({ returns: db.prepare('SELECT * FROM returns ORDER BY id DESC').all() });
  });

  router.patch('/admin/returns/:id', requireRoles(orderRoles), (req: AuthenticatedRequest, res) => {
    const id = Number(req.params.id);
    const status = String(req.body?.status || 'Approved');
    const note = String(req.body?.resolution_note || '');
    db.prepare('UPDATE returns SET status = ?, resolution_note = ? WHERE id = ?').run(status, note, id);
    const ret = db.prepare('SELECT order_id, order_number FROM returns WHERE id = ?').get(id) as { order_id: number; order_number: string } | undefined;
    if (ret && status === 'Resolved') {
      db.prepare("UPDATE orders SET order_status = 'Returned / Refunded', payment_status = 'refunded', updated_at = datetime('now') WHERE id = ?").run(
        ret.order_id
      );
    }
    logAudit(req.user!.name, req.user!.role, 'UPDATE_RETURN', ret?.order_number || `Return #${id}`, `${status}: ${note}`);
    res.json({ ok: true });
  });

  // Customers & Staff / Audit
  router.get('/admin/customers', requireRoles(inventoryRoles), (_req, res) => {
    const customers = db
      .prepare(`
        SELECT o.customer_name as name, o.customer_phone as phone, o.customer_email as email, o.city,
               COUNT(*) as order_count, SUM(o.total_pkr) as total_spent_pkr, MAX(o.created_at) as last_order_at
        FROM orders o
        GROUP BY o.customer_phone
        ORDER BY total_spent_pkr DESC
      `)
      .all();
    res.json({ customers });
  });

  router.get('/admin/settings', requireRoles(staffRoles), (_req, res) => {
    res.json({ settings: getSettings() });
  });

  router.patch('/admin/settings', requireRoles(['admin', 'manager']), (req: AuthenticatedRequest, res) => {
    const updates = req.body || {};
    const upsert = db.prepare('INSERT INTO store_settings (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value');
    for (const [k, v] of Object.entries(updates)) {
      upsert.run(k, JSON.stringify(v));
    }
    logAudit(req.user!.name, req.user!.role, 'UPDATE_SETTINGS', 'Store Settings', Object.keys(updates).join(', '));
    res.json({ settings: getSettings() });
  });

  router.get('/admin/staff', requireRoles(['admin']), (_req, res) => {
    const staff = db
      .prepare("SELECT id, name, email, phone, role, status, created_at FROM users WHERE role != 'customer' ORDER BY id ASC")
      .all();
    res.json({ staff });
  });

  router.post('/admin/staff', requireRoles(['admin']), (req: AuthenticatedRequest, res) => {
    const name = String(req.body?.name || '').trim();
    const email = String(req.body?.email || '').trim().toLowerCase();
    const password = String(req.body?.password || '');
    const role = String(req.body?.role || 'order_staff') as UserRole;
    if (!name || !email || password.length < 6 || !['admin', 'manager', 'editor', 'order_staff'].includes(role)) {
      res.status(400).json({ error: 'Valid name, email, role, and password (6+ chars) required.' });
      return;
    }
    try {
      const ins = db
        .prepare("INSERT INTO users (name, email, password_hash, role, status) VALUES (?, ?, ?, ?, 'active')")
        .run(name, email, hashPassword(password), role);
      logAudit(req.user!.name, req.user!.role, 'CREATE_STAFF', email, `Role: ${role}`);
      res.status(201).json({ id: Number(ins.lastInsertRowid) });
    } catch {
      res.status(409).json({ error: 'Email is already registered.' });
    }
  });

  router.patch('/admin/staff/:id', requireRoles(['admin']), (req: AuthenticatedRequest, res) => {
    const id = Number(req.params.id);
    if (id === req.user!.id && req.body?.status === 'inactive') {
      res.status(400).json({ error: 'You cannot deactivate your own active admin session.' });
      return;
    }
    const role = req.body?.role;
    const status = req.body?.status;
    db.prepare('UPDATE users SET role = COALESCE(?, role), status = COALESCE(?, status) WHERE id = ?').run(
      role ?? null,
      status ?? null,
      id
    );
    logAudit(req.user!.name, req.user!.role, 'UPDATE_STAFF', `User #${id}`, `role=${role || '-'} status=${status || '-'}`);
    res.json({ ok: true });
  });

  router.get('/admin/audit-logs', requireRoles(['admin', 'manager']), (_req, res) => {
    const logs = db.prepare('SELECT * FROM audit_logs ORDER BY id DESC LIMIT 100').all();
    res.json({ logs });
  });

  return router;
}
