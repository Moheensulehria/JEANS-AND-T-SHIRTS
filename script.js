(function () {
  'use strict';

  const STORAGE_KEY = 'fbm_atelier_static_v1';

  const ICONS = {
    bag: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z"/><path d="M3 6h18"/><path d="M16 10a4 4 0 0 1-8 0"/></svg>',
    heart: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/></svg>',
    heartFill: '<svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" stroke-width="1.8"><path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/></svg>',
    search: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>',
    close: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>',
    arrowRight: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14"/><path d="m12 5 7 7-7 7"/></svg>',
    user: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>',
    zoom: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/><line x1="11" y1="8" x2="11" y2="14"/><line x1="8" y1="11" x2="14" y2="11"/></svg>',
    ruler: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M21.3 15.3a2.4 2.4 0 0 1 0 3.4l-2.6 2.6a2.4 2.4 0 0 1-3.4 0L2.7 8.7a2.41 2.41 0 0 1 0-3.4l2.6-2.6a2.41 2.41 0 0 1 3.4 0Z"/><path d="m14.5 12.5 2-2"/><path d="m11.5 9.5 2-2"/><path d="m8.5 6.5 2-2"/><path d="m17.5 15.5 2-2"/></svg>',
    trash: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/></svg>',
    shirt: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M20.38 3.46 16 2a4 4 0 0 1-8 0L3.62 3.46a2 2 0 0 0-1.34 2.23l.58 3.47a1 1 0 0 0 .99.84H6v10c0 1.1.9 2 2 2h8a2 2 0 0 0 2-2V10h2.15a1 1 0 0 0 .99-.84l.58-3.47a2 2 0 0 0-1.34-2.23z"/></svg>',
    star: '<svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" stroke-width="1.5"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>',
    printer: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><polyline points="6 9 6 2 18 2 18 9"/><path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><rect width="12" height="8" x="6" y="14"/></svg>',
  };

  function createSeedState() {
    return {
      settings: {
        store_name: 'FBM Denim Atelier',
        support_email: 'atelier@fbmdenim.pk',
        support_phone: '+92 300 8421900',
        whatsapp_number: '+92 300 8421900',
        hero_headline: 'Selvedge craft, cut for daily wear',
        hero_subheadline:
          'Small-batch 14oz raw denim, washed archive jeans, and heavyweight organic cotton tees tailored in Pakistan with nationwide Cash on Delivery.',
        hero_image: './assets/images/hero_fbm_atelier_1795963014691.jpg',
        promo_banner: 'Complimentary nationwide courier delivery on orders above PKR 12,000 · Use code FBM10 for 10% off',
        free_shipping_threshold_pkr: 12000,
        shipping_lahore_pkr: 250,
        shipping_karachi_pkr: 300,
        shipping_islamabad_pkr: 300,
        shipping_other_pkr: 350,
        bank_transfer_instructions:
          'Meezan Bank · FBM Denim Atelier · IBAN: PK36MEZN0002110104928174 · Share transfer reference below.',
        wallet_instructions:
          'JazzCash / Easypaisa Merchant Till: 0300-8421900 (FBM Denim Atelier). Enter your transaction ID below.',
        cod_enabled: true,
        about_story:
          'Founded on a shuttle-loom standard, FBM Denim Atelier pairs heavyweight Pakistani ring-spun cotton with disciplined pattern cutting. Every pair of jeans and 280gsm tee is finished with antique brass hardware and verified before dispatch.',
        return_policy:
          'Unworn garments with original tags may be exchanged or returned within 14 days of delivery.',
        shipping_policy:
          'Orders confirmed before 3:00 PM PKT dispatch the same business day via TCS or Leopards Courier (2–4 working days).',
        privacy_policy:
          'We collect only the delivery details required to fulfil your order. Payment cards are never stored.',
      },
      categories: [
        { id: 1, name: 'Denim & Jeans', slug: 'denim-jeans', description: 'Raw selvedge and washed denim.', sort_order: 1, status: 'active' },
        { id: 2, name: 'T-Shirts', slug: 't-shirts', description: '280gsm boxy and garment-dyed tees.', sort_order: 2, status: 'active' },
        { id: 3, name: 'Jackets & Outerwear', slug: 'jackets-outerwear', description: 'Structured denim jackets.', sort_order: 3, status: 'active' },
        { id: 4, name: 'Shirts', slug: 'shirts', description: 'Chambray and denim button-downs.', sort_order: 4, status: 'active' },
        { id: 5, name: 'Trousers & Pants', slug: 'trousers-pants', description: 'Twill chinos and cargos.', sort_order: 5, status: 'active' },
        { id: 6, name: 'Hoodies & Sweatshirts', slug: 'hoodies-sweatshirts', description: 'French terry layers.', sort_order: 6, status: 'active' },
      ],
      products: [
        {
          id: 1,
          name: 'Atelier 14oz Raw Selvedge Jeans',
          slug: 'atelier-14oz-raw-selvedge-jeans',
          sku: 'FBM-JNS-001',
          category_slug: 'denim-jeans',
          collection_name: 'Signature Selvedge',
          fit: 'Slim Straight',
          short_description: '14oz unwashed red-line selvedge denim with antique brass rivets and chain-stitched hem.',
          description: 'Cut from 14oz shuttle-loomed indigo denim milled in Faisalabad with reinforced pocket bags and custom brass tack buttons.',
          fabric: '100% Ring-Spun Cotton · 14oz Red-Line Selvedge Twill',
          care_instructions: 'Spot clean or cold soak inside-out. Hang dry away from direct heat.',
          price_pkr: 9800,
          sale_price_pkr: null,
          status: 'published',
          featured: 1,
          best_seller: 1,
          images: [
            { id: 101, image_url: './assets/images/product_selvedge_jeans_1795963014343.jpg', alt_text: 'Atelier 14oz Raw Selvedge Jeans', is_primary: 1 },
            { id: 102, image_url: './assets/images/hero_fbm_atelier_1795963014691.jpg', alt_text: 'Atelier studio display', is_primary: 0 },
          ],
          variants: [
            { id: 1001, sku: 'FBM-JNS-001-IND-30', size: '30', color: 'Raw Indigo', color_hex: '#14233C', stock_qty: 14, low_stock_threshold: 5, active: 1 },
            { id: 1002, sku: 'FBM-JNS-001-IND-32', size: '32', color: 'Raw Indigo', color_hex: '#14233C', stock_qty: 22, low_stock_threshold: 5, active: 1 },
            { id: 1003, sku: 'FBM-JNS-001-IND-34', size: '34', color: 'Raw Indigo', color_hex: '#14233C', stock_qty: 16, low_stock_threshold: 5, active: 1 },
            { id: 1004, sku: 'FBM-JNS-001-IND-36', size: '36', color: 'Raw Indigo', color_hex: '#14233C', stock_qty: 4, low_stock_threshold: 5, active: 1 },
            { id: 1005, sku: 'FBM-JNS-001-OBS-32', size: '32', color: 'Obsidian Rinse', color_hex: '#1C2029', stock_qty: 9, low_stock_threshold: 5, active: 1 },
          ],
        },
        {
          id: 2,
          name: 'Karachi Archive Washed Straight Jeans',
          slug: 'karachi-archive-washed-straight-jeans',
          sku: 'FBM-JNS-002',
          category_slug: 'denim-jeans',
          collection_name: 'Archive Wash',
          fit: 'Straight Fit',
          short_description: 'Enzyme-stone washed vintage slate denim with subtle hand-brushed whiskers.',
          description: 'Straight-leg silhouette offering effortless drape from hip to ankle, softened with an eco-conscious enzyme wash.',
          fabric: '100% Combed Cotton · 12.5oz Rigid-Feel Denim',
          care_instructions: 'Machine wash cold with similar colours. Line dry.',
          price_pkr: 8900,
          sale_price_pkr: 7650,
          status: 'published',
          featured: 1,
          best_seller: 1,
          images: [
            { id: 201, image_url: './assets/images/product_distressed_jeans_1795963016734.jpg', alt_text: 'Karachi Archive Washed Straight Jeans', is_primary: 1 },
          ],
          variants: [
            { id: 2001, sku: 'FBM-JNS-002-SLT-30', size: '30', color: 'Vintage Slate', color_hex: '#4B637E', stock_qty: 11, low_stock_threshold: 5, active: 1 },
            { id: 2002, sku: 'FBM-JNS-002-SLT-32', size: '32', color: 'Vintage Slate', color_hex: '#4B637E', stock_qty: 18, low_stock_threshold: 5, active: 1 },
            { id: 2003, sku: 'FBM-JNS-002-SLT-34', size: '34', color: 'Vintage Slate', color_hex: '#4B637E', stock_qty: 12, low_stock_threshold: 5, active: 1 },
            { id: 2004, sku: 'FBM-JNS-002-SLT-36', size: '36', color: 'Vintage Slate', color_hex: '#4B637E', stock_qty: 7, low_stock_threshold: 5, active: 1 },
          ],
        },
        {
          id: 3,
          name: '280gsm Heavyweight Boxy Tee — Chalk',
          slug: '280gsm-heavyweight-boxy-tee-chalk',
          sku: 'FBM-TEE-001',
          category_slug: 't-shirts',
          collection_name: 'Core Jersey',
          fit: 'Boxy Oversized',
          short_description: 'Architectural 280gsm combed cotton tee with thick 1-inch ribbed neckline.',
          description: 'Knitted from dense 280gsm long-staple Pakistani cotton with dropped shoulders and a collar engineered to hold tension.',
          fabric: '100% Combed Organic Cotton · 280gsm Single Jersey',
          care_instructions: 'Machine wash cold gentle cycle. Lay flat or hang dry.',
          price_pkr: 3600,
          sale_price_pkr: null,
          status: 'published',
          featured: 1,
          best_seller: 1,
          images: [
            { id: 301, image_url: './assets/images/product_heavyweight_tshirt_1795963016060.jpg', alt_text: '280gsm Heavyweight Boxy Tee in Chalk', is_primary: 1 },
          ],
          variants: [
            { id: 3001, sku: 'FBM-TEE-001-CHK-S', size: 'S', color: 'Chalk Off-White', color_hex: '#EFECE6', stock_qty: 15, low_stock_threshold: 5, active: 1 },
            { id: 3002, sku: 'FBM-TEE-001-CHK-M', size: 'M', color: 'Chalk Off-White', color_hex: '#EFECE6', stock_qty: 24, low_stock_threshold: 5, active: 1 },
            { id: 3003, sku: 'FBM-TEE-001-CHK-L', size: 'L', color: 'Chalk Off-White', color_hex: '#EFECE6', stock_qty: 20, low_stock_threshold: 5, active: 1 },
            { id: 3004, sku: 'FBM-TEE-001-CHK-XL', size: 'XL', color: 'Chalk Off-White', color_hex: '#EFECE6', stock_qty: 3, low_stock_threshold: 5, active: 1 },
          ],
        },
        {
          id: 4,
          name: 'Pigment-Dyed Atelier Tee — Deep Indigo',
          slug: 'pigment-dyed-atelier-tee-deep-indigo',
          sku: 'FBM-TEE-002',
          category_slug: 't-shirts',
          collection_name: 'Core Jersey',
          fit: 'Relaxed Fit',
          short_description: 'Garment-dyed charcoal-indigo heavyweight t-shirt with matte sun-faded seam character.',
          description: 'Garment-dyed in small dye lots for nuanced highs and lows along twin-needle hems.',
          fabric: '100% Cotton · 260gsm Pigment-Dyed Jersey',
          care_instructions: 'Wash separately on first cycle in cold water. Dry in shade.',
          price_pkr: 3850,
          sale_price_pkr: 3400,
          status: 'published',
          featured: 1,
          best_seller: 0,
          images: [
            { id: 401, image_url: './assets/images/product_indigo_tee_1795963015553.jpg', alt_text: 'Pigment-Dyed Atelier Tee', is_primary: 1 },
          ],
          variants: [
            { id: 4001, sku: 'FBM-TEE-002-CHR-S', size: 'S', color: 'Charcoal Indigo', color_hex: '#2B333E', stock_qty: 10, low_stock_threshold: 5, active: 1 },
            { id: 4002, sku: 'FBM-TEE-002-CHR-M', size: 'M', color: 'Charcoal Indigo', color_hex: '#2B333E', stock_qty: 19, low_stock_threshold: 5, active: 1 },
            { id: 4003, sku: 'FBM-TEE-002-CHR-L', size: 'L', color: 'Charcoal Indigo', color_hex: '#2B333E', stock_qty: 14, low_stock_threshold: 5, active: 1 },
            { id: 4004, sku: 'FBM-TEE-002-CHR-XL', size: 'XL', color: 'Charcoal Indigo', color_hex: '#2B333E', stock_qty: 8, low_stock_threshold: 5, active: 1 },
          ],
        },
        {
          id: 5,
          name: 'Type-III Raw Selvedge Trucker Jacket',
          slug: 'type-iii-raw-selvedge-trucker-jacket',
          sku: 'FBM-JKT-001',
          category_slug: 'jackets-outerwear',
          collection_name: 'Signature Selvedge',
          fit: 'Tailored Cropped',
          short_description: 'Structured 14oz indigo denim jacket with felled seams, chest flap pockets, and brass shanks.',
          description: 'Flagship outerwear piece constructed from 14oz raw selvedge denim with side welt handwarmer pockets.',
          fabric: '100% Ring-Spun Cotton · 14oz Sanforized Selvedge',
          care_instructions: 'Spot clean or cold hand wash sparingly. Air dry flat.',
          price_pkr: 14500,
          sale_price_pkr: null,
          status: 'published',
          featured: 1,
          best_seller: 1,
          images: [
            { id: 501, image_url: './assets/images/product_denim_jacket_1795963016645.jpg', alt_text: 'Type-III Raw Selvedge Trucker Jacket', is_primary: 1 },
          ],
          variants: [
            { id: 5001, sku: 'FBM-JKT-001-IND-S', size: 'S', color: 'Deep Indigo', color_hex: '#14233C', stock_qty: 6, low_stock_threshold: 5, active: 1 },
            { id: 5002, sku: 'FBM-JKT-001-IND-M', size: 'M', color: 'Deep Indigo', color_hex: '#14233C', stock_qty: 10, low_stock_threshold: 5, active: 1 },
            { id: 5003, sku: 'FBM-JKT-001-IND-L', size: 'L', color: 'Deep Indigo', color_hex: '#14233C', stock_qty: 8, low_stock_threshold: 5, active: 1 },
            { id: 5004, sku: 'FBM-JKT-001-IND-XL', size: 'XL', color: 'Deep Indigo', color_hex: '#14233C', stock_qty: 2, low_stock_threshold: 5, active: 1 },
          ],
        },
        {
          id: 6,
          name: 'Relaxed Tapered Selvedge Jeans — Midnight',
          slug: 'relaxed-tapered-selvedge-jeans-midnight',
          sku: 'FBM-JNS-003',
          category_slug: 'denim-jeans',
          collection_name: 'Signature Selvedge',
          fit: 'Relaxed Tapered',
          short_description: 'Roomier top block with a clean tapered ankle cut for sneakers and boots alike.',
          description: 'Features a comfortable mid-high rise, generous thigh room, and a clean taper below the knee.',
          fabric: '99% Cotton, 1% Comfort Elastane · 13.5oz Dark Indigo',
          care_instructions: 'Cold wash inside-out. Do not tumble dry.',
          price_pkr: 9400,
          sale_price_pkr: null,
          status: 'published',
          featured: 0,
          best_seller: 1,
          images: [
            { id: 601, image_url: './assets/images/product_selvedge_jeans_1795963014343.jpg', alt_text: 'Relaxed Tapered Selvedge Jeans', is_primary: 1 },
            { id: 602, image_url: './assets/images/product_distressed_jeans_1795963016734.jpg', alt_text: 'Alternative wash preview', is_primary: 0 },
          ],
          variants: [
            { id: 6001, sku: 'FBM-JNS-003-MID-30', size: '30', color: 'Midnight Indigo', color_hex: '#101B2E', stock_qty: 9, low_stock_threshold: 5, active: 1 },
            { id: 6002, sku: 'FBM-JNS-003-MID-32', size: '32', color: 'Midnight Indigo', color_hex: '#101B2E', stock_qty: 14, low_stock_threshold: 5, active: 1 },
            { id: 6003, sku: 'FBM-JNS-003-MID-34', size: '34', color: 'Midnight Indigo', color_hex: '#101B2E', stock_qty: 11, low_stock_threshold: 5, active: 1 },
          ],
        },
      ],
      coupons: [
        { id: 1, code: 'FBM10', discount_type: 'percent', discount_value: 10, min_order_pkr: 5000, max_uses: 1000, used_count: 1, active: 1 },
        { id: 2, code: 'ATELIER1000', discount_type: 'fixed', discount_value: 1000, min_order_pkr: 8000, max_uses: 500, used_count: 0, active: 1 },
      ],
      reviews: [
        { id: 1, product_id: 1, author_name: 'Hamza Tariq', rating: 5, comment: 'Heavy 14oz fabric feels substantial and the selvedge cuff looks razor sharp. Delivery to Lahore took 2 days.', verified_purchase: 1, status: 'approved', created_at: '2026-11-20' },
        { id: 2, product_id: 2, author_name: 'Zainab Raza', rating: 5, comment: 'Bought the straight fit in 32 — vintage slate wash is spot on.', verified_purchase: 1, status: 'approved', created_at: '2026-11-22' },
        { id: 3, product_id: 3, author_name: 'Bilal Ahmed', rating: 5, comment: 'Proper thick collar that holds its shape after washing.', verified_purchase: 1, status: 'approved', created_at: '2026-11-24' },
        { id: 4, product_id: 5, author_name: 'Saad Mansoor', rating: 4, comment: 'Structured jacket with great brass hardware.', verified_purchase: 1, status: 'approved', created_at: '2026-11-26' },
      ],
      orders: [
        {
          id: 1,
          order_number: 'FBM-2026-1041',
          user_id: null,
          customer_name: 'Hamza Tariq',
          customer_phone: '03004128911',
          customer_email: 'hamza.t@example.pk',
          city: 'Lahore',
          area: 'DHA Phase 5',
          address: 'House 48-B, Street 9, Sector K',
          delivery_notes: 'Call before arrival',
          shipping_method: 'Express Courier',
          shipping_fee_pkr: 0,
          subtotal_pkr: 13400,
          discount_pkr: 1340,
          coupon_code: 'FBM10',
          total_pkr: 12060,
          payment_method: 'COD',
          payment_status: 'paid',
          payment_reference: '',
          order_status: 'Delivered',
          courier_name: 'TCS Express',
          tracking_number: 'TCS-774829104',
          created_at: new Date(Date.now() - 86400000 * 3).toISOString(),
          items: [
            { id: 1, product_id: 1, variant_id: 1002, product_name: 'Atelier 14oz Raw Selvedge Jeans', sku: 'FBM-JNS-001-IND-32', size: '32', color: 'Raw Indigo', unit_price_pkr: 9800, quantity: 1, image_url: './assets/images/product_selvedge_jeans_1795963014343.jpg' },
            { id: 2, product_id: 3, variant_id: 3002, product_name: '280gsm Heavyweight Boxy Tee — Chalk', sku: 'FBM-TEE-001-CHK-M', size: 'M', color: 'Chalk Off-White', unit_price_pkr: 3600, quantity: 1, image_url: './assets/images/product_heavyweight_tshirt_1795963016060.jpg' },
          ],
          timeline: [
            { id: 1, status: 'Pending', note: 'Order placed via COD', staff_name: 'Customer', created_at: new Date(Date.now() - 86400000 * 3).toISOString() },
            { id: 2, status: 'Shipped', note: 'Dispatched via TCS Express (TCS-774829104)', staff_name: 'Order Desk', created_at: new Date(Date.now() - 86400000 * 2).toISOString() },
            { id: 3, status: 'Delivered', note: 'COD collected & delivered', staff_name: 'TCS Express', created_at: new Date(Date.now() - 86400000).toISOString() },
          ],
        },
        {
          id: 2,
          order_number: 'FBM-2026-1042',
          user_id: null,
          customer_name: 'Amina Farooq',
          customer_phone: '03219981204',
          customer_email: 'amina.f@example.pk',
          city: 'Karachi',
          area: 'Clifton Block 4',
          address: 'Apt 12, Emerald Crest',
          delivery_notes: '',
          shipping_method: 'Standard Courier',
          shipping_fee_pkr: 300,
          subtotal_pkr: 7650,
          discount_pkr: 0,
          coupon_code: null,
          total_pkr: 7950,
          payment_method: 'JazzCash',
          payment_status: 'pending',
          payment_reference: 'JC-992104',
          order_status: 'Confirmed',
          courier_name: '',
          tracking_number: '',
          created_at: new Date().toISOString(),
          items: [
            { id: 3, product_id: 2, variant_id: 2002, product_name: 'Karachi Archive Washed Straight Jeans', sku: 'FBM-JNS-002-SLT-32', size: '32', color: 'Vintage Slate', unit_price_pkr: 7650, quantity: 1, image_url: './assets/images/product_distressed_jeans_1795963016734.jpg' },
          ],
          timeline: [
            { id: 4, status: 'Pending', note: 'Order placed via JazzCash', staff_name: 'Customer', created_at: new Date().toISOString() },
            { id: 5, status: 'Confirmed', note: 'Stock verified and queued for packing', staff_name: 'Order Desk', created_at: new Date().toISOString() },
          ],
        },
      ],
      returns: [],
      stock_movements: [
        { id: 1, sku: 'FBM-JNS-001-IND-32', qty_change: 22, reason: 'Initial Atelier Stock', staff_name: 'System', created_at: new Date().toISOString() },
        { id: 2, sku: 'FBM-TEE-001-CHK-M', qty_change: 24, reason: 'Initial Atelier Stock', staff_name: 'System', created_at: new Date().toISOString() },
      ],
      users: [],
      addresses: [],
      wishlists: {},
      audit_logs: [],
      nextId: 7000,
    };
  }

  function loadStore() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return createSeedState();
      const parsed = JSON.parse(raw);
      if (!parsed || !Array.isArray(parsed.products)) return createSeedState();
      return parsed;
    } catch {
      return createSeedState();
    }
  }

  let db = loadStore();

  function saveStore() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(db));
    } catch {
      showToast('Storage quota reached. Try using smaller product pictures.');
    }
  }

  function nextId() {
    db.nextId = (db.nextId || 7000) + 1;
    return db.nextId;
  }

  const ui = {
    view: 'storefront',
    promoVisible: true,
    search: '',
    category: 'all',
    size: 'all',
    fit: 'all',
    inStockOnly: false,
    sortBy: 'featured',
    currentUserId: null,
    cart: [],
    cartOpen: false,
    checkoutStep: 'bag',
    appliedCoupon: null,
    couponError: '',
    checkoutError: '',
    confirmedOrder: null,
    pdpProductId: null,
    pdpImgIdx: 0,
    pdpZoomed: false,
    pdpColor: '',
    pdpVariantId: 0,
    pdpQty: 1,
    pdpSizeGuide: false,
    pdpUnit: 'in',
    pdpAddedNotice: false,
    pdpReviewMsg: '',
    accountOpen: false,
    accountTab: 'login',
    profileTab: 'orders',
    accountError: '',
    trackedOrder: null,
    trackError: '',
    trackNotice: '',
    showReturnBox: false,
    infoModal: null,
    contactSent: false,
    adminTab: 'overview',
    adminAuthError: '',
    adminExpandedProdId: null,
    showNewProduct: false,
    npImageUrl: '',
    orderFilter: 'ALL',
    toast: '',
    checkoutDraft: {
      name: '',
      phone: '',
      email: '',
      city: 'Lahore',
      area: '',
      address: '',
      notes: '',
      shippingMethod: 'Standard Courier',
      paymentMethod: 'COD',
      paymentRef: '',
    },
  };

  function esc(val) {
    return String(val ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function formatPkr(num) {
    return 'PKR ' + Math.round(Number(num) || 0).toLocaleString('en-PK');
  }

  function primaryImg(product) {
    if (!product || !product.images || product.images.length === 0) return '';
    const p = product.images.find((i) => i.is_primary === 1);
    return (p || product.images[0]).image_url;
  }

  function catName(slug) {
    const c = db.categories.find((x) => x.slug === slug);
    return c ? c.name : slug;
  }

  function currentUser() {
    if (!ui.currentUserId) return null;
    return db.users.find((u) => u.id === ui.currentUserId && u.status === 'active') || null;
  }

  function hasAdminAccount() {
    return db.users.some((u) => u.role === 'admin' && u.status === 'active');
  }

  function showToast(msg) {
    ui.toast = msg;
    render();
    setTimeout(() => {
      if (ui.toast === msg) {
        ui.toast = '';
        render();
      }
    }, 2800);
  }

  async function hashPw(pw) {
    if (window.crypto && window.crypto.subtle) {
      const buf = await window.crypto.subtle.digest('SHA-256', new TextEncoder().encode('fbm-salt:' + pw));
      return Array.from(new Uint8Array(buf)).map((b) => b.toString(16).padStart(2, '0')).join('');
    }
    return 'fbm_' + btoa(pw);
  }

  function addAudit(action, target, details) {
    const u = currentUser();
    db.audit_logs.unshift({
      id: nextId(),
      staff_name: u ? u.name : 'System',
      staff_role: u ? u.role : 'system',
      action,
      target,
      details,
      created_at: new Date().toISOString(),
    });
  }

  function renderImgTag(src, alt, cls) {
    if (!src) {
      return '<div class="img-fallback"><div class="img-fallback-icon">' + ICONS.shirt + '</div><span style="font-size:12px">' + esc(alt) + '</span></div>';
    }
    return '<img src="' + esc(src) + '" alt="' + esc(alt) + '" class="' + esc(cls || '') + '" referrerpolicy="no-referrer" onerror="this.outerHTML=\'<div class=img-fallback><div class=img-fallback-icon>' + ICONS.shirt.replace(/"/g, '&quot;') + '</div><span style=font-size:12px>' + esc(alt).replace(/'/g, '') + '</span></div>\'">';
  }

  function getFilteredProducts() {
    const q = ui.search.trim().toLowerCase();
    const list = db.products.filter((p) => {
      if (p.status !== 'published') return false;
      if (ui.category !== 'all' && p.category_slug !== ui.category) return false;
      if (ui.fit !== 'all' && p.fit !== ui.fit) return false;
      if (ui.size !== 'all' && !p.variants.some((v) => v.size === ui.size && v.stock_qty > 0)) return false;
      if (ui.inStockOnly && !p.variants.some((v) => v.stock_qty > 0)) return false;
      if (q) {
        const hay = [p.name, p.sku, catName(p.category_slug), p.collection_name, p.fit, p.short_description].join(' ').toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
    if (ui.sortBy === 'price_asc') return list.slice().sort((a, b) => (a.sale_price_pkr ?? a.price_pkr) - (b.sale_price_pkr ?? b.price_pkr));
    if (ui.sortBy === 'price_desc') return list.slice().sort((a, b) => (b.sale_price_pkr ?? b.price_pkr) - (a.sale_price_pkr ?? a.price_pkr));
    if (ui.sortBy === 'newest') return list.slice().sort((a, b) => b.id - a.id);
    return list.slice().sort((a, b) => b.featured - a.featured || b.best_seller - a.best_seller);
  }

  function shippingFeeFor(city, subtotal) {
    const s = db.settings;
    if (subtotal >= s.free_shipping_threshold_pkr) return 0;
    const c = (city || '').toLowerCase();
    if (c === 'lahore') return s.shipping_lahore_pkr;
    if (c === 'karachi') return s.shipping_karachi_pkr;
    if (c === 'islamabad' || c === 'rawalpindi') return s.shipping_islamabad_pkr;
    return s.shipping_other_pkr;
  }

  function openPdp(productId) {
    const p = db.products.find((x) => x.id === productId);
    if (!p) return;
    ui.pdpProductId = p.id;
    ui.pdpImgIdx = 0;
    ui.pdpZoomed = false;
    ui.pdpQty = 1;
    ui.pdpSizeGuide = false;
    ui.pdpAddedNotice = false;
    ui.pdpReviewMsg = '';
    const colors = Array.from(new Set(p.variants.map((v) => v.color)));
    ui.pdpColor = colors[0] || '';
    const vars = p.variants.filter((v) => v.color === ui.pdpColor);
    const first = vars.find((v) => v.stock_qty > 0) || vars[0];
    ui.pdpVariantId = first ? first.id : 0;
    render();
  }

  function renderHeader() {
    const bagCount = ui.cart.reduce((s, i) => s + i.quantity, 0);
    const promo = ui.promoVisible && db.settings.promo_banner
      ? '<div class="promo-bar no-print"><span class="promo-bar-text">' + esc(db.settings.promo_banner) + '</span><button type="button" class="promo-dismiss" data-action="dismiss-promo" aria-label="Dismiss announcement">' + ICONS.close + '</button></div>'
      : '';

    return promo +
      '<header class="site-header no-print">' +
        '<div class="container header-inner">' +
          '<button type="button" class="brand-wordmark" data-action="go-home">FBM Denim Atelier</button>' +
          '<nav class="desktop-nav">' +
            '<button type="button" class="nav-link" data-action="jump-cat" data-cat="all">Shop</button>' +
            '<button type="button" class="nav-link" data-action="jump-cat" data-cat="denim-jeans">Jeans</button>' +
            '<button type="button" class="nav-link" data-action="jump-cat" data-cat="t-shirts">T-Shirts</button>' +
            '<button type="button" class="nav-link ' + (ui.view === 'track' ? 'active' : '') + '" data-action="set-view" data-view="track">Track Order</button>' +
            '<button type="button" class="nav-link" data-action="set-view" data-view="admin">Admin</button>' +
          '</nav>' +
          '<div>' +
            '<button type="button" class="bag-btn" data-action="open-cart">' + ICONS.bag + '<span class="tabular-nums">Bag (' + bagCount + ')</span></button>' +
          '</div>' +
        '</div>' +
      '</header>' +
      '<div class="mobile-nav-strip no-print">' +
        '<button type="button" data-action="jump-cat" data-cat="all">Shop</button>' +
        '<button type="button" data-action="jump-cat" data-cat="denim-jeans">Jeans</button>' +
        '<button type="button" data-action="jump-cat" data-cat="t-shirts">T-Shirts</button>' +
        '<button type="button" data-action="set-view" data-view="track">Track Order</button>' +
        '<button type="button" style="color:var(--indigo)" data-action="set-view" data-view="admin">Admin</button>' +
      '</div>';
  }

  function renderStorefront() {
    const s = db.settings;
    const u = currentUser();
    const userWish = u ? (db.wishlists[u.id] || []) : [];
    const sizes = Array.from(new Set(db.products.flatMap((p) => p.variants.map((v) => v.size))));
    const fits = Array.from(new Set(db.products.map((p) => p.fit).filter(Boolean)));
    const items = getFilteredProducts();
    const hasFilters = ui.search || ui.category !== 'all' || ui.size !== 'all' || ui.fit !== 'all' || ui.inStockOnly;

    return '<main>' +
      '<section class="container hero-section">' +
        '<div class="hero-grid">' +
          '<div class="hero-copy">' +
            '<div>' +
              '<div class="hero-kicker">Pakistan Atelier · Raw Selvedge &amp; 280gsm Cotton</div>' +
              '<h1 class="hero-title">' + esc(s.hero_headline) + '</h1>' +
              '<p class="hero-sub">' + esc(s.hero_subheadline) + '</p>' +
            '</div>' +
            '<div>' +
              '<div class="hero-actions">' +
                '<button type="button" class="btn-primary" data-action="scroll-catalogue">Explore Collection ' + ICONS.arrowRight + '</button>' +
                '<button type="button" class="btn-secondary" data-action="open-account">' + ICONS.user + ' ' + esc(u ? u.name : 'Account / Sign In') + '</button>' +
              '</div>' +
              '<div class="hero-trust">' +
                '<span>Cash on Delivery</span><span aria-hidden="true">·</span>' +
                '<span>JazzCash / Easypaisa / Bank IBAN</span><span aria-hidden="true">·</span>' +
                '<span>14-Day Size Exchange</span>' +
              '</div>' +
            '</div>' +
          '</div>' +
          '<div class="hero-media-wrap"><div class="hero-media">' +
            renderImgTag(s.hero_image, 'FBM Denim Atelier raw indigo jeans and cotton tees') +
          '</div></div>' +
        '</div>' +
      '</section>' +

      '<section id="catalogue-section" class="container catalogue-section">' +
        '<div class="catalogue-header">' +
          '<div>' +
            '<div class="section-kicker">Seasonal Collection</div>' +
            '<h2 class="section-title">Denim, T-Shirts &amp; Outerwear</h2>' +
          '</div>' +
          '<div class="search-sort-row">' +
            '<div class="search-box">' + ICONS.search +
              '<input id="search-input" type="search" class="input search-input" value="' + esc(ui.search) + '" placeholder="Search jeans, tee, SKU...">' +
            '</div>' +
            '<select id="sort-select" class="select" style="width:auto" aria-label="Sort products">' +
              '<option value="featured" ' + (ui.sortBy === 'featured' ? 'selected' : '') + '>Sort: Featured</option>' +
              '<option value="newest" ' + (ui.sortBy === 'newest' ? 'selected' : '') + '>Sort: Newest</option>' +
              '<option value="price_asc" ' + (ui.sortBy === 'price_asc' ? 'selected' : '') + '>Price: Low to High</option>' +
              '<option value="price_desc" ' + (ui.sortBy === 'price_desc' ? 'selected' : '') + '>Price: High to Low</option>' +
            '</select>' +
          '</div>' +
        '</div>' +

        '<div class="filter-toolbar">' +
          '<div class="segmented-tabs">' +
            '<button type="button" class="seg-btn ' + (ui.category === 'all' ? 'active' : '') + '" data-action="set-cat" data-cat="all">All Pieces</button>' +
            db.categories.filter((c) => c.status === 'active').map((c) =>
              '<button type="button" class="seg-btn ' + (ui.category === c.slug ? 'active' : '') + '" data-action="set-cat" data-cat="' + esc(c.slug) + '">' + esc(c.name) + '</button>'
            ).join('') +
          '</div>' +
          '<div class="filter-controls">' +
            '<select id="size-filter" class="select filter-select" aria-label="Filter by size"><option value="all">All Sizes</option>' +
              sizes.map((sz) => '<option value="' + esc(sz) + '" ' + (ui.size === sz ? 'selected' : '') + '>Size ' + esc(sz) + '</option>').join('') +
            '</select>' +
            '<select id="fit-filter" class="select filter-select" aria-label="Filter by fit"><option value="all">All Fits</option>' +
              fits.map((ft) => '<option value="' + esc(ft) + '" ' + (ui.fit === ft ? 'selected' : '') + '>' + esc(ft) + '</option>').join('') +
            '</select>' +
            '<label class="stock-check-label"><input id="stock-only-check" type="checkbox" ' + (ui.inStockOnly ? 'checked' : '') + '><span>In Stock Only</span></label>' +
            (hasFilters ? '<button type="button" class="clear-filters-btn" data-action="clear-filters">Clear All</button>' : '') +
          '</div>' +
        '</div>' +

        (items.length === 0
          ? '<div class="panel-card" style="text-align:center;padding:3rem"><p style="font-weight:600">No matching garments found</p><p style="font-size:13px;color:var(--ink-muted);margin:0.5rem 0 1rem">Adjust your size, fit, or category filter.</p><button type="button" class="btn-primary btn-sm" data-action="clear-filters">Reset Filters</button></div>'
          : '<div class="product-grid">' + items.map((p) => {
              const totalStock = p.variants.reduce((sum, v) => sum + v.stock_qty, 0);
              const price = p.sale_price_pkr ?? p.price_pkr;
              const onSale = p.sale_price_pkr !== null && p.sale_price_pkr < p.price_pkr;
              const wished = userWish.includes(p.id);
              return '<article class="product-card">' +
                '<div class="product-media">' +
                  '<button type="button" class="product-media-btn" data-action="open-pdp" data-id="' + p.id + '">' +
                    renderImgTag(primaryImg(p), p.name) +
                  '</button>' +
                  '<button type="button" class="wishlist-fab ' + (wished ? 'active' : '') + '" data-action="toggle-wish" data-id="' + p.id + '" aria-label="Wishlist">' + (wished ? ICONS.heartFill : ICONS.heart) + '</button>' +
                '</div>' +
                '<div class="product-body">' +
                  '<div>' +
                    '<div class="product-meta-row"><span class="product-meta-cat">' + esc(catName(p.category_slug)) + ' · ' + esc(p.fit) + '</span><span class="font-mono" style="font-size:11px;flex-shrink:0">' + (totalStock > 0 ? totalStock + ' in stock' : 'Out of stock') + '</span></div>' +
                    '<button type="button" class="product-title-btn" data-action="open-pdp" data-id="' + p.id + '">' + esc(p.name) + '</button>' +
                    '<p class="product-desc">' + esc(p.short_description) + '</p>' +
                  '</div>' +
                  '<div class="product-footer">' +
                    '<div class="price-group"><span class="price-now tabular-nums">' + formatPkr(price) + '</span>' + (onSale ? '<span class="price-old tabular-nums">' + formatPkr(p.price_pkr) + '</span>' : '') + '</div>' +
                    '<button type="button" class="btn-outline-indigo" data-action="open-pdp" data-id="' + p.id + '">Select Size</button>' +
                  '</div>' +
                '</div>' +
              '</article>';
            }).join('') + '</div>'
        ) +
      '</section>' +

      '<section class="container story-section">' +
        '<div class="story-card">' +
          '<div class="story-copy">' +
            '<div class="section-kicker">The Atelier Standard</div>' +
            '<h2 class="section-title">Milled for longevity, verified by variant</h2>' +
            '<p class="story-text">' + esc(s.about_story) + '</p>' +
          '</div>' +
          '<div class="story-metrics">' +
            '<div class="metric-tile"><div class="metric-val">14oz</div><div class="metric-label">Shuttle-loomed selvedge twill</div></div>' +
            '<div class="metric-tile"><div class="metric-val">280gsm</div><div class="metric-label">Combed long-staple cotton jersey</div></div>' +
            '<div class="metric-tile"><div class="metric-val">2–4 Days</div><div class="metric-label">Courier dispatch across Pakistan</div></div>' +
            '<div class="metric-tile"><div class="metric-val">14 Days</div><div class="metric-label">Size exchange window</div></div>' +
          '</div>' +
        '</div>' +
      '</section>' +
    '</main>';
  }

  function renderFooter() {
    const s = db.settings;
    return '<footer class="site-footer no-print">' +
      '<div class="container footer-grid">' +
        '<div><div class="brand-wordmark" style="font-size:1rem;margin-bottom:0.5rem">FBM Denim Atelier</div><p style="line-height:1.6">Premium selvedge denim, heavyweight cotton tees, and tailored apparel crafted for everyday wear.</p></div>' +
        '<div><div class="footer-col-title">Storefront</div><div class="footer-links">' +
          '<button type="button" data-action="jump-cat" data-cat="denim-jeans">Denim &amp; Jeans</button>' +
          '<button type="button" data-action="jump-cat" data-cat="t-shirts">Heavyweight T-Shirts</button>' +
          '<button type="button" data-action="jump-cat" data-cat="jackets-outerwear">Jackets &amp; Outerwear</button>' +
          '<button type="button" data-action="set-view" data-view="track">Track Your Order</button>' +
        '</div></div>' +
        '<div><div class="footer-col-title">Client Care &amp; Policies</div><div class="footer-links">' +
          '<button type="button" data-action="open-info" data-info="faq">FAQ &amp; Sizing</button>' +
          '<button type="button" data-action="open-info" data-info="shipping">Shipping Policy</button>' +
          '<button type="button" data-action="open-info" data-info="returns">Returns &amp; Exchanges</button>' +
          '<button type="button" data-action="open-info" data-info="privacy">Privacy Policy</button>' +
          '<button type="button" data-action="open-info" data-info="terms">Terms &amp; Conditions</button>' +
        '</div></div>' +
        '<div><div class="footer-col-title">Atelier Support</div><p>' + esc(s.support_email) + '</p><p class="font-mono" style="margin-top:4px">' + esc(s.whatsapp_number) + '</p>' +
          '<div style="margin-top:8px;display:flex;gap:12px">' +
            '<button type="button" style="color:var(--indigo);font-weight:500;text-decoration:underline" data-action="open-info" data-info="contact">Contact Form</button>' +
            '<button type="button" style="color:var(--indigo);font-weight:500;text-decoration:underline" data-action="set-view" data-view="admin">Staff Admin Portal</button>' +
          '</div>' +
        '</div>' +
      '</div>' +
      '<div class="footer-bottom">&copy; ' + new Date().getFullYear() + ' FBM Denim Atelier. All rights reserved.</div>' +
    '</footer>';
  }

  function renderTrackOrder() {
    const o = ui.trackedOrder;
    return '<main class="container-narrow" style="padding-top:3rem;padding-bottom:3rem">' +
      '<div style="margin-bottom:2rem">' +
        '<div class="section-kicker" style="text-transform:uppercase;letter-spacing:0.08em">Order Fulfilment &amp; Returns</div>' +
        '<h1 class="section-title" style="font-size:1.875rem">Track Your Order</h1>' +
        '<p style="font-size:14px;color:var(--ink-muted);margin-top:6px">Try sample orders <strong>FBM-2026-1041</strong> (03004128911) or <strong>FBM-2026-1042</strong> (03219981204), or any order placed in your bag.</p>' +
      '</div>' +
      '<form id="track-form" class="panel-card grid-3" style="margin-bottom:1.5rem;align-items:end">' +
        '<div><label class="form-label">Order Number</label><input id="track-num" required class="input font-mono" style="text-transform:uppercase" value="' + esc(o ? o.order_number : '') + '" placeholder="FBM-2026-1041"></div>' +
        '<div><label class="form-label">Mobile Number</label><input id="track-phone" class="input font-mono" value="' + esc(o ? o.customer_phone : '') + '" placeholder="03004128911"></div>' +
        '<div><button type="submit" class="btn-primary" style="width:100%">Track Order</button></div>' +
      '</form>' +
      (ui.trackError ? '<div class="alert-error" style="margin-bottom:1rem">' + esc(ui.trackError) + '</div>' : '') +
      (ui.trackNotice ? '<div class="alert-info" style="margin-bottom:1rem">' + esc(ui.trackNotice) + '</div>' : '') +
      (o ? '<div class="panel-card" style="padding:1.5rem">' +
        '<div style="display:flex;flex-wrap:wrap;justify-content:space-between;gap:1rem;padding-bottom:1.25rem;border-bottom:1px solid var(--border-hairline)">' +
          '<div><div class="font-mono" style="font-size:12px;color:var(--ink-muted)">' + esc(o.order_number) + '</div>' +
          '<h3 style="font-size:1.25rem;font-weight:600;margin-top:4px">Status: ' + esc(o.order_status) + '</h3>' +
          '<p style="font-size:12px;color:var(--ink-muted);margin-top:4px">' + esc(o.customer_name) + ' · ' + esc(o.city) + ' (' + esc(o.area) + ') · ' + esc(o.payment_method) + ' (' + esc(o.payment_status) + ')</p>' +
          (o.courier_name ? '<p class="font-mono" style="font-size:12px;color:var(--indigo);margin-top:4px">Courier: ' + esc(o.courier_name) + (o.tracking_number ? ' · Tracking: ' + esc(o.tracking_number) : '') + '</p>' : '') +
          '</div>' +
          '<div class="no-print" style="display:flex;gap:0.5rem;align-items:flex-start">' +
            '<button type="button" class="btn-secondary btn-sm" data-action="print-invoice">' + ICONS.printer + ' Print Invoice</button>' +
            (o.order_status !== 'Cancelled' && o.order_status !== 'Returned / Refunded' ? '<button type="button" class="btn-secondary btn-sm" data-action="toggle-return-box">Request Return / Exchange</button>' : '') +
          '</div>' +
        '</div>' +
        (ui.showReturnBox ? '<form id="return-form" style="margin-top:1rem;padding:1rem;background:var(--bg-canvas);border:1px solid var(--border-hairline);border-radius:8px">' +
          '<div style="font-size:13px;font-weight:600;margin-bottom:8px">Submit Return or Exchange Request</div>' +
          '<textarea id="return-reason" required rows="2" class="textarea" placeholder="Describe item condition or desired exchange size..."></textarea>' +
          '<button type="submit" class="btn-primary btn-sm" style="margin-top:8px">Submit Request</button></form>' : '') +
        '<div style="margin-top:1.25rem">' +
          o.items.map((item) => '<div style="display:flex;justify-content:space-between;align-items:center;padding:0.65rem 0;border-bottom:1px solid #f4f2ee;font-size:13px">' +
            '<div style="display:flex;align-items:center;gap:0.75rem"><div style="width:56px;aspect-ratio:4/3;border-radius:4px;overflow:hidden;background:var(--bg-stone)">' + renderImgTag(item.image_url, item.product_name) + '</div>' +
            '<div><div style="font-weight:500">' + esc(item.product_name) + '</div><div style="font-size:12px;color:var(--ink-muted)">Size ' + esc(item.size) + ' · ' + esc(item.color) + ' · Qty ' + item.quantity + '</div></div></div>' +
            '<div class="font-mono tabular-nums" style="font-weight:600">' + formatPkr(item.unit_price_pkr * item.quantity) + '</div>' +
          '</div>').join('') +
        '</div>' +
        '<div class="grid-2" style="margin-top:1.25rem">' +
          '<div><div style="font-size:11px;font-weight:600;color:var(--ink-muted);text-transform:uppercase;margin-bottom:8px">Order Timeline</div>' +
            o.timeline.map((t) => '<div style="display:flex;justify-content:space-between;font-size:12px;padding:6px 0;border-bottom:1px solid #f4f2ee"><div><strong>' + esc(t.status) + '</strong><div style="color:var(--ink-muted)">' + esc(t.note) + '</div></div><span class="font-mono" style="color:var(--ink-subtle)">' + new Date(t.created_at).toLocaleDateString() + '</span></div>').join('') +
          '</div>' +
          '<div style="padding:1rem;background:var(--bg-canvas);border:1px solid var(--border-hairline);border-radius:8px;font-size:12px;height:fit-content">' +
            '<div style="display:flex;justify-content:space-between;margin-bottom:6px"><span>Subtotal</span><span class="font-mono tabular-nums">' + formatPkr(o.subtotal_pkr) + '</span></div>' +
            (o.discount_pkr > 0 ? '<div style="display:flex;justify-content:space-between;margin-bottom:6px;color:var(--indigo)"><span>Discount</span><span class="font-mono tabular-nums">-' + formatPkr(o.discount_pkr) + '</span></div>' : '') +
            '<div style="display:flex;justify-content:space-between;margin-bottom:6px"><span>Shipping</span><span class="font-mono tabular-nums">' + (o.shipping_fee_pkr === 0 ? 'Complimentary' : formatPkr(o.shipping_fee_pkr)) + '</span></div>' +
            '<div style="display:flex;justify-content:space-between;padding-top:8px;border-top:1px solid var(--border-hairline);font-weight:600;font-size:14px"><span>Total</span><span class="font-mono tabular-nums" style="color:var(--indigo)">' + formatPkr(o.total_pkr) + '</span></div>' +
          '</div>' +
        '</div>' +
      '</div>' : '') +
    '</main>';
  }

  function renderPdpModal() {
    const p = db.products.find((x) => x.id === ui.pdpProductId);
    if (!p) return '';
    const colors = Array.from(new Set(p.variants.map((v) => v.color)));
    const colorVars = p.variants.filter((v) => v.color === ui.pdpColor);
    const activeVar = p.variants.find((v) => v.id === ui.pdpVariantId) || colorVars[0] || p.variants[0];
    const price = p.sale_price_pkr ?? p.price_pkr;
    const onSale = p.sale_price_pkr !== null && p.sale_price_pkr < p.price_pkr;
    const discPct = onSale ? Math.round(((p.price_pkr - p.sale_price_pkr) / p.price_pkr) * 100) : 0;
    const activeImg = p.images[ui.pdpImgIdx] ? p.images[ui.pdpImgIdx].image_url : '';
    const reviews = db.reviews.filter((r) => r.product_id === p.id && r.status === 'approved');
    const isBottoms = p.category_slug === 'denim-jeans' || p.category_slug === 'trousers-pants';
    const related = db.products.filter((x) => x.id !== p.id && x.status === 'published').slice(0, 3);
    const u = currentUser();
    const wished = u && (db.wishlists[u.id] || []).includes(p.id);

    return '<div class="modal-backdrop" role="dialog" aria-modal="true">' +
      '<div class="modal-panel">' +
        '<div class="modal-header">' +
          '<div style="font-size:12px;color:var(--ink-muted)">Shop / ' + esc(catName(p.category_slug)) + ' / <strong style="color:var(--ink-primary)">' + esc(p.name) + '</strong></div>' +
          '<button type="button" class="icon-close-btn" data-action="close-pdp" aria-label="Close">' + ICONS.close + '</button>' +
        '</div>' +
        '<div class="pdp-grid">' +
          '<div class="pdp-gallery">' +
            '<div class="pdp-main-frame">' +
              renderImgTag(activeImg, p.name, ui.pdpZoomed ? 'zoomed' : '') +
              '<button type="button" class="zoom-pill-btn" data-action="toggle-pdp-zoom">' + ICONS.zoom + ' ' + (ui.pdpZoomed ? 'Reset Zoom' : 'Zoom') + '</button>' +
            '</div>' +
            (p.images.length > 1 ? '<div class="thumb-strip">' + p.images.map((img, i) =>
              '<button type="button" class="thumb-btn ' + (i === ui.pdpImgIdx ? 'active' : '') + '" data-action="pdp-img" data-idx="' + i + '">' + renderImgTag(img.image_url, img.alt_text) + '</button>'
            ).join('') + '</div>' : '') +
          '</div>' +
          '<div class="pdp-info" style="display:flex;flex-direction:column;gap:1.25rem">' +
            '<div>' +
              '<div style="font-size:12px;color:var(--ink-muted)">' + esc(p.collection_name) + ' · ' + esc(p.fit) + ' · <span class="font-mono">' + esc(activeVar ? activeVar.sku : p.sku) + '</span></div>' +
              '<h2 style="font-size:1.75rem;font-weight:600;margin-top:6px">' + esc(p.name) + '</h2>' +
              '<div style="display:flex;align-items:baseline;gap:0.75rem;margin-top:8px">' +
                '<span class="font-mono tabular-nums" style="font-size:1.25rem;font-weight:600;color:var(--indigo)">' + formatPkr(price) + '</span>' +
                (onSale ? '<span class="price-old tabular-nums">' + formatPkr(p.price_pkr) + '</span><span style="font-size:12px;font-weight:500;color:var(--brass)">Save ' + discPct + '%</span>' : '') +
              '</div>' +
            '</div>' +
            '<p style="font-size:14px;color:var(--ink-body);line-height:1.6">' + esc(p.description || p.short_description) + '</p>' +
            '<div><div style="font-size:12px;font-weight:500;margin-bottom:8px">Colour: <span style="color:var(--ink-muted);font-weight:400">' + esc(ui.pdpColor) + '</span></div>' +
              '<div style="display:flex;flex-wrap:wrap;gap:8px">' + colors.map((c) => {
                const sv = p.variants.find((v) => v.color === c);
                return '<button type="button" class="color-swatch-btn ' + (c === ui.pdpColor ? 'active' : '') + '" data-action="pdp-color" data-color="' + esc(c) + '"><span class="swatch-dot" style="background:' + esc(sv ? sv.color_hex : '#14233C') + '"></span>' + esc(c) + '</button>';
              }).join('') + '</div></div>' +
            '<div>' +
              '<div style="display:flex;justify-content:space-between;font-size:12px;margin-bottom:8px"><span style="font-weight:500">Select Size</span><button type="button" style="color:var(--indigo);font-weight:500;display:inline-flex;align-items:center;gap:4px" data-action="toggle-size-guide">' + ICONS.ruler + ' Size Guide</button></div>' +
              '<div class="size-grid">' + colorVars.map((v) => {
                const oos = v.stock_qty <= 0 || v.active !== 1;
                const sel = activeVar && activeVar.id === v.id;
                return '<button type="button" class="size-box ' + (sel ? 'active' : '') + '" ' + (oos ? 'disabled' : '') + ' data-action="pdp-size" data-vid="' + v.id + '">' +
                  '<div style="font-size:13px;font-weight:500">' + esc(v.size) + '</div>' +
                  '<div class="font-mono tabular-nums" style="font-size:11px;opacity:' + (sel ? '0.85' : '0.7') + '">' + (oos ? 'Sold out' : v.stock_qty + ' left') + '</div>' +
                '</button>';
              }).join('') + '</div>' +
              (ui.pdpSizeGuide ? '<div class="panel-card" style="margin-top:10px;font-size:12px">' +
                '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px"><strong>' + (isBottoms ? 'Denim Waist Guide' : 'Tops Chest Guide') + '</strong>' +
                '<div class="segmented-tabs"><button type="button" class="seg-btn ' + (ui.pdpUnit === 'in' ? 'active' : '') + '" data-action="pdp-unit" data-unit="in">Inches</button><button type="button" class="seg-btn ' + (ui.pdpUnit === 'cm' ? 'active' : '') + '" data-action="pdp-unit" data-unit="cm">CM</button></div></div>' +
                '<table class="data-table font-mono tabular-nums"><thead><tr><th>Size</th><th>' + (isBottoms ? 'Waist' : 'Chest') + '</th><th>' + (isBottoms ? 'Inseam' : 'Length') + '</th></tr></thead><tbody>' +
                (isBottoms
                  ? '<tr><td>30</td><td>' + (ui.pdpUnit === 'in' ? '30.5"' : '77.5 cm') + '</td><td>' + (ui.pdpUnit === 'in' ? '31.5"' : '80.0 cm') + '</td></tr><tr><td>32</td><td>' + (ui.pdpUnit === 'in' ? '32.5"' : '82.5 cm') + '</td><td>' + (ui.pdpUnit === 'in' ? '32.0"' : '81.3 cm') + '</td></tr><tr><td>34</td><td>' + (ui.pdpUnit === 'in' ? '34.5"' : '87.6 cm') + '</td><td>' + (ui.pdpUnit === 'in' ? '32.5"' : '82.5 cm') + '</td></tr>'
                  : '<tr><td>S</td><td>' + (ui.pdpUnit === 'in' ? '42"' : '106.7 cm') + '</td><td>' + (ui.pdpUnit === 'in' ? '27"' : '68.6 cm') + '</td></tr><tr><td>M</td><td>' + (ui.pdpUnit === 'in' ? '44"' : '111.8 cm') + '</td><td>' + (ui.pdpUnit === 'in' ? '28"' : '71.1 cm') + '</td></tr><tr><td>L</td><td>' + (ui.pdpUnit === 'in' ? '46"' : '116.8 cm') + '</td><td>' + (ui.pdpUnit === 'in' ? '29"' : '73.7 cm') + '</td></tr>') +
                '</tbody></table></div>' : '') +
            '</div>' +
            '<div style="display:flex;align-items:center;gap:10px">' +
              '<div class="qty-stepper"><button type="button" data-action="pdp-qty" data-delta="-1">-</button><span class="tabular-nums">' + ui.pdpQty + '</span><button type="button" data-action="pdp-qty" data-delta="1">+</button></div>' +
              '<button type="button" class="btn-primary" style="flex:1" ' + (!activeVar || activeVar.stock_qty < 1 ? 'disabled' : '') + ' data-action="add-to-bag">' +
                (!activeVar || activeVar.stock_qty < 1 ? 'Out of Stock' : ui.pdpAddedNotice ? 'Added to Bag' : 'Add to Bag · ' + formatPkr(price * ui.pdpQty)) +
              '</button>' +
              '<button type="button" class="btn-secondary" style="padding:0.7rem" data-action="toggle-wish" data-id="' + p.id + '" aria-label="Wishlist">' + (wished ? ICONS.heartFill : ICONS.heart) + '</button>' +
            '</div>' +
            '<div style="border-top:1px solid var(--border-hairline);padding-top:1rem;font-size:12px;color:var(--ink-body);display:flex;flex-direction:column;gap:8px">' +
              '<div><strong style="display:block;color:var(--ink-primary)">Fabric &amp; Construction</strong>' + esc(p.fabric) + '</div>' +
              '<div><strong style="display:block;color:var(--ink-primary)">Garment Care</strong>' + esc(p.care_instructions) + '</div>' +
            '</div>' +
          '</div>' +
        '</div>' +
        '<div style="border-top:1px solid var(--border-hairline);padding:1.5rem 2rem;display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:2rem">' +
          '<div style="display:flex;flex-direction:column;gap:12px">' +
            '<h3 style="font-size:1.1rem;font-weight:600">Verified Customer Reviews (' + reviews.length + ')</h3>' +
            reviews.map((r) => '<div class="panel-card" style="padding:0.9rem"><div style="display:flex;justify-content:space-between;font-size:12px;margin-bottom:4px"><strong>' + esc(r.author_name) + '</strong><span style="color:var(--brass)">' + ICONS.star.repeat(r.rating) + '</span></div><p style="font-size:13px;color:var(--ink-body)">' + esc(r.comment) + '</p></div>').join('') +
            '<form id="pdp-review-form" class="panel-card" style="background:var(--bg-stone);display:flex;flex-direction:column;gap:8px">' +
              '<strong style="font-size:13px">Write a Review</strong>' +
              '<div class="grid-2"><input id="rev-name" required class="input" placeholder="Your name"><select id="rev-rating" class="select"><option value="5">5 Stars</option><option value="4">4 Stars</option><option value="3">3 Stars</option><option value="2">2 Stars</option><option value="1">1 Star</option></select></div>' +
              '<textarea id="rev-comment" required rows="2" class="textarea" placeholder="Share sizing and quality feedback..."></textarea>' +
              '<div style="display:flex;align-items:center;justify-content:space-between"><button type="submit" class="btn-primary btn-sm">Submit Review</button>' + (ui.pdpReviewMsg ? '<span style="font-size:12px;color:var(--indigo)">' + esc(ui.pdpReviewMsg) + '</span>' : '') + '</div>' +
            '</form>' +
          '</div>' +
          '<div style="display:flex;flex-direction:column;gap:12px">' +
            '<h3 style="font-size:1.1rem;font-weight:600">Pair With</h3>' +
            related.map((rel) => '<button type="button" class="panel-card" style="display:flex;align-items:center;gap:12px;text-align:left" data-action="open-pdp" data-id="' + rel.id + '"><div style="width:72px;aspect-ratio:4/3;border-radius:4px;overflow:hidden;background:var(--bg-stone);flex-shrink:0">' + renderImgTag(primaryImg(rel), rel.name) + '</div><div><div style="font-size:11px;color:var(--ink-muted)">' + esc(catName(rel.category_slug)) + '</div><div style="font-size:13px;font-weight:600">' + esc(rel.name) + '</div><div class="font-mono" style="font-size:12px;color:var(--indigo)">' + formatPkr(rel.sale_price_pkr ?? rel.price_pkr) + '</div></div></button>').join('') +
          '</div>' +
        '</div>' +
      '</div>' +
    '</div>';
  }

  function renderCartDrawer() {
    if (!ui.cartOpen) return '';
    const s = db.settings;
    const subtotal = ui.cart.reduce((sum, i) => sum + i.unitPricePkr * i.quantity, 0);
    const baseShip = ui.cart.length === 0 ? 0 : shippingFeeFor(ui.checkoutDraft.city, subtotal);
    const shipFee = ui.checkoutDraft.shippingMethod === 'Express Courier' && baseShip > 0 ? baseShip + 150 : baseShip;
    const disc = ui.appliedCoupon ? ui.appliedCoupon.discount_pkr : 0;
    const total = Math.max(0, subtotal - disc + shipFee);
    const count = ui.cart.reduce((sum, i) => sum + i.quantity, 0);

    let bodyHtml = '';
    if (ui.checkoutStep === 'confirmed' && ui.confirmedOrder) {
      const o = ui.confirmedOrder;
      bodyHtml = '<div style="display:flex;flex-direction:column;gap:1.25rem">' +
        '<div class="panel-card"><div style="font-weight:600;color:var(--indigo);margin-bottom:6px">Order ' + esc(o.order_number) + ' Confirmed</div>' +
        '<p style="font-size:13px;color:var(--ink-muted)">Thank you, ' + esc(o.customer_name) + '. Stock is reserved and queued for dispatch to ' + esc(o.city) + '.</p>' +
        '<div class="grid-2" style="margin-top:12px;padding-top:12px;border-top:1px solid var(--border-hairline);font-size:12px"><div><span style="color:var(--ink-muted);display:block">Payment</span><strong>' + esc(o.payment_method) + '</strong></div><div><span style="color:var(--ink-muted);display:block">Total</span><strong class="font-mono" style="color:var(--indigo)">' + formatPkr(o.total_pkr) + '</strong></div></div></div>' +
        '<button type="button" class="btn-primary" style="width:100%" data-action="track-confirmed">Track This Order</button>' +
        '<button type="button" class="btn-secondary" style="width:100%" data-action="close-cart">Continue Shopping</button>' +
      '</div>';
    } else if (ui.cart.length === 0) {
      bodyHtml = '<div style="text-align:center;padding:4rem 1rem"><p style="font-weight:600">Your shopping bag is empty</p><p style="font-size:13px;color:var(--ink-muted);margin-top:6px">Explore raw selvedge jeans and heavyweight tees.</p></div>';
    } else if (ui.checkoutStep === 'bag') {
      bodyHtml = '<div style="display:flex;flex-direction:column;gap:1rem">' +
        '<div class="panel-card" style="padding:0.85rem;font-size:12px">' +
          (subtotal >= s.free_shipping_threshold_pkr
            ? '<span style="color:var(--indigo);font-weight:500">Your order qualifies for complimentary nationwide courier delivery.</span>'
            : '<span style="color:var(--ink-muted)">Add <strong class="font-mono" style="color:var(--ink-primary)">' + formatPkr(s.free_shipping_threshold_pkr - subtotal) + '</strong> more for complimentary delivery.</span>') +
        '</div>' +
        ui.cart.map((item) => '<div class="panel-card" style="padding:0.85rem;display:flex;gap:12px">' +
          '<div style="width:76px;aspect-ratio:4/3;border-radius:4px;overflow:hidden;background:var(--bg-stone);flex-shrink:0">' + renderImgTag(item.imageUrl, item.productName) + '</div>' +
          '<div style="flex:1;min-width:0">' +
            '<div style="display:flex;justify-content:space-between;gap:8px"><strong style="font-size:13px">' + esc(item.productName) + '</strong><button type="button" data-action="cart-remove" data-vid="' + item.variantId + '" aria-label="Remove">' + ICONS.trash + '</button></div>' +
            '<div style="font-size:12px;color:var(--ink-muted)">Size ' + esc(item.size) + ' · ' + esc(item.color) + '</div>' +
            '<div style="display:flex;justify-content:space-between;align-items:center;margin-top:10px">' +
              '<div class="qty-stepper"><button type="button" data-action="cart-qty" data-vid="' + item.variantId + '" data-delta="-1">-</button><span>' + item.quantity + '</span><button type="button" data-action="cart-qty" data-vid="' + item.variantId + '" data-delta="1">+</button></div>' +
              '<span class="font-mono tabular-nums" style="font-size:13px;font-weight:600;color:var(--indigo)">' + formatPkr(item.unitPricePkr * item.quantity) + '</span>' +
            '</div>' +
          '</div>' +
        '</div>').join('') +
        '<div><label class="form-label">Promo Code</label><div style="display:flex;gap:8px"><input id="coupon-code-input" class="input font-mono" style="text-transform:uppercase" placeholder="FBM10" value="' + esc(ui.appliedCoupon ? ui.appliedCoupon.code : '') + '"><button type="button" class="btn-outline-indigo" data-action="apply-coupon">Apply</button></div>' +
        (ui.couponError ? '<p style="font-size:12px;color:var(--danger);margin-top:4px">' + esc(ui.couponError) + '</p>' : '') +
        (ui.appliedCoupon ? '<p style="font-size:12px;color:var(--indigo);margin-top:4px;font-weight:500">' + esc(ui.appliedCoupon.code) + ' applied: -' + formatPkr(ui.appliedCoupon.discount_pkr) + '</p>' : '') +
        '</div>' +
      '</div>';
    } else {
      const d = ui.checkoutDraft;
      const cities = ['Lahore', 'Karachi', 'Islamabad', 'Rawalpindi', 'Faisalabad', 'Multan', 'Peshawar', 'Other City'];
      bodyHtml = '<form id="checkout-form" style="display:flex;flex-direction:column;gap:0.85rem">' +
        '<div class="grid-2">' +
          '<div><label class="form-label">Full Name *</label><input id="co-name" required class="input" value="' + esc(d.name) + '" placeholder="Muhammad Ali"></div>' +
          '<div><label class="form-label">Mobile Number *</label><input id="co-phone" required class="input" value="' + esc(d.phone) + '" placeholder="0300-1234567"></div>' +
        '</div>' +
        '<div><label class="form-label">Email</label><input id="co-email" type="email" class="input" value="' + esc(d.email) + '" placeholder="name@example.com"></div>' +
        '<div class="grid-2">' +
          '<div><label class="form-label">City *</label><select id="co-city" class="select">' + cities.map((c) => '<option value="' + c + '" ' + (d.city === c ? 'selected' : '') + '>' + c + '</option>').join('') + '</select></div>' +
          '<div><label class="form-label">Area / Sector *</label><input id="co-area" required class="input" value="' + esc(d.area) + '" placeholder="DHA Phase 6"></div>' +
        '</div>' +
        '<div><label class="form-label">Street Address *</label><input id="co-addr" required class="input" value="' + esc(d.address) + '" placeholder="House / Flat #, Street"></div>' +
        '<div class="grid-2">' +
          '<div><label class="form-label">Shipping</label><select id="co-ship" class="select"><option value="Standard Courier" ' + (d.shippingMethod === 'Standard Courier' ? 'selected' : '') + '>Standard Courier</option><option value="Express Courier" ' + (d.shippingMethod === 'Express Courier' ? 'selected' : '') + '>Express Courier</option></select></div>' +
          '<div><label class="form-label">Payment</label><select id="co-pay" class="select">' +
            (s.cod_enabled ? '<option value="COD" ' + (d.paymentMethod === 'COD' ? 'selected' : '') + '>Cash on Delivery (COD)</option>' : '') +
            '<option value="Bank Transfer" ' + (d.paymentMethod === 'Bank Transfer' ? 'selected' : '') + '>Bank Transfer</option>' +
            '<option value="JazzCash" ' + (d.paymentMethod === 'JazzCash' ? 'selected' : '') + '>JazzCash</option>' +
            '<option value="Easypaisa" ' + (d.paymentMethod === 'Easypaisa' ? 'selected' : '') + '>Easypaisa</option>' +
            '<option value="Card" ' + (d.paymentMethod === 'Card' ? 'selected' : '') + '>Debit / Credit Card</option>' +
          '</select></div>' +
        '</div>' +
        (d.paymentMethod === 'Bank Transfer' || d.paymentMethod === 'JazzCash' || d.paymentMethod === 'Easypaisa'
          ? '<div class="alert-info"><p style="margin-bottom:6px">' + esc(d.paymentMethod === 'Bank Transfer' ? s.bank_transfer_instructions : s.wallet_instructions) + '</p><input id="co-ref" class="input" value="' + esc(d.paymentRef) + '" placeholder="Transaction / Reference ID"></div>'
          : '') +
        '<label style="display:flex;gap:8px;font-size:12px;color:var(--ink-muted)"><input id="co-policy" type="checkbox" checked><span>I agree to FBM Denim Atelier shipping and 14-day return policies.</span></label>' +
        (ui.checkoutError ? '<div class="alert-error">' + esc(ui.checkoutError) + '</div>' : '') +
      '</form>';
    }

    const footerHtml = ui.checkoutStep !== 'confirmed' && ui.cart.length > 0
      ? '<div class="drawer-footer">' +
          '<div style="font-size:12px;color:var(--ink-muted);display:flex;flex-direction:column;gap:5px;margin-bottom:12px">' +
            '<div style="display:flex;justify-content:space-between"><span>Subtotal</span><span class="font-mono tabular-nums">' + formatPkr(subtotal) + '</span></div>' +
            (disc > 0 ? '<div style="display:flex;justify-content:space-between;color:var(--indigo)"><span>Discount</span><span class="font-mono tabular-nums">-' + formatPkr(disc) + '</span></div>' : '') +
            '<div style="display:flex;justify-content:space-between"><span>Delivery (' + esc(ui.checkoutDraft.city) + ')</span><span class="font-mono tabular-nums">' + (shipFee === 0 ? 'Complimentary' : formatPkr(shipFee)) + '</span></div>' +
            '<div style="display:flex;justify-content:space-between;padding-top:8px;border-top:1px solid var(--border-hairline);font-size:14px;font-weight:600;color:var(--ink-primary)"><span>Total</span><span class="font-mono tabular-nums" style="color:var(--indigo)">' + formatPkr(total) + '</span></div>' +
          '</div>' +
          (ui.checkoutStep === 'bag'
            ? '<button type="button" class="btn-primary" style="width:100%" data-action="go-checkout">Proceed to Checkout</button>'
            : '<div style="display:flex;gap:10px"><button type="button" class="btn-secondary" data-action="back-bag">Back</button><button type="submit" form="checkout-form" class="btn-primary" style="flex:1">Place Order · ' + formatPkr(total) + '</button></div>') +
        '</div>'
      : '';

    return '<div class="drawer-backdrop"><div class="drawer-panel">' +
      '<div class="drawer-header"><div style="display:flex;align-items:center;gap:8px">' + ICONS.bag + '<strong>' + (ui.checkoutStep === 'bag' ? 'Shopping Bag (' + count + ')' : ui.checkoutStep === 'checkout' ? 'Checkout & Delivery' : 'Order Confirmation') + '</strong></div><button type="button" class="icon-close-btn" data-action="close-cart">' + ICONS.close + '</button></div>' +
      '<div class="drawer-body">' + bodyHtml + '</div>' +
      footerHtml +
    '</div></div>';
  }

  function renderAccountModal() {
    if (!ui.accountOpen) return '';
    const u = currentUser();
    const hasAdm = hasAdminAccount();

    let content = '';
    if (!u) {
      content = '<div style="display:flex;flex-direction:column;gap:1rem">' +
        '<div class="segmented-tabs" style="width:fit-content">' +
          '<button type="button" class="seg-btn ' + (ui.accountTab === 'login' ? 'active' : '') + '" data-action="acc-tab" data-tab="login">Sign In</button>' +
          '<button type="button" class="seg-btn ' + (ui.accountTab === 'register' ? 'active' : '') + '" data-action="acc-tab" data-tab="register">Create Customer Account</button>' +
          (!hasAdm ? '<button type="button" class="seg-btn ' + (ui.accountTab === 'claim_admin' ? 'active' : '') + '" data-action="acc-tab" data-tab="claim_admin">Claim Store Admin</button>' : '') +
        '</div>' +
        '<form id="account-auth-form" style="display:flex;flex-direction:column;gap:0.85rem">' +
          (ui.accountTab !== 'login' ? '<div><label class="form-label">Full Name</label><input id="acc-name" required class="input" placeholder="Full Name"></div>' : '') +
          '<div><label class="form-label">Email Address</label><input id="acc-email" required type="email" class="input" placeholder="you@example.com"></div>' +
          (ui.accountTab === 'register' ? '<div><label class="form-label">Mobile Number</label><input id="acc-phone" class="input" placeholder="0300-1234567"></div>' : '') +
          '<div><label class="form-label">Password</label><input id="acc-pw" required type="password" minlength="6" class="input" placeholder="At least 6 characters"></div>' +
          (ui.accountError ? '<div class="alert-error">' + esc(ui.accountError) + '</div>' : '') +
          '<button type="submit" class="btn-primary" style="width:100%">' + (ui.accountTab === 'claim_admin' ? 'Initialize Store Admin' : ui.accountTab === 'register' ? 'Create Account' : 'Sign In') + '</button>' +
        '</form>' +
      '</div>';
    } else {
      const myOrders = db.orders.filter((o) => o.user_id === u.id || (o.customer_email && o.customer_email.toLowerCase() === u.email.toLowerCase()));
      const myAddrs = db.addresses.filter((a) => a.user_id === u.id);
      const myWishIds = db.wishlists[u.id] || [];
      const myWish = db.products.filter((p) => myWishIds.includes(p.id));

      content = '<div style="display:flex;flex-direction:column;gap:1.25rem">' +
        '<div class="panel-card" style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px">' +
          '<div><strong>' + esc(u.name) + '</strong><div style="font-size:12px;color:var(--ink-muted)">' + esc(u.email) + ' · ' + esc(u.role) + '</div></div>' +
          '<div style="display:flex;gap:8px">' +
            (u.role !== 'customer' ? '<button type="button" class="btn-primary btn-sm" data-action="open-admin-from-acc">Admin Portal</button>' : '') +
            '<button type="button" class="btn-secondary btn-sm" data-action="logout">Sign Out</button>' +
          '</div>' +
        '</div>' +
        '<div class="segmented-tabs" style="width:fit-content">' +
          '<button type="button" class="seg-btn ' + (ui.profileTab === 'orders' ? 'active' : '') + '" data-action="prof-tab" data-tab="orders">Orders (' + myOrders.length + ')</button>' +
          '<button type="button" class="seg-btn ' + (ui.profileTab === 'addresses' ? 'active' : '') + '" data-action="prof-tab" data-tab="addresses">Addresses (' + myAddrs.length + ')</button>' +
          '<button type="button" class="seg-btn ' + (ui.profileTab === 'wishlist' ? 'active' : '') + '" data-action="prof-tab" data-tab="wishlist">Wishlist (' + myWish.length + ')</button>' +
        '</div>' +
        (ui.profileTab === 'orders' ? (myOrders.length === 0 ? '<p style="font-size:13px;color:var(--ink-muted)">No orders yet.</p>' : myOrders.map((o) => '<div class="panel-card" style="display:flex;justify-content:space-between;align-items:center"><div><div class="font-mono" style="font-size:12px;color:var(--indigo);font-weight:600">' + esc(o.order_number) + '</div><div style="font-size:13px">' + esc(o.order_status) + ' · ' + formatPkr(o.total_pkr) + '</div></div><button type="button" class="btn-secondary btn-sm" data-action="view-acc-order" data-onum="' + esc(o.order_number) + '">Track</button></div>').join('')) : '') +
        (ui.profileTab === 'addresses' ? '<div style="display:flex;flex-direction:column;gap:10px">' +
          myAddrs.map((a) => '<div class="panel-card" style="display:flex;justify-content:space-between"><div style="font-size:12px"><strong>' + esc(a.recipient) + '</strong><div>' + esc(a.address) + ', ' + esc(a.area) + ', ' + esc(a.city) + '</div><div class="font-mono">' + esc(a.phone) + '</div></div><button type="button" data-action="del-addr" data-id="' + a.id + '">' + ICONS.trash + '</button></div>').join('') +
          '<form id="add-addr-form" class="panel-card" style="display:flex;flex-direction:column;gap:8px"><strong style="font-size:12px">Add Address</strong><div class="grid-2"><input id="ad-rec" required class="input" placeholder="Recipient"><input id="ad-ph" required class="input" placeholder="Phone"><input id="ad-city" required class="input" placeholder="City"><input id="ad-area" required class="input" placeholder="Area"></div><input id="ad-line" required class="input" placeholder="Street Address"><button type="submit" class="btn-primary btn-sm" style="width:fit-content">Save Address</button></form>' +
        '</div>' : '') +
        (ui.profileTab === 'wishlist' ? '<div class="grid-2">' + (myWish.length === 0 ? '<p style="font-size:13px;color:var(--ink-muted)">No saved items.</p>' : myWish.map((p) => '<button type="button" class="panel-card" style="display:flex;gap:10px;align-items:center;text-align:left" data-action="open-pdp-acc" data-id="' + p.id + '"><div style="width:60px;aspect-ratio:4/3;border-radius:4px;overflow:hidden;background:var(--bg-stone)">' + renderImgTag(primaryImg(p), p.name) + '</div><div><div style="font-size:13px;font-weight:600">' + esc(p.name) + '</div><div class="font-mono" style="font-size:12px;color:var(--indigo)">' + formatPkr(p.sale_price_pkr ?? p.price_pkr) + '</div></div></button>').join('')) + '</div>' : '') +
      '</div>';
    }

    return '<div class="modal-backdrop"><div class="modal-panel modal-panel-md">' +
      '<div class="modal-header"><div style="display:flex;align-items:center;gap:8px">' + ICONS.user + '<strong>' + (u ? esc(u.name) : 'Account &amp; Atelier Portal') + '</strong></div><button type="button" class="icon-close-btn" data-action="close-account">' + ICONS.close + '</button></div>' +
      '<div style="padding:1.5rem">' + content + '</div>' +
    '</div></div>';
  }

  function renderInfoModal() {
    if (!ui.infoModal) return '';
    const s = db.settings;
    let title = '';
    let body = '';
    if (ui.infoModal === 'faq') {
      title = 'Frequently Asked Questions';
      body = '<div style="display:flex;flex-direction:column;gap:14px">' +
        '<div><strong>How does raw selvedge sizing fit?</strong><p>True to waist size; relaxes roughly 0.5 inches after 5–7 wears. Check the Size Guide on any garment.</p></div>' +
        '<div><strong>Do you offer Cash on Delivery across Pakistan?</strong><p>Yes, alongside Bank Transfer, JazzCash, Easypaisa, and Card. Orders above ' + formatPkr(s.free_shipping_threshold_pkr) + ' ship free.</p></div>' +
        '<div><strong>How do I exchange a size?</strong><p>Open Track Order, look up your order number, and submit a Return / Size Exchange request within 14 days.</p></div>' +
      '</div>';
    } else if (ui.infoModal === 'contact') {
      title = 'Contact FBM Denim Atelier';
      body = '<div class="panel-card" style="font-size:12px;margin-bottom:12px"><div><strong>Email:</strong> ' + esc(s.support_email) + '</div><div><strong>WhatsApp:</strong> ' + esc(s.whatsapp_number) + '</div></div>' +
        (ui.contactSent ? '<div class="alert-info">Message received. Our team will respond shortly.</div>' : '<form id="contact-form" style="display:flex;flex-direction:column;gap:10px"><input required class="input" placeholder="Your Name"><input required type="email" class="input" placeholder="Email Address"><textarea required rows="3" class="textarea" placeholder="How can we help?"></textarea><button type="submit" class="btn-primary btn-sm" style="width:fit-content">Send Message</button></form>');
    } else {
      title = ui.infoModal === 'shipping' ? 'Shipping Policy' : ui.infoModal === 'returns' ? 'Returns & Exchange Policy' : ui.infoModal === 'privacy' ? 'Privacy Policy' : 'Terms & Conditions';
      const txt = ui.infoModal === 'shipping' ? s.shipping_policy : ui.infoModal === 'returns' ? s.return_policy : ui.infoModal === 'privacy' ? s.privacy_policy : 'All prices are in PKR. Placing an order reserves live stock. Manual transfer references are verified prior to courier dispatch.';
      body = '<p>' + esc(txt) + '</p>';
    }

    return '<div class="modal-backdrop"><div class="modal-panel modal-panel-md">' +
      '<div class="modal-header"><strong>' + title + '</strong><button type="button" class="icon-close-btn" data-action="close-info">' + ICONS.close + '</button></div>' +
      '<div style="padding:1.5rem;font-size:14px;line-height:1.65;color:var(--ink-body)">' + body + '</div>' +
    '</div></div>';
  }

  function renderAdminPortal() {
    const u = currentUser();
    const isStaff = u && u.role !== 'customer';
    if (!isStaff) {
      const hasAdm = hasAdminAccount();
      return '<div style="min-height:80vh;display:flex;align-items:center;justify-content:center;padding:1.5rem">' +
        '<div class="panel-card" style="width:100%;max-width:28rem;padding:1.75rem">' +
          '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:1rem"><strong style="color:var(--indigo)">FBM Atelier Staff Portal</strong><button type="button" style="font-size:12px;color:var(--ink-muted)" data-action="go-home">&larr; Storefront</button></div>' +
          '<h2 style="font-size:1.5rem;font-weight:600">' + (hasAdm ? 'Staff Sign In' : 'Claim Store Admin Account') + '</h2>' +
          '<p style="font-size:12px;color:var(--ink-muted);margin:6px 0 16px">' + (hasAdm ? 'Sign in with an authorised staff account.' : 'Create your Store Owner credentials to manage stock, product pictures, orders, and settings.') + '</p>' +
          '<form id="admin-auth-form" style="display:flex;flex-direction:column;gap:12px">' +
            (!hasAdm ? '<div><label class="form-label">Owner Name</label><input id="adm-name" required class="input" value="Store Owner"></div>' : '') +
            '<div><label class="form-label">Staff Email</label><input id="adm-email" required type="email" class="input" placeholder="owner@fbmdenim.pk"></div>' +
            '<div><label class="form-label">Password</label><input id="adm-pw" required type="password" minlength="6" class="input" placeholder="At least 6 characters"></div>' +
            (ui.adminAuthError ? '<div class="alert-error">' + esc(ui.adminAuthError) + '</div>' : '') +
            '<button type="submit" class="btn-primary" style="width:100%">' + (hasAdm ? 'Sign In to Admin Portal' : 'Claim Store Admin &amp; Enter') + '</button>' +
          '</form>' +
        '</div>' +
      '</div>';
    }

    const tabs = [
      ['overview', 'Overview'],
      ['products', 'Products & Pictures'],
      ['stock', 'Stock & Variants'],
      ['orders', 'Orders'],
      ['catalog', 'Categories & Coupons'],
      ['engagement', 'Reviews & Returns'],
      ['settings', 'CMS, Shipping & Staff'],
    ];

    const nonCancelled = db.orders.filter((o) => o.order_status !== 'Cancelled');
    const netSales = nonCancelled.filter((o) => o.order_status !== 'Returned / Refunded').reduce((s, o) => s + o.total_pkr, 0);
    const pendingOrders = db.orders.filter((o) => ['Pending', 'Confirmed', 'Processing'].includes(o.order_status)).length;
    const lowVariants = db.products.flatMap((p) => p.variants.filter((v) => v.stock_qty <= v.low_stock_threshold).map((v) => ({ p, v })));

    let mainHtml = '';
    if (ui.adminTab === 'overview') {
      mainHtml = '<div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:12px;margin-bottom:1.25rem">' +
        '<div><h1 style="font-size:1.5rem;font-weight:600">Store Operations Overview</h1><p style="font-size:12px;color:var(--ink-muted)">Revenue, orders, and low-stock alerts.</p></div>' +
        '<button type="button" class="btn-primary btn-sm" data-action="adm-tab" data-tab="stock">Manage Stock</button>' +
      '</div>' +
      '<div class="kpi-grid" style="margin-bottom:1.5rem">' +
        '<div class="panel-card"><div style="font-size:12px;color:var(--ink-muted)">Net Sales</div><div class="font-mono tabular-nums" style="font-size:1.25rem;font-weight:600;color:var(--indigo);margin-top:4px">' + formatPkr(netSales) + '</div></div>' +
        '<div class="panel-card"><div style="font-size:12px;color:var(--ink-muted)">Total Orders</div><div class="font-mono tabular-nums" style="font-size:1.25rem;font-weight:600;margin-top:4px">' + db.orders.length + '</div></div>' +
        '<div class="panel-card"><div style="font-size:12px;color:var(--ink-muted)">Pending Fulfilment</div><div class="font-mono tabular-nums" style="font-size:1.25rem;font-weight:600;margin-top:4px">' + pendingOrders + '</div></div>' +
        '<div class="panel-card"><div style="font-size:12px;color:var(--ink-muted)">Low Stock Variants</div><div class="font-mono tabular-nums" style="font-size:1.25rem;font-weight:600;color:var(--brass);margin-top:4px">' + lowVariants.length + '</div></div>' +
      '</div>' +
      '<div class="panel-card"><strong style="font-size:14px">Low Stock Alerts</strong>' +
        (lowVariants.length === 0 ? '<p style="font-size:12px;color:var(--ink-muted);margin-top:8px">All variants are stocked above threshold.</p>' :
        lowVariants.map((item) => '<div style="display:flex;justify-content:space-between;align-items:center;padding:10px 0;border-bottom:1px solid #f4f2ee;font-size:12px"><div><strong>' + esc(item.p.name) + '</strong><div class="font-mono" style="color:var(--ink-muted)">' + esc(item.v.sku) + ' · Size ' + esc(item.v.size) + '</div></div><div style="display:flex;align-items:center;gap:10px"><span class="font-mono" style="color:var(--danger);font-weight:600">' + item.v.stock_qty + ' left</span><button type="button" class="btn-primary btn-sm" data-action="stock-delta" data-vid="' + item.v.id + '" data-delta="10">+10 Stock</button></div></div>').join('')) +
      '</div>';
    } else if (ui.adminTab === 'products') {
      mainHtml = '<div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:12px;margin-bottom:1.25rem">' +
        '<div><h1 style="font-size:1.5rem;font-weight:600">Products &amp; Picture Gallery</h1><p style="font-size:12px;color:var(--ink-muted)">Add products, upload new product pictures, delete pictures, or archive items.</p></div>' +
        '<button type="button" class="btn-primary btn-sm" data-action="toggle-new-prod">+ Add New Product</button>' +
      '</div>' +
      (ui.showNewProduct ? '<form id="new-prod-form" class="panel-card" style="margin-bottom:1.25rem;display:flex;flex-direction:column;gap:10px">' +
        '<strong>Create New Product</strong>' +
        '<div class="grid-3">' +
          '<input id="np-name" required class="input" placeholder="Product Name">' +
          '<input id="np-sku" class="input font-mono" placeholder="SKU (e.g. FBM-JNS-009)">' +
          '<select id="np-cat" class="select">' + db.categories.map((c) => '<option value="' + esc(c.slug) + '">' + esc(c.name) + '</option>').join('') + '</select>' +
          '<input id="np-fit" class="input" value="Slim Straight" placeholder="Fit">' +
          '<input id="np-price" required type="number" class="input font-mono" value="9500" placeholder="Price PKR">' +
          '<input id="np-sale" type="number" class="input font-mono" placeholder="Sale Price (Optional)">' +
          '<input id="np-size" class="input" value="32" placeholder="Initial Size">' +
          '<input id="np-color" class="input" value="Raw Indigo" placeholder="Colour">' +
          '<input id="np-stock" type="number" class="input font-mono" value="15" placeholder="Initial Qty">' +
        '</div>' +
        '<textarea id="np-desc" rows="2" class="textarea" placeholder="Description..."></textarea>' +
        '<div style="display:flex;align-items:center;gap:12px;flex-wrap:wrap"><label class="btn-outline-indigo" style="cursor:pointer">Upload Picture<input id="np-file" type="file" accept="image/*" class="hidden"></label>' + (ui.npImageUrl ? '<span style="font-size:12px;color:var(--indigo)">Picture ready</span>' : '') + '</div>' +
        '<div style="display:flex;gap:8px"><button type="submit" class="btn-primary btn-sm">Save &amp; Publish</button><button type="button" class="btn-secondary btn-sm" data-action="toggle-new-prod">Cancel</button></div>' +
      '</form>' : '') +
      '<div style="display:flex;flex-direction:column;gap:1rem">' +
      db.products.map((p) => {
        const tot = p.variants.reduce((s, v) => s + v.stock_qty, 0);
        const exp = ui.adminExpandedProdId === p.id;
        return '<div class="panel-card">' +
          '<div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:12px">' +
            '<div style="display:flex;align-items:center;gap:12px"><div style="width:76px;aspect-ratio:4/3;border-radius:6px;overflow:hidden;background:var(--bg-stone)">' + renderImgTag(primaryImg(p), p.name) + '</div>' +
              '<div><div class="font-mono" style="font-size:11px;color:var(--ink-muted)">' + esc(p.sku) + ' · ' + esc(catName(p.category_slug)) + ' · ' + esc(p.status) + '</div><strong style="font-size:15px">' + esc(p.name) + '</strong><div class="font-mono" style="font-size:12px;color:var(--indigo)">' + formatPkr(p.sale_price_pkr ?? p.price_pkr) + ' · Stock: ' + tot + ' (' + p.images.length + ' pics)</div></div>' +
            '</div>' +
            '<div style="display:flex;gap:8px;flex-wrap:wrap">' +
              '<button type="button" class="btn-outline-indigo" data-action="adm-exp-pics" data-id="' + p.id + '">' + (exp ? 'Hide Pictures' : 'Manage Pictures') + '</button>' +
              '<button type="button" class="btn-secondary btn-sm" data-action="adm-toggle-pub" data-id="' + p.id + '">' + (p.status === 'published' ? 'Archive' : 'Publish') + '</button>' +
              '<button type="button" class="btn-secondary btn-sm" style="color:var(--danger)" data-action="adm-del-prod" data-id="' + p.id + '">Delete</button>' +
            '</div>' +
          '</div>' +
          (exp ? '<div style="margin-top:1rem;padding-top:1rem;border-top:1px solid var(--border-hairline)">' +
            '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px"><strong style="font-size:12px">Product Pictures (' + p.images.length + ')</strong>' +
            '<label class="btn-primary btn-sm" style="cursor:pointer">+ Add Picture<input type="file" accept="image/*" class="hidden adm-add-pic-input" data-pid="' + p.id + '"></label></div>' +
            '<div class="grid-4">' + p.images.map((img) => '<div style="border:1px solid var(--border-hairline);border-radius:8px;overflow:hidden;background:var(--bg-canvas)"><div style="aspect-ratio:4/3;background:var(--bg-stone)">' + renderImgTag(img.image_url, img.alt_text) + '</div><div style="padding:6px 8px;display:flex;justify-content:space-between;font-size:11px">' + (img.is_primary === 1 ? '<strong style="color:var(--indigo)">Primary</strong>' : '<button type="button" style="text-decoration:underline" data-action="adm-set-prim" data-pid="' + p.id + '" data-iid="' + img.id + '">Set Primary</button>') + '<button type="button" style="color:var(--danger)" data-action="adm-del-pic" data-pid="' + p.id + '" data-iid="' + img.id + '">Delete Pic</button></div></div>').join('') + '</div>' +
          '</div>' : '') +
        '</div>';
      }).join('') + '</div>';
    } else if (ui.adminTab === 'stock') {
      mainHtml = '<div style="margin-bottom:1.25rem"><h1 style="font-size:1.5rem;font-weight:600">Stock &amp; Variant Inventory</h1><p style="font-size:12px;color:var(--ink-muted)">Add stock, remove stock, add new variants, or delete variant stock records.</p></div>' +
      '<form id="add-var-form" class="panel-card" style="margin-bottom:1.25rem;display:grid;grid-template-columns:repeat(auto-fit,minmax(130px,1fr));gap:10px;align-items:end">' +
        '<div><label class="form-label">Product</label><select id="av-pid" class="select">' + db.products.map((p) => '<option value="' + p.id + '">' + esc(p.name) + '</option>').join('') + '</select></div>' +
        '<div><label class="form-label">Size</label><input id="av-size" required class="input" value="32"></div>' +
        '<div><label class="form-label">Colour</label><input id="av-color" required class="input" value="Raw Indigo"></div>' +
        '<div><label class="form-label">Initial Qty</label><input id="av-qty" required type="number" min="0" class="input font-mono" value="10"></div>' +
        '<button type="submit" class="btn-primary btn-sm" style="height:38px">Add Variant</button>' +
      '</form>' +
      '<div class="data-table-wrap" style="margin-bottom:1.5rem"><table class="data-table"><thead><tr><th>Product</th><th>SKU</th><th>Size / Colour</th><th>In Stock</th><th>Add / Remove Stock</th><th style="text-align:right">Delete Variant</th></tr></thead><tbody>' +
      db.products.flatMap((p) => p.variants.map((v) =>
        '<tr><td style="font-weight:500">' + esc(p.name) + '</td><td class="font-mono" style="color:var(--ink-muted)">' + esc(v.sku) + '</td><td>Size ' + esc(v.size) + ' · ' + esc(v.color) + '</td>' +
        '<td class="font-mono tabular-nums" style="font-weight:600;color:' + (v.stock_qty <= v.low_stock_threshold ? 'var(--danger)' : 'var(--indigo)') + '">' + v.stock_qty + '</td>' +
        '<td><div style="display:flex;align-items:center;gap:6px"><button type="button" class="btn-secondary btn-sm" data-action="stock-delta" data-vid="' + v.id + '" data-delta="-1">-1</button><button type="button" class="btn-secondary btn-sm" data-action="stock-delta" data-vid="' + v.id + '" data-delta="1">+1</button><input id="sq-' + v.id + '" type="number" min="1" value="5" class="input font-mono" style="width:56px;padding:4px;text-align:center"><button type="button" class="btn-primary btn-sm" data-action="stock-custom" data-vid="' + v.id + '" data-sign="1">Add</button><button type="button" class="btn-secondary btn-sm" style="color:var(--danger)" data-action="stock-custom" data-vid="' + v.id + '" data-sign="-1">Remove</button></div></td>' +
        '<td style="text-align:right"><button type="button" style="color:var(--danger)" data-action="del-var" data-vid="' + v.id + '">Delete Stock</button></td></tr>'
      )).join('') + '</tbody></table></div>' +
      '<div class="panel-card"><strong style="font-size:14px">Stock Movement History</strong><div style="max-height:240px;overflow-y:auto;margin-top:8px">' +
      db.stock_movements.slice(0, 50).map((m) => '<div style="display:flex;justify-content:space-between;padding:6px 0;border-bottom:1px solid #f4f2ee;font-size:12px"><div><strong class="font-mono">' + esc(m.sku) + '</strong> <span style="color:var(--ink-muted)">' + esc(m.reason) + '</span></div><span class="font-mono" style="font-weight:600;color:' + (m.qty_change >= 0 ? 'var(--indigo)' : 'var(--danger)') + '">' + (m.qty_change >= 0 ? '+' + m.qty_change : m.qty_change) + '</span></div>').join('') +
      '</div></div>';
    } else if (ui.adminTab === 'orders') {
      const ords = ui.orderFilter === 'ALL' ? db.orders : db.orders.filter((o) => o.order_status === ui.orderFilter);
      const statuses = ['Pending', 'Confirmed', 'Processing', 'Shipped', 'Delivered', 'Cancelled', 'Return Requested', 'Returned / Refunded'];
      const payStatuses = ['unpaid', 'pending', 'paid', 'failed', 'refunded'];
      mainHtml = '<div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:12px;margin-bottom:1.25rem">' +
        '<div><h1 style="font-size:1.5rem;font-weight:600">Order Fulfilment</h1></div>' +
        '<div style="display:flex;gap:8px"><select id="ord-filter-sel" class="select filter-select"><option value="ALL">All (' + db.orders.length + ')</option>' + statuses.map((st) => '<option value="' + st + '" ' + (ui.orderFilter === st ? 'selected' : '') + '>' + st + '</option>').join('') + '</select><button type="button" class="btn-secondary btn-sm" data-action="export-csv">Export CSV</button></div>' +
      '</div>' +
      '<div style="display:flex;flex-direction:column;gap:1rem">' + ords.map((o) =>
        '<div class="panel-card"><div style="display:flex;justify-content:space-between;flex-wrap:wrap;gap:10px;margin-bottom:10px">' +
          '<div><div class="font-mono" style="font-size:12px;color:var(--indigo);font-weight:600">' + esc(o.order_number) + '</div><strong>' + esc(o.customer_name) + ' · ' + esc(o.customer_phone) + '</strong><div style="font-size:12px;color:var(--ink-muted)">' + esc(o.address) + ', ' + esc(o.area) + ', ' + esc(o.city) + ' · ' + esc(o.payment_method) + '</div></div>' +
          '<div class="font-mono tabular-nums" style="font-weight:600;color:var(--indigo)">' + formatPkr(o.total_pkr) + '</div>' +
        '</div>' +
        '<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(130px,1fr));gap:8px;align-items:end">' +
          '<div><label class="form-label">Order Status</label><select id="os-' + o.id + '" class="select">' + statuses.map((st) => '<option value="' + st + '" ' + (o.order_status === st ? 'selected' : '') + '>' + st + '</option>').join('') + '</select></div>' +
          '<div><label class="form-label">Payment</label><select id="ps-' + o.id + '" class="select">' + payStatuses.map((ps) => '<option value="' + ps + '" ' + (o.payment_status === ps ? 'selected' : '') + '>' + ps + '</option>').join('') + '</select></div>' +
          '<div><label class="form-label">Courier</label><input id="cr-' + o.id + '" class="input" value="' + esc(o.courier_name) + '" placeholder="TCS"></div>' +
          '<div><label class="form-label">Tracking ID</label><input id="tr-' + o.id + '" class="input font-mono" value="' + esc(o.tracking_number) + '" placeholder="Tracking #"></div>' +
          '<button type="button" class="btn-primary btn-sm" style="height:38px" data-action="save-order" data-oid="' + o.id + '">Update Order</button>' +
        '</div></div>'
      ).join('') + '</div>';
    } else if (ui.adminTab === 'catalog') {
      mainHtml = '<div class="grid-2">' +
        '<div class="panel-card"><strong style="font-size:15px">Categories</strong><form id="add-cat-form" style="display:flex;gap:8px;margin:12px 0"><input id="nc-name" required class="input" placeholder="Category Name"><button type="submit" class="btn-primary btn-sm">Add</button></form>' +
          db.categories.map((c) => '<div style="display:flex;justify-content:space-between;padding:8px 0;border-bottom:1px solid #f4f2ee;font-size:12px"><span><strong>' + esc(c.name) + '</strong> <span class="font-mono" style="color:var(--ink-subtle)">/' + esc(c.slug) + '</span></span><button type="button" style="color:var(--danger)" data-action="del-cat" data-id="' + c.id + '">Delete</button></div>').join('') +
        '</div>' +
        '<div class="panel-card"><strong style="font-size:15px">Promotional Coupons</strong><form id="add-coup-form" class="grid-2" style="margin:12px 0"><input id="cp-code" required class="input font-mono" placeholder="CODE"><select id="cp-type" class="select"><option value="percent">% Off</option><option value="fixed">PKR Off</option></select><input id="cp-val" required type="number" class="input font-mono" value="15" placeholder="Value"><button type="submit" class="btn-primary btn-sm">Create</button></form>' +
          db.coupons.map((cp) => '<div style="display:flex;justify-content:space-between;padding:8px 0;border-bottom:1px solid #f4f2ee;font-size:12px"><span><strong class="font-mono" style="color:var(--indigo)">' + esc(cp.code) + '</strong> (' + (cp.discount_type === 'percent' ? cp.discount_value + '%' : formatPkr(cp.discount_value)) + ')</span><button type="button" style="color:var(--danger)" data-action="del-coup" data-id="' + cp.id + '">Delete</button></div>').join('') +
        '</div>' +
      '</div>';
    } else if (ui.adminTab === 'engagement') {
      mainHtml = '<div class="grid-2">' +
        '<div class="panel-card"><strong style="font-size:15px">Product Reviews</strong>' +
          db.reviews.map((r) => {
            const p = db.products.find((x) => x.id === r.product_id);
            return '<div style="padding:10px 0;border-bottom:1px solid #f4f2ee;font-size:12px"><div style="display:flex;justify-content:space-between"><strong>' + esc(r.author_name) + ' on ' + esc(p ? p.name : 'Product') + '</strong><span class="font-mono">' + r.rating + '/5 · ' + esc(r.status) + '</span></div><p style="color:var(--ink-muted);margin:4px 0">' + esc(r.comment) + '</p><button type="button" style="color:var(--indigo);text-decoration:underline" data-action="toggle-rev" data-id="' + r.id + '">' + (r.status === 'approved' ? 'Hide Review' : 'Approve Review') + '</button></div>';
          }).join('') +
        '</div>' +
        '<div class="panel-card"><strong style="font-size:15px">Return &amp; Exchange Requests</strong>' +
          (db.returns.length === 0 ? '<p style="font-size:12px;color:var(--ink-muted);margin-top:8px">No open return requests.</p>' :
          db.returns.map((ret) => '<div style="padding:10px 0;border-bottom:1px solid #f4f2ee;font-size:12px"><div style="display:flex;justify-content:space-between"><strong class="font-mono">' + esc(ret.order_number) + '</strong><span>' + esc(ret.status) + '</span></div><p style="color:var(--ink-muted);margin:4px 0">' + esc(ret.reason) + '</p><div style="display:flex;gap:6px"><button type="button" class="btn-secondary btn-sm" data-action="ret-status" data-id="' + ret.id + '" data-st="Approved">Approve</button><button type="button" class="btn-secondary btn-sm" data-action="ret-status" data-id="' + ret.id + '" data-st="Resolved">Resolve</button></div></div>').join('')) +
        '</div>' +
      '</div>';
    } else if (ui.adminTab === 'settings') {
      const s = db.settings;
      mainHtml = '<form id="adm-settings-form" class="panel-card" style="margin-bottom:1.5rem;display:flex;flex-direction:column;gap:12px">' +
        '<strong style="font-size:16px">Storefront CMS &amp; Shipping Settings</strong>' +
        '<div class="grid-2">' +
          '<div><label class="form-label">Hero Headline</label><input id="set-hero" class="input" value="' + esc(s.hero_headline) + '"></div>' +
          '<div><label class="form-label">Promo Banner</label><input id="set-promo" class="input" value="' + esc(s.promo_banner) + '"></div>' +
          '<div><label class="form-label">Free Shipping Threshold (PKR)</label><input id="set-free" type="number" class="input font-mono" value="' + s.free_shipping_threshold_pkr + '"></div>' +
          '<div><label class="form-label">Standard Shipping (PKR)</label><input id="set-ship" type="number" class="input font-mono" value="' + s.shipping_other_pkr + '"></div>' +
        '</div>' +
        '<div><label class="form-label">Bank Transfer Instructions</label><input id="set-bank" class="input" value="' + esc(s.bank_transfer_instructions) + '"></div>' +
        '<div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px"><button type="submit" class="btn-primary btn-sm">Save Settings</button><button type="button" class="btn-secondary btn-sm" style="color:var(--danger)" data-action="reset-demo">Reset Demo Store Data</button></div>' +
      '</form>' +
      (u.role === 'admin' ? '<div class="grid-2" style="margin-bottom:1.5rem">' +
        '<div class="panel-card"><strong style="font-size:15px">Admins &amp; Staff Accounts</strong>' +
          '<form id="add-staff-form" class="grid-2" style="margin:12px 0">' +
            '<input id="st-name" required class="input" placeholder="Staff Name">' +
            '<input id="st-email" required type="email" class="input" placeholder="Email Address">' +
            '<input id="st-pw" required type="password" minlength="6" class="input" placeholder="Password (6+ chars)">' +
            '<select id="st-role" class="select"><option value="admin">Store Admin (Full Access)</option><option value="manager">Store Manager</option><option value="editor">Content / Product Editor</option><option value="order_staff">Order Staff</option></select>' +
            '<button type="submit" class="btn-primary btn-sm" style="grid-column:span 2">Add Admin / Staff Account</button>' +
          '</form>' +
          db.users.filter((usr) => usr.role !== 'customer').map((usr) => '<div style="display:flex;justify-content:space-between;align-items:center;padding:8px 0;border-bottom:1px solid #f4f2ee;font-size:12px"><div><strong>' + esc(usr.name) + '</strong> <span style="color:var(--ink-muted)">(' + esc(usr.role) + ')</span><div class="font-mono" style="color:var(--ink-subtle)">' + esc(usr.email) + ' · ' + esc(usr.status) + '</div></div>' + (usr.id === u.id ? '<span class="font-mono" style="color:var(--indigo)">You</span>' : '<div style="display:flex;gap:8px"><button type="button" style="text-decoration:underline" data-action="toggle-staff" data-id="' + usr.id + '">' + (usr.status === 'active' ? 'Deactivate' : 'Activate') + '</button><button type="button" style="color:var(--danger)" data-action="del-staff" data-id="' + usr.id + '">Remove</button></div>') + '</div>').join('') +
        '</div>' +
        '<div class="panel-card"><strong style="font-size:14px">Audit Log</strong><div style="max-height:240px;overflow-y:auto;margin-top:8px">' +
          db.audit_logs.slice(0, 40).map((l) => '<div style="padding:6px 0;border-bottom:1px solid #f4f2ee;font-size:12px"><div class="font-mono" style="font-size:11px;color:var(--ink-subtle)">' + esc(l.action) + ' · ' + esc(l.target) + ' (' + esc(l.staff_name) + ')</div><div>' + esc(l.details) + '</div></div>').join('') +
        '</div></div>' +
      '</div>' : '<div class="panel-card"><strong style="font-size:14px">Audit Log</strong><div style="max-height:220px;overflow-y:auto;margin-top:8px">' +
        db.audit_logs.slice(0, 40).map((l) => '<div style="padding:6px 0;border-bottom:1px solid #f4f2ee;font-size:12px"><div class="font-mono" style="font-size:11px;color:var(--ink-subtle)">' + esc(l.action) + ' · ' + esc(l.target) + ' (' + esc(l.staff_name) + ')</div><div>' + esc(l.details) + '</div></div>').join('') +
      '</div></div>');
    }

    return '<div class="admin-shell">' +
      '<aside class="admin-sidebar">' +
        '<div><div style="padding:1.25rem;border-bottom:1px solid rgba(255,255,255,0.12);display:flex;justify-content:space-between;align-items:center"><div><strong style="font-size:14px">FBM Admin Portal</strong><div style="font-size:11px;opacity:0.75">' + esc(u.role) + '</div></div><button type="button" style="font-size:12px;padding:6px 10px;border-radius:6px;background:rgba(255,255,255,0.14)" data-action="go-home">Storefront</button></div>' +
        '<nav class="admin-nav">' + tabs.map((t) => '<button type="button" class="admin-nav-btn ' + (ui.adminTab === t[0] ? 'active' : '') + '" data-action="adm-tab" data-tab="' + t[0] + '">' + t[1] + '</button>').join('') + '</nav></div>' +
        '<div style="padding:1rem;font-size:11px;opacity:0.75;border-top:1px solid rgba(255,255,255,0.12)">' + esc(u.email) + '</div>' +
      '</aside>' +
      '<main class="admin-main">' + mainHtml + '</main>' +
    '</div>';
  }

  function render() {
    const root = document.getElementById('app');
    if (!root) return;
    if (ui.view === 'admin') {
      root.innerHTML = renderAdminPortal() + (ui.toast ? '<div class="toast-banner">' + esc(ui.toast) + '</div>' : '');
      bindInputs();
      return;
    }

    root.innerHTML =
      '<div class="page-shell">' +
        renderHeader() +
        (ui.view === 'track' ? renderTrackOrder() : renderStorefront()) +
        renderFooter() +
        renderPdpModal() +
        renderCartDrawer() +
        renderAccountModal() +
        renderInfoModal() +
        (ui.toast ? '<div class="toast-banner">' + esc(ui.toast) + '</div>' : '') +
      '</div>';

    bindInputs();
  }

  function bindInputs() {
    const searchEl = document.getElementById('search-input');
    if (searchEl) {
      searchEl.addEventListener('input', (e) => {
        ui.search = e.target.value;
        const cursor = e.target.selectionStart;
        render();
        const next = document.getElementById('search-input');
        if (next) {
          next.focus();
          next.setSelectionRange(cursor, cursor);
        }
      });
    }
    const sortEl = document.getElementById('sort-select');
    if (sortEl) sortEl.addEventListener('change', (e) => { ui.sortBy = e.target.value; render(); });
    const sizeEl = document.getElementById('size-filter');
    if (sizeEl) sizeEl.addEventListener('change', (e) => { ui.size = e.target.value; render(); });
    const fitEl = document.getElementById('fit-filter');
    if (fitEl) fitEl.addEventListener('change', (e) => { ui.fit = e.target.value; render(); });
    const stockEl = document.getElementById('stock-only-check');
    if (stockEl) stockEl.addEventListener('change', (e) => { ui.inStockOnly = e.target.checked; render(); });
    const ordFilter = document.getElementById('ord-filter-sel');
    if (ordFilter) ordFilter.addEventListener('change', (e) => { ui.orderFilter = e.target.value; render(); });

    // Checkout live field bindings
    const coMap = { 'co-name': 'name', 'co-phone': 'phone', 'co-email': 'email', 'co-city': 'city', 'co-area': 'area', 'co-addr': 'address', 'co-ship': 'shippingMethod', 'co-pay': 'paymentMethod', 'co-ref': 'paymentRef' };
    Object.keys(coMap).forEach((id) => {
      const el = document.getElementById(id);
      if (el) {
        el.addEventListener(el.tagName === 'SELECT' ? 'change' : 'input', (e) => {
          ui.checkoutDraft[coMap[id]] = e.target.value;
          if (id === 'co-city' || id === 'co-ship' || id === 'co-pay') render();
        });
      }
    });

    // File uploads (new product & gallery add)
    const npFile = document.getElementById('np-file');
    if (npFile) {
      npFile.addEventListener('change', (e) => {
        const f = e.target.files[0];
        if (!f) return;
        const r = new FileReader();
        r.onload = () => { ui.npImageUrl = String(r.result || ''); showToast('Picture attached'); };
        r.readAsDataURL(f);
      });
    }
    document.querySelectorAll('.adm-add-pic-input').forEach((inp) => {
      inp.addEventListener('change', (e) => {
        const f = e.target.files[0];
        const pid = Number(inp.dataset.pid);
        if (!f || !pid) return;
        const r = new FileReader();
        r.onload = () => {
          const p = db.products.find((x) => x.id === pid);
          if (p) {
            p.images.push({ id: nextId(), image_url: String(r.result || ''), alt_text: f.name, is_primary: p.images.length === 0 ? 1 : 0 });
            addAudit('ADD_PRODUCT_PIC', p.sku, 'Uploaded ' + f.name);
            saveStore();
            showToast('Picture added to gallery.');
          }
        };
        r.readAsDataURL(f);
      });
    });

    // Form handlers
    const coForm = document.getElementById('checkout-form');
    if (coForm) {
      coForm.addEventListener('submit', (e) => {
        e.preventDefault();
        ui.checkoutError = '';
        const policyEl = document.getElementById('co-policy');
        if (policyEl && !policyEl.checked) {
          ui.checkoutError = 'Please agree to store policies before placing your order.';
          render();
          return;
        }
        const d = ui.checkoutDraft;
        for (const item of ui.cart) {
          const prod = db.products.find((p) => p.id === item.productId);
          const v = prod && prod.variants.find((x) => x.id === item.variantId);
          if (!v || v.stock_qty < item.quantity) {
            ui.checkoutError = 'Insufficient stock for ' + item.productName;
            render();
            return;
          }
        }
        const subtotal = ui.cart.reduce((s, i) => s + i.unitPricePkr * i.quantity, 0);
        const disc = ui.appliedCoupon ? ui.appliedCoupon.discount_pkr : 0;
        const baseShip = shippingFeeFor(d.city, subtotal);
        const shipFee = d.shippingMethod === 'Express Courier' && baseShip > 0 ? baseShip + 150 : baseShip;
        const total = Math.max(0, subtotal - disc + shipFee);
        const orderNumber = 'FBM-' + new Date().getFullYear() + '-' + Math.floor(10000 + Math.random() * 89999);
        const u = currentUser();

        ui.cart.forEach((item) => {
          const prod = db.products.find((p) => p.id === item.productId);
          const v = prod.variants.find((x) => x.id === item.variantId);
          v.stock_qty -= item.quantity;
          db.stock_movements.unshift({ id: nextId(), sku: v.sku, qty_change: -item.quantity, reason: 'Order ' + orderNumber, staff_name: d.name, created_at: new Date().toISOString() });
        });

        const newOrder = {
          id: nextId(),
          order_number: orderNumber,
          user_id: u ? u.id : null,
          customer_name: d.name,
          customer_phone: d.phone,
          customer_email: d.email,
          city: d.city,
          area: d.area,
          address: d.address,
          delivery_notes: '',
          shipping_method: d.shippingMethod,
          shipping_fee_pkr: shipFee,
          subtotal_pkr: subtotal,
          discount_pkr: disc,
          coupon_code: ui.appliedCoupon ? ui.appliedCoupon.code : null,
          total_pkr: total,
          payment_method: d.paymentMethod,
          payment_status: d.paymentMethod === 'Card' ? 'paid' : d.paymentMethod === 'COD' ? 'unpaid' : 'pending',
          payment_reference: d.paymentRef,
          order_status: 'Pending',
          courier_name: '',
          tracking_number: '',
          created_at: new Date().toISOString(),
          items: ui.cart.map((i) => ({ id: nextId(), product_id: i.productId, variant_id: i.variantId, product_name: i.productName, sku: i.sku, size: i.size, color: i.color, unit_price_pkr: i.unitPricePkr, quantity: i.quantity, image_url: i.imageUrl })),
          timeline: [{ id: nextId(), status: 'Pending', note: 'Order placed via ' + d.paymentMethod, staff_name: 'Checkout', created_at: new Date().toISOString() }],
        };
        db.orders.unshift(newOrder);
        saveStore();
        ui.confirmedOrder = newOrder;
        ui.trackedOrder = newOrder;
        ui.cart = [];
        ui.appliedCoupon = null;
        ui.checkoutStep = 'confirmed';
        render();
      });
    }

    const trackForm = document.getElementById('track-form');
    if (trackForm) {
      trackForm.addEventListener('submit', (e) => {
        e.preventDefault();
        ui.trackError = '';
        ui.trackNotice = '';
        const num = document.getElementById('track-num').value.trim().toUpperCase();
        const ph = document.getElementById('track-phone').value.replace(/\D/g, '').slice(-7);
        const found = db.orders.find((o) => o.order_number.toUpperCase() === num);
        if (!found) {
          ui.trackedOrder = null;
          ui.trackError = 'No order found with that order number.';
        } else {
          const u = currentUser();
          const isStaff = u && u.role !== 'customer';
          const stored = found.customer_phone.replace(/\D/g, '').slice(-7);
          if (!isStaff && (!ph || ph !== stored)) {
            ui.trackedOrder = null;
            ui.trackError = 'Enter the matching mobile number to view this order.';
          } else {
            ui.trackedOrder = found;
          }
        }
        render();
      });
    }

    const retForm = document.getElementById('return-form');
    if (retForm) {
      retForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const reason = document.getElementById('return-reason').value.trim();
        const o = ui.trackedOrder;
        if (!o || !reason) return;
        db.returns.unshift({ id: nextId(), order_id: o.id, order_number: o.order_number, customer_name: o.customer_name, reason, status: 'Requested', created_at: new Date().toISOString() });
        o.order_status = 'Return Requested';
        o.timeline.push({ id: nextId(), status: 'Return Requested', note: reason, staff_name: o.customer_name, created_at: new Date().toISOString() });
        saveStore();
        ui.showReturnBox = false;
        ui.trackNotice = 'Return / exchange request submitted.';
        render();
      });
    }

    const revForm = document.getElementById('pdp-review-form');
    if (revForm) {
      revForm.addEventListener('submit', (e) => {
        e.preventDefault();
        db.reviews.unshift({
          id: nextId(),
          product_id: ui.pdpProductId,
          author_name: document.getElementById('rev-name').value.trim(),
          rating: Number(document.getElementById('rev-rating').value),
          comment: document.getElementById('rev-comment').value.trim(),
          verified_purchase: 0,
          status: 'approved',
          created_at: new Date().toISOString(),
        });
        saveStore();
        ui.pdpReviewMsg = 'Thank you. Review published.';
        render();
      });
    }

    const accAuthForm = document.getElementById('account-auth-form');
    if (accAuthForm) {
      accAuthForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        ui.accountError = '';
        const email = document.getElementById('acc-email').value.trim().toLowerCase();
        const pw = document.getElementById('acc-pw').value;
        const hash = await hashPw(pw);
        if (ui.accountTab === 'login') {
          const found = db.users.find((u) => u.email === email && u.password_hash === hash && u.status === 'active');
          if (!found) { ui.accountError = 'Invalid email or password.'; render(); return; }
          ui.currentUserId = found.id;
          if (found.role !== 'customer') { ui.accountOpen = false; ui.view = 'admin'; }
        } else if (ui.accountTab === 'claim_admin') {
          if (hasAdminAccount()) { ui.accountError = 'Admin already claimed.'; render(); return; }
          const name = document.getElementById('acc-name').value.trim();
          const newAdm = { id: nextId(), name, email, phone: '', password_hash: hash, role: 'admin', status: 'active' };
          db.users.push(newAdm);
          ui.currentUserId = newAdm.id;
          addAudit('CLAIM_ADMIN', email, 'Initialized Store Admin');
          saveStore();
          ui.accountOpen = false;
          ui.view = 'admin';
        } else {
          if (db.users.some((u) => u.email === email)) { ui.accountError = 'Email already exists.'; render(); return; }
          const name = document.getElementById('acc-name').value.trim();
          const phone = document.getElementById('acc-phone').value.trim();
          const newCust = { id: nextId(), name, email, phone, password_hash: hash, role: 'customer', status: 'active' };
          db.users.push(newCust);
          ui.currentUserId = newCust.id;
          saveStore();
        }
        render();
      });
    }

    const admAuthForm = document.getElementById('admin-auth-form');
    if (admAuthForm) {
      admAuthForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        ui.adminAuthError = '';
        const email = document.getElementById('adm-email').value.trim().toLowerCase();
        const pw = document.getElementById('adm-pw').value;
        const hash = await hashPw(pw);
        if (!hasAdminAccount()) {
          const name = document.getElementById('adm-name').value.trim();
          const adm = { id: nextId(), name, email, phone: '', password_hash: hash, role: 'admin', status: 'active' };
          db.users.push(adm);
          ui.currentUserId = adm.id;
          addAudit('CLAIM_ADMIN', email, 'Initialized Store Admin');
          saveStore();
        } else {
          const found = db.users.find((u) => u.email === email && u.password_hash === hash && u.role !== 'customer' && u.status === 'active');
          if (!found) { ui.adminAuthError = 'Invalid staff credentials.'; render(); return; }
          ui.currentUserId = found.id;
        }
        render();
      });
    }

    const addAddrForm = document.getElementById('add-addr-form');
    if (addAddrForm) {
      addAddrForm.addEventListener('submit', (e) => {
        e.preventDefault();
        db.addresses.push({
          id: nextId(),
          user_id: currentUser().id,
          recipient: document.getElementById('ad-rec').value.trim(),
          phone: document.getElementById('ad-ph').value.trim(),
          city: document.getElementById('ad-city').value.trim(),
          area: document.getElementById('ad-area').value.trim(),
          address: document.getElementById('ad-line').value.trim(),
        });
        saveStore();
        render();
      });
    }

    const contactForm = document.getElementById('contact-form');
    if (contactForm) {
      contactForm.addEventListener('submit', (e) => { e.preventDefault(); ui.contactSent = true; render(); });
    }

    const npForm = document.getElementById('new-prod-form');
    if (npForm) {
      npForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const name = document.getElementById('np-name').value.trim();
        const sku = (document.getElementById('np-sku').value.trim() || 'FBM-' + nextId()).toUpperCase();
        const size = document.getElementById('np-size').value.trim() || 'M';
        const color = document.getElementById('np-color').value.trim() || 'Raw Indigo';
        const qty = Math.max(0, Number(document.getElementById('np-stock').value) || 0);
        const varSku = (sku + '-' + size).toUpperCase();
        const prod = {
          id: nextId(),
          name,
          slug: name.toLowerCase().replace(/[^a-z0-9]+/g, '-') + '-' + nextId(),
          sku,
          category_slug: document.getElementById('np-cat').value,
          collection_name: 'Core Atelier',
          fit: document.getElementById('np-fit').value.trim() || 'Regular',
          short_description: document.getElementById('np-desc').value.trim(),
          description: document.getElementById('np-desc').value.trim(),
          fabric: '100% Cotton',
          care_instructions: 'Cold wash inside-out.',
          price_pkr: Number(document.getElementById('np-price').value) || 5000,
          sale_price_pkr: document.getElementById('np-sale').value ? Number(document.getElementById('np-sale').value) : null,
          status: 'published',
          featured: 1,
          best_seller: 0,
          images: ui.npImageUrl ? [{ id: nextId(), image_url: ui.npImageUrl, alt_text: name, is_primary: 1 }] : [],
          variants: [{ id: nextId(), sku: varSku, size, color, color_hex: '#14233C', stock_qty: qty, low_stock_threshold: 5, active: 1 }],
        };
        db.products.unshift(prod);
        if (qty > 0) db.stock_movements.unshift({ id: nextId(), sku: varSku, qty_change: qty, reason: 'Initial Product Stock', staff_name: currentUser().name, created_at: new Date().toISOString() });
        addAudit('CREATE_PRODUCT', sku, name);
        ui.showNewProduct = false;
        ui.npImageUrl = '';
        saveStore();
        showToast('Product published.');
      });
    }

    const avForm = document.getElementById('add-var-form');
    if (avForm) {
      avForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const pid = Number(document.getElementById('av-pid').value);
        const p = db.products.find((x) => x.id === pid);
        if (!p) return;
        const size = document.getElementById('av-size').value.trim();
        const color = document.getElementById('av-color').value.trim();
        const qty = Math.max(0, Number(document.getElementById('av-qty').value) || 0);
        const sku = (p.sku + '-' + color.slice(0, 3) + '-' + size).toUpperCase().replace(/\s+/g, '-');
        p.variants.push({ id: nextId(), sku, size, color, color_hex: '#14233C', stock_qty: qty, low_stock_threshold: 5, active: 1 });
        if (qty > 0) db.stock_movements.unshift({ id: nextId(), sku, qty_change: qty, reason: 'Added Variant Stock', staff_name: currentUser().name, created_at: new Date().toISOString() });
        addAudit('ADD_VARIANT', sku, size + ' / ' + color);
        saveStore();
        showToast('Variant added.');
      });
    }

    const catForm = document.getElementById('add-cat-form');
    if (catForm) {
      catForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const name = document.getElementById('nc-name').value.trim();
        const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, '-');
        db.categories.push({ id: nextId(), name, slug, description: '', sort_order: db.categories.length + 1, status: 'active' });
        saveStore();
        showToast('Category added.');
      });
    }

    const coupForm = document.getElementById('add-coup-form');
    if (coupForm) {
      coupForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const code = document.getElementById('cp-code').value.trim().toUpperCase();
        db.coupons.push({ id: nextId(), code, discount_type: document.getElementById('cp-type').value, discount_value: Number(document.getElementById('cp-val').value), min_order_pkr: 3000, max_uses: 500, used_count: 0, active: 1 });
        saveStore();
        showToast('Coupon created.');
      });
    }

    const setForm = document.getElementById('adm-settings-form');
    if (setForm) {
      setForm.addEventListener('submit', (e) => {
        e.preventDefault();
        db.settings.hero_headline = document.getElementById('set-hero').value;
        db.settings.promo_banner = document.getElementById('set-promo').value;
        db.settings.free_shipping_threshold_pkr = Number(document.getElementById('set-free').value);
        db.settings.shipping_other_pkr = Number(document.getElementById('set-ship').value);
        db.settings.bank_transfer_instructions = document.getElementById('set-bank').value;
        addAudit('UPDATE_SETTINGS', 'Store Settings', 'Updated CMS and shipping');
        saveStore();
        showToast('Settings saved.');
      });
    }

    const staffForm = document.getElementById('add-staff-form');
    if (staffForm) {
      staffForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const name = document.getElementById('st-name').value.trim();
        const email = document.getElementById('st-email').value.trim().toLowerCase();
        const pw = document.getElementById('st-pw').value;
        const role = document.getElementById('st-role').value;
        if (db.users.some((x) => x.email === email)) {
          showToast('Email is already registered.');
          return;
        }
        const hash = await hashPw(pw);
        db.users.push({ id: nextId(), name, email, phone: '', password_hash: hash, role, status: 'active' });
        addAudit('CREATE_STAFF', email, 'Role: ' + role);
        saveStore();
        showToast('Added ' + role + ' account for ' + name);
      });
    }
  }

  document.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-action]');
    if (!btn) return;
    const act = btn.dataset.action;

    if (act === 'dismiss-promo') { ui.promoVisible = false; render(); }
    else if (act === 'go-home') { ui.view = 'storefront'; render(); window.scrollTo({ top: 0, behavior: 'smooth' }); }
    else if (act === 'set-view') { ui.view = btn.dataset.view; render(); window.scrollTo({ top: 0, behavior: 'smooth' }); }
    else if (act === 'jump-cat') {
      ui.view = 'storefront';
      ui.category = btn.dataset.cat;
      render();
      setTimeout(() => {
        const sec = document.getElementById('catalogue-section');
        if (sec) sec.scrollIntoView({ behavior: 'smooth' });
      }, 40);
    }
    else if (act === 'scroll-catalogue') {
      const sec = document.getElementById('catalogue-section');
      if (sec) sec.scrollIntoView({ behavior: 'smooth' });
    }
    else if (act === 'set-cat') { ui.category = btn.dataset.cat; render(); }
    else if (act === 'clear-filters') { ui.search = ''; ui.category = 'all'; ui.size = 'all'; ui.fit = 'all'; ui.inStockOnly = false; ui.sortBy = 'featured'; render(); }
    else if (act === 'open-pdp') { openPdp(Number(btn.dataset.id)); }
    else if (act === 'close-pdp') { ui.pdpProductId = null; render(); }
    else if (act === 'toggle-pdp-zoom') { ui.pdpZoomed = !ui.pdpZoomed; render(); }
    else if (act === 'pdp-img') { ui.pdpImgIdx = Number(btn.dataset.idx); ui.pdpZoomed = false; render(); }
    else if (act === 'pdp-color') {
      const p = db.products.find((x) => x.id === ui.pdpProductId);
      ui.pdpColor = btn.dataset.color;
      const m = p.variants.filter((v) => v.color === ui.pdpColor);
      const first = m.find((v) => v.stock_qty > 0) || m[0];
      ui.pdpVariantId = first ? first.id : 0;
      ui.pdpQty = 1;
      render();
    }
    else if (act === 'pdp-size') { ui.pdpVariantId = Number(btn.dataset.vid); ui.pdpQty = 1; render(); }
    else if (act === 'toggle-size-guide') { ui.pdpSizeGuide = !ui.pdpSizeGuide; render(); }
    else if (act === 'pdp-unit') { ui.pdpUnit = btn.dataset.unit; render(); }
    else if (act === 'pdp-qty') {
      const p = db.products.find((x) => x.id === ui.pdpProductId);
      const v = p && p.variants.find((x) => x.id === ui.pdpVariantId);
      const max = v ? v.stock_qty : 1;
      ui.pdpQty = Math.max(1, Math.min(max, ui.pdpQty + Number(btn.dataset.delta)));
      render();
    }
    else if (act === 'add-to-bag') {
      const p = db.products.find((x) => x.id === ui.pdpProductId);
      const v = p && p.variants.find((x) => x.id === ui.pdpVariantId);
      if (!p || !v || v.stock_qty < 1) return;
      const price = p.sale_price_pkr ?? p.price_pkr;
      const existing = ui.cart.find((i) => i.variantId === v.id);
      if (existing) {
        existing.quantity = Math.min(v.stock_qty, existing.quantity + ui.pdpQty);
      } else {
        ui.cart.push({ productId: p.id, variantId: v.id, productName: p.name, sku: v.sku, size: v.size, color: v.color, unitPricePkr: price, quantity: Math.min(v.stock_qty, ui.pdpQty), maxStock: v.stock_qty, imageUrl: primaryImg(p) });
      }
      ui.pdpProductId = null;
      ui.cartOpen = true;
      ui.checkoutStep = 'bag';
      render();
    }
    else if (act === 'toggle-wish') {
      const u = currentUser();
      if (!u) { ui.accountOpen = true; ui.accountTab = 'login'; render(); return; }
      const pid = Number(btn.dataset.id);
      const list = db.wishlists[u.id] || [];
      db.wishlists[u.id] = list.includes(pid) ? list.filter((x) => x !== pid) : [...list, pid];
      saveStore();
      render();
    }
    else if (act === 'open-cart') { ui.cartOpen = true; render(); }
    else if (act === 'close-cart') { ui.cartOpen = false; if (ui.checkoutStep === 'confirmed') ui.checkoutStep = 'bag'; render(); }
    else if (act === 'cart-qty') {
      const vid = Number(btn.dataset.vid);
      const item = ui.cart.find((i) => i.variantId === vid);
      if (!item) return;
      const next = item.quantity + Number(btn.dataset.delta);
      if (next <= 0) ui.cart = ui.cart.filter((i) => i.variantId !== vid);
      else item.quantity = Math.min(item.maxStock, next);
      render();
    }
    else if (act === 'cart-remove') { ui.cart = ui.cart.filter((i) => i.variantId !== Number(btn.dataset.vid)); render(); }
    else if (act === 'apply-coupon') {
      const code = (document.getElementById('coupon-code-input')?.value || '').trim().toUpperCase();
      const sub = ui.cart.reduce((s, i) => s + i.unitPricePkr * i.quantity, 0);
      const cp = db.coupons.find((c) => c.code === code && c.active === 1);
      if (!cp) { ui.appliedCoupon = null; ui.couponError = 'Invalid coupon code.'; }
      else if (sub < cp.min_order_pkr) { ui.appliedCoupon = null; ui.couponError = 'Minimum order ' + formatPkr(cp.min_order_pkr) + ' required.'; }
      else {
        ui.couponError = '';
        const amt = cp.discount_type === 'percent' ? Math.round((sub * cp.discount_value) / 100) : Math.min(sub, cp.discount_value);
        ui.appliedCoupon = { code: cp.code, discount_pkr: amt };
      }
      render();
    }
    else if (act === 'go-checkout') { ui.checkoutStep = 'checkout'; render(); }
    else if (act === 'back-bag') { ui.checkoutStep = 'bag'; render(); }
    else if (act === 'track-confirmed') { ui.cartOpen = false; ui.checkoutStep = 'bag'; ui.view = 'track'; render(); }
    else if (act === 'print-invoice') { window.print(); }
    else if (act === 'toggle-return-box') { ui.showReturnBox = !ui.showReturnBox; render(); }
    else if (act === 'open-account') { ui.accountOpen = true; render(); }
    else if (act === 'close-account') { ui.accountOpen = false; render(); }
    else if (act === 'acc-tab') { ui.accountTab = btn.dataset.tab; ui.accountError = ''; render(); }
    else if (act === 'prof-tab') { ui.profileTab = btn.dataset.tab; render(); }
    else if (act === 'logout') { ui.currentUserId = null; ui.accountOpen = false; if (ui.view === 'admin') ui.view = 'storefront'; render(); }
    else if (act === 'open-admin-from-acc') { ui.accountOpen = false; ui.view = 'admin'; render(); }
    else if (act === 'view-acc-order') {
      ui.trackedOrder = db.orders.find((o) => o.order_number === btn.dataset.onum) || null;
      ui.accountOpen = false;
      ui.view = 'track';
      render();
    }
    else if (act === 'open-pdp-acc') { ui.accountOpen = false; openPdp(Number(btn.dataset.id)); }
    else if (act === 'del-addr') { db.addresses = db.addresses.filter((a) => a.id !== Number(btn.dataset.id)); saveStore(); render(); }
    else if (act === 'open-info') { ui.infoModal = btn.dataset.info; ui.contactSent = false; render(); }
    else if (act === 'close-info') { ui.infoModal = null; render(); }
    else if (act === 'adm-tab') { ui.adminTab = btn.dataset.tab; render(); }
    else if (act === 'toggle-new-prod') { ui.showNewProduct = !ui.showNewProduct; render(); }
    else if (act === 'adm-exp-pics') {
      const id = Number(btn.dataset.id);
      ui.adminExpandedProdId = ui.adminExpandedProdId === id ? null : id;
      render();
    }
    else if (act === 'adm-set-prim') {
      const p = db.products.find((x) => x.id === Number(btn.dataset.pid));
      if (p) {
        p.images.forEach((im) => { im.is_primary = im.id === Number(btn.dataset.iid) ? 1 : 0; });
        saveStore();
        showToast('Primary picture updated.');
      }
    }
    else if (act === 'adm-del-pic') {
      const p = db.products.find((x) => x.id === Number(btn.dataset.pid));
      if (p) {
        p.images = p.images.filter((im) => im.id !== Number(btn.dataset.iid));
        if (p.images.length > 0 && !p.images.some((im) => im.is_primary === 1)) p.images[0].is_primary = 1;
        addAudit('DELETE_PRODUCT_PIC', p.sku, 'Deleted product picture');
        saveStore();
        showToast('Picture deleted.');
      }
    }
    else if (act === 'adm-toggle-pub') {
      const p = db.products.find((x) => x.id === Number(btn.dataset.id));
      if (p) { p.status = p.status === 'published' ? 'archived' : 'published'; saveStore(); showToast('Product ' + p.status); }
    }
    else if (act === 'adm-del-prod') {
      db.products = db.products.filter((x) => x.id !== Number(btn.dataset.id));
      saveStore();
      showToast('Product deleted.');
    }
    else if (act === 'stock-delta' || act === 'stock-custom') {
      const vid = Number(btn.dataset.vid);
      const delta = act === 'stock-delta' ? Number(btn.dataset.delta) : Number(btn.dataset.sign) * (Number(document.getElementById('sq-' + vid)?.value) || 0);
      for (const p of db.products) {
        const v = p.variants.find((x) => x.id === vid);
        if (v) {
          const next = Math.max(0, v.stock_qty + delta);
          const actual = next - v.stock_qty;
          v.stock_qty = next;
          if (actual !== 0) {
            db.stock_movements.unshift({ id: nextId(), sku: v.sku, qty_change: actual, reason: actual > 0 ? 'Manual Stock Addition' : 'Manual Stock Removal', staff_name: currentUser().name, created_at: new Date().toISOString() });
            addAudit('ADJUST_STOCK', v.sku, (actual > 0 ? '+' : '') + actual);
          }
          break;
        }
      }
      saveStore();
      showToast('Stock updated.');
    }
    else if (act === 'del-var') {
      const vid = Number(btn.dataset.vid);
      db.products.forEach((p) => {
        const v = p.variants.find((x) => x.id === vid);
        if (v) {
          addAudit('DELETE_VARIANT', v.sku, 'Deleted variant (' + v.stock_qty + ' units)');
          p.variants = p.variants.filter((x) => x.id !== vid);
        }
      });
      saveStore();
      showToast('Variant deleted.');
    }
    else if (act === 'save-order') {
      const oid = Number(btn.dataset.oid);
      const o = db.orders.find((x) => x.id === oid);
      if (!o) return;
      const newSt = document.getElementById('os-' + oid).value;
      const newPs = document.getElementById('ps-' + oid).value;
      const cr = document.getElementById('cr-' + oid).value.trim();
      const tr = document.getElementById('tr-' + oid).value.trim();
      if (o.order_status !== 'Cancelled' && newSt === 'Cancelled') {
        o.items.forEach((it) => {
          db.products.forEach((p) => {
            const v = p.variants.find((x) => x.id === it.variant_id);
            if (v) {
              v.stock_qty += it.quantity;
              db.stock_movements.unshift({ id: nextId(), sku: v.sku, qty_change: it.quantity, reason: 'Order ' + o.order_number + ' Cancelled', staff_name: currentUser().name, created_at: new Date().toISOString() });
            }
          });
        });
      }
      o.order_status = newSt;
      o.payment_status = newPs;
      o.courier_name = cr;
      o.tracking_number = tr;
      o.timeline.push({ id: nextId(), status: newSt, note: tr ? 'Courier: ' + cr + ' (' + tr + ')' : 'Status: ' + newSt, staff_name: currentUser().name, created_at: new Date().toISOString() });
      addAudit('UPDATE_ORDER', o.order_number, newSt);
      saveStore();
      showToast('Order updated.');
    }
    else if (act === 'export-csv') {
      const rows = ['Order Number,Customer,Phone,City,Payment,Status,Total PKR'].concat(
        db.orders.map((o) => [o.order_number, '"' + o.customer_name + '"', o.customer_phone, o.city, o.payment_method, o.order_status, o.total_pkr].join(','))
      );
      const blob = new Blob([rows.join('\n')], { type: 'text/csv' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'fbm-orders.csv';
      a.click();
      URL.revokeObjectURL(url);
    }
    else if (act === 'del-cat') { db.categories = db.categories.filter((c) => c.id !== Number(btn.dataset.id)); saveStore(); render(); }
    else if (act === 'del-coup') { db.coupons = db.coupons.filter((c) => c.id !== Number(btn.dataset.id)); saveStore(); render(); }
    else if (act === 'toggle-rev') {
      const r = db.reviews.find((x) => x.id === Number(btn.dataset.id));
      if (r) { r.status = r.status === 'approved' ? 'hidden' : 'approved'; saveStore(); render(); }
    }
    else if (act === 'ret-status') {
      const ret = db.returns.find((x) => x.id === Number(btn.dataset.id));
      if (ret) { ret.status = btn.dataset.st; saveStore(); showToast('Return updated.'); }
    }
    else if (act === 'toggle-staff') {
      const target = db.users.find((x) => x.id === Number(btn.dataset.id));
      if (target && target.id !== currentUser()?.id) {
        target.status = target.status === 'active' ? 'inactive' : 'active';
        addAudit('UPDATE_STAFF', target.email, 'Status: ' + target.status);
        saveStore();
        showToast('Staff account ' + target.status);
      }
    }
    else if (act === 'del-staff') {
      const tid = Number(btn.dataset.id);
      if (tid !== currentUser()?.id) {
        const target = db.users.find((x) => x.id === tid);
        db.users = db.users.filter((x) => x.id !== tid);
        if (target) addAudit('DELETE_STAFF', target.email, 'Removed staff account');
        saveStore();
        showToast('Staff account removed.');
      }
    }
    else if (act === 'reset-demo') {
      localStorage.removeItem(STORAGE_KEY);
      db = createSeedState();
      ui.currentUserId = null;
      ui.view = 'storefront';
      render();
      showToast('Store data reset to defaults.');
    }
  });

  render();
})();
