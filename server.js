import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express from 'express';
import { initializeApp, getApps } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';
import { getFirestore } from 'firebase-admin/firestore';
import QRCode from 'qrcode';
import { SEED_PRODUCTS, COLLECTIONS } from './seed-data.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const configPath = path.join(__dirname, 'firebase-applet-config.json');
const firebaseConfig = JSON.parse(fs.readFileSync(configPath, 'utf8'));

const adminApp = getApps().length
  ? getApps()[0]
  : initializeApp({ projectId: firebaseConfig.projectId });

const db = getFirestore(adminApp, firebaseConfig.firestoreDatabaseId);
const adminAuth = getAuth(adminApp);

const FREE_SHIPPING_THRESHOLD_INR = 1200;
const FLAT_SHIPPING_INR = 79;

const PHONEPE_MERCHANT_ID = (process.env.PHONEPE_MERCHANT_ID || '').trim();
const PHONEPE_SALT_KEY = (process.env.PHONEPE_SALT_KEY || '').trim();
const PHONEPE_SALT_INDEX = (process.env.PHONEPE_SALT_INDEX || '1').trim();
const PHONEPE_ENV = (process.env.PHONEPE_ENV || 'UAT').trim().toUpperCase();
const PHONEPE_BASE_URL =
  PHONEPE_ENV === 'PROD'
    ? 'https://api.phonepe.com/apis/hermes'
    : 'https://api-preprod.phonepe.com/apis/pg-sandbox';
const PUBLIC_BASE_URL = (process.env.PUBLIC_BASE_URL || '').trim().replace(/\/$/, '');

const MERCHANT_UPI_VPA = (process.env.MERCHANT_UPI_VPA || '').trim();
const MERCHANT_UPI_NAME = (process.env.MERCHANT_UPI_NAME || 'OFFBLACK DENIM').trim();

function isPhonePeConfigured() {
  return Boolean(PHONEPE_MERCHANT_ID && PHONEPE_SALT_KEY && PHONEPE_SALT_INDEX);
}

function isUpiVpaConfigured() {
  return /^[a-zA-Z0-9._-]{2,256}@[a-zA-Z]{2,64}$/.test(MERCHANT_UPI_VPA);
}

function getBaseUrl(req) {
  if (PUBLIC_BASE_URL) return PUBLIC_BASE_URL;
  const proto = (req.headers['x-forwarded-proto'] || req.protocol || 'https').toString().split(',')[0].trim();
  const host = (req.headers['x-forwarded-host'] || req.headers.host || 'localhost:8080').toString().split(',')[0].trim();
  return `${proto}://${host}`;
}

async function seedCatalogIfNeeded() {
  try {
    const colRef = db.collection('products');
    const existing = await colRef.get();
    const existingIds = new Set(existing.docs.map((d) => d.id));
    let createdCount = 0;

    for (const product of SEED_PRODUCTS) {
      if (!existingIds.has(product.id)) {
        const now = new Date().toISOString();
        await colRef.doc(product.id).set({
          ...product,
          createdAt: now,
          updatedAt: now,
        });
        createdCount += 1;
      }
    }
    if (createdCount > 0) {
      console.log(`Seeded ${createdCount} new catalog products into Firestore.`);
    } else {
      console.log(`Catalog ready (${existing.size} products in Firestore).`);
    }
  } catch (err) {
    console.error('Catalog seed error:', err?.message || err);
  }
}

async function requireAuth(req, res, next) {
  try {
    const authHeader = (req.headers.authorization || '').toString();
    if (!authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ error: 'Authentication required. Please sign in with Google.' });
    }
    const idToken = authHeader.slice(7).trim();
    if (!idToken) {
      return res.status(401).json({ error: 'Missing ID token.' });
    }
    const decoded = await adminAuth.verifyIdToken(idToken);
    req.user = decoded;
    return next();
  } catch (err) {
    console.error('Token verification failed:', err?.message || err);
    return res.status(401).json({ error: 'Invalid or expired sign-in session. Please sign in again.' });
  }
}

function buildPhonePeChecksum(base64Payload, apiPath) {
  const hash = crypto
    .createHash('sha256')
    .update(base64Payload + apiPath + PHONEPE_SALT_KEY)
    .digest('hex');
  return `${hash}###${PHONEPE_SALT_INDEX}`;
}

function sanitizeString(value, maxLen = 200) {
  if (typeof value !== 'string') return '';
  return value.trim().slice(0, maxLen);
}

function validateShipping(raw) {
  if (!raw || typeof raw !== 'object') return { error: 'Shipping details are required.' };
  const fullName = sanitizeString(raw.fullName, 100);
  const email = sanitizeString(raw.email, 160).toLowerCase();
  const phone = sanitizeString(raw.phone, 20).replace(/\s+/g, '');
  const addressLine1 = sanitizeString(raw.addressLine1, 200);
  const addressLine2 = sanitizeString(raw.addressLine2, 200);
  const city = sanitizeString(raw.city, 80);
  const state = sanitizeString(raw.state, 80);
  const pincode = sanitizeString(raw.pincode, 10);

  if (fullName.length < 2) return { error: 'Enter your full name (at least 2 characters).' };
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) return { error: 'Enter a valid email address.' };
  const phoneDigits = phone.replace(/^\+91/, '').replace(/\D/g, '');
  if (!/^[6-9]\d{9}$/.test(phoneDigits)) return { error: 'Enter a valid 10-digit Indian mobile number.' };
  if (addressLine1.length < 5) return { error: 'Enter your complete street address.' };
  if (city.length < 2) return { error: 'Enter your city.' };
  if (state.length < 2) return { error: 'Select or enter your state.' };
  if (!/^[1-9]\d{5}$/.test(pincode)) return { error: 'Enter a valid 6-digit Indian pincode.' };

  return {
    data: {
      fullName,
      email,
      phone: phoneDigits,
      addressLine1,
      addressLine2,
      city,
      state,
      pincode,
      country: 'India',
    },
  };
}

const VALID_SIZES = new Set(['28', '30', '32', '34', '36']);
const UNPAID_STATUSES = new Set([
  'AWAITING_PAYMENT_SETUP',
  'AWAITING_UPI_PAYMENT',
  'INITIATING_PHONEPE',
  'GATEWAY_ERROR',
  'AWAITING_VERIFICATION',
]);

const app = express();
app.disable('x-powered-by');
app.use(express.json({ limit: '512kb' }));

app.use((_req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'SAMEORIGIN');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  next();
});

app.get('/api/health', async (_req, res) => {
  try {
    const snap = await db.collection('products').limit(1).get();
    res.json({ ok: true, catalogAvailable: !snap.empty });
  } catch {
    res.status(503).json({ ok: false, error: 'Database temporarily unavailable.' });
  }
});

app.get('/api/payments/config', (_req, res) => {
  res.json({
    currency: 'INR',
    freeShippingThresholdInr: FREE_SHIPPING_THRESHOLD_INR,
    flatShippingInr: FLAT_SHIPPING_INR,
    phonepeConfigured: isPhonePeConfigured(),
    phonepeEnv: isPhonePeConfigured() ? PHONEPE_ENV : null,
    upiVpaConfigured: isUpiVpaConfigured(),
    merchantUpiName: MERCHANT_UPI_NAME,
    livePaymentsEnabled: isPhonePeConfigured() || isUpiVpaConfigured(),
    supportedMethods: [
      {
        id: 'PHONEPE',
        label: 'PhonePe PG / UPI Intent',
        ready: isPhonePeConfigured(),
        description: isPhonePeConfigured()
          ? `Connected (${PHONEPE_ENV === 'PROD' ? 'Live' : 'Sandbox'}) via PhonePe Payment Gateway.`
          : 'Gateway credentials pending merchant configuration. Orders are saved as awaiting payment.',
      },
      {
        id: 'UPI',
        label: 'UPI App / QR (GPay, PhonePe, Paytm, BHIM)',
        ready: isUpiVpaConfigured(),
        description: isUpiVpaConfigured()
          ? 'Pay directly via verified UPI deep link or dynamic QR, then submit your 12-digit UTR for manual verification.'
          : 'Merchant UPI ID pending configuration. Orders are reserved strictly as awaiting payment setup.',
      },
    ],
  });
});

app.get('/api/collections', (_req, res) => {
  res.json({ collections: COLLECTIONS });
});

app.get('/api/products', async (req, res) => {
  try {
    const snap = await db.collection('products').get();
    let items = snap.docs.map((d) => ({ id: d.id, ...d.data() }));

    const collectionFilter = sanitizeString(req.query.collection || '', 60).toLowerCase();
    const search = sanitizeString(req.query.search || '', 120).toLowerCase();
    const sort = sanitizeString(req.query.sort || 'featured', 40).toLowerCase();
    const minPrice = req.query.minPrice ? Number(req.query.minPrice) : null;
    const maxPrice = req.query.maxPrice ? Number(req.query.maxPrice) : null;

    if (collectionFilter && collectionFilter !== 'all') {
      items = items.filter((p) => Array.isArray(p.collections) && p.collections.includes(collectionFilter));
    }
    if (search) {
      items = items.filter((p) => {
        const hay = `${p.name} ${p.subtitle} ${p.colorway} ${p.sku} ${p.description} ${(p.collections || []).join(' ')}`.toLowerCase();
        return hay.includes(search);
      });
    }
    if (Number.isFinite(minPrice)) items = items.filter((p) => p.priceInr >= minPrice);
    if (Number.isFinite(maxPrice)) items = items.filter((p) => p.priceInr <= maxPrice);

    if (sort === 'price_asc') items.sort((a, b) => a.priceInr - b.priceInr);
    else if (sort === 'price_desc') items.sort((a, b) => b.priceInr - a.priceInr);
    else if (sort === 'newest') items.sort((a, b) => Number(Boolean(b.isNewArrival)) - Number(Boolean(a.isNewArrival)) || (a.sortOrder || 99) - (b.sortOrder || 99));
    else items.sort((a, b) => (a.sortOrder || 99) - (b.sortOrder || 99));

    res.json({ products: items });
  } catch (err) {
    console.error('Error listing products:', err?.message || err);
    res.status(500).json({ error: 'Unable to load catalog right now.' });
  }
});

app.get('/api/products/:slug', async (req, res) => {
  try {
    const slug = sanitizeString(req.params.slug, 120).toLowerCase();
    if (!/^[a-z0-9-]+$/.test(slug)) return res.status(400).json({ error: 'Invalid product identifier.' });
    const doc = await db.collection('products').doc(slug).get();
    if (!doc.exists) return res.status(404).json({ error: 'Product not found.' });
    return res.json({ product: { id: doc.id, ...doc.data() } });
  } catch (err) {
    console.error('Error loading product:', err?.message || err);
    return res.status(500).json({ error: 'Unable to load product.' });
  }
});

app.post('/api/orders', requireAuth, async (req, res) => {
  const uid = req.user.uid;
  const shippingCheck = validateShipping(req.body?.shipping);
  if (shippingCheck.error) {
    return res.status(400).json({ error: shippingCheck.error });
  }
  const shipping = shippingCheck.data;

  const paymentMethod = sanitizeString(req.body?.paymentMethod || '', 24).toUpperCase();
  if (!['PHONEPE', 'UPI'].includes(paymentMethod)) {
    return res.status(400).json({ error: 'Choose either PhonePe or UPI as your payment method.' });
  }

  const customerUpiId = sanitizeString(req.body?.customerUpiId || '', 120).toLowerCase();
  if (customerUpiId && !/^[a-zA-Z0-9._-]{2,256}@[a-zA-Z]{2,64}$/.test(customerUpiId)) {
    return res.status(400).json({ error: 'Enter a valid UPI ID (example: name@ybl or name@okicici) or leave it blank to use QR / app intent.' });
  }

  const rawItems = Array.isArray(req.body?.items) ? req.body.items : [];
  if (rawItems.length === 0 || rawItems.length > 20) {
    return res.status(400).json({ error: 'Your bag is empty or contains too many line items.' });
  }

  const requestedItems = [];
  for (const entry of rawItems) {
    const productId = sanitizeString(entry?.productId, 120).toLowerCase();
    const size = sanitizeString(String(entry?.size || ''), 8);
    const quantity = Number(entry?.quantity);
    if (!/^[a-z0-9-]+$/.test(productId) || !VALID_SIZES.has(size) || !Number.isInteger(quantity) || quantity < 1 || quantity > 10) {
      return res.status(400).json({ error: 'One or more items in your bag are invalid.' });
    }
    requestedItems.push({ productId, size, quantity });
  }

  const orderId = crypto.randomUUID();
  const shortHex = crypto.randomBytes(3).toString('hex').toUpperCase();
  const orderNumber = `OB-2026-${shortHex}`;
  const merchantTransactionId = `OBTX${Date.now()}${shortHex}`;
  const now = new Date().toISOString();

  try {
    const orderRecord = await db.runTransaction(async (tx) => {
      const productRefs = new Map();
      const productSnaps = new Map();

      for (const reqItem of requestedItems) {
        if (!productRefs.has(reqItem.productId)) {
          const ref = db.collection('products').doc(reqItem.productId);
          productRefs.set(reqItem.productId, ref);
          const snap = await tx.get(ref);
          if (!snap.exists) {
            throw Object.assign(new Error(`Product "${reqItem.productId}" is no longer available.`), { status: 404 });
          }
          productSnaps.set(reqItem.productId, snap);
        }
      }

      // Check and stage inventory decrements
      const stagedSizes = new Map();
      const lineItems = [];
      let subtotalInr = 0;

      for (const reqItem of requestedItems) {
        const snap = productSnaps.get(reqItem.productId);
        const data = snap.data();
        const currentSizes = stagedSizes.get(reqItem.productId) || { ...(data.sizes || {}) };
        const available = Number(currentSizes[reqItem.size] || 0);
        if (available < reqItem.quantity) {
          throw Object.assign(
            new Error(`${data.name} (${data.colorway}) size ${reqItem.size} only has ${available} left in stock.`),
            { status: 409 }
          );
        }
        currentSizes[reqItem.size] = available - reqItem.quantity;
        stagedSizes.set(reqItem.productId, currentSizes);

        const unitPriceInr = Number(data.priceInr);
        const lineTotalInr = unitPriceInr * reqItem.quantity;
        subtotalInr += lineTotalInr;

        lineItems.push({
          productId: snap.id,
          slug: data.slug,
          name: data.name,
          colorway: data.colorway,
          sku: data.sku,
          size: reqItem.size,
          quantity: reqItem.quantity,
          unitPriceInr,
          lineTotalInr,
          image: data.images?.front || '',
          mediaType: data.mediaType || 'concept_wash_study',
        });
      }

      const shippingInr = subtotalInr >= FREE_SHIPPING_THRESHOLD_INR ? 0 : FLAT_SHIPPING_INR;
      const totalInr = subtotalInr + shippingInr;

      for (const [productId, updatedSizes] of stagedSizes.entries()) {
        const totalStock = Object.values(updatedSizes).reduce((acc, n) => acc + Number(n || 0), 0);
        tx.update(productRefs.get(productId), {
          sizes: updatedSizes,
          totalStock,
          updatedAt: now,
        });
      }

      let paymentStatus = 'AWAITING_PAYMENT_SETUP';
      let paymentNote =
        'Inventory is reserved for this order request. No payment has been charged because live merchant UPI/PhonePe credentials are not yet connected.';

      if (paymentMethod === 'PHONEPE' && isPhonePeConfigured()) {
        paymentStatus = 'INITIATING_PHONEPE';
        paymentNote = 'Redirecting to PhonePe Payment Gateway to complete payment.';
      } else if (paymentMethod === 'UPI' && isUpiVpaConfigured()) {
        paymentStatus = 'AWAITING_UPI_PAYMENT';
        paymentNote = 'Complete payment using the UPI link or QR code below, then submit your 12-digit UTR number for manual verification.';
      }

      const record = {
        id: orderId,
        ownerId: uid,
        orderNumber,
        merchantTransactionId,
        items: lineItems,
        shipping,
        paymentMethod,
        customerUpiId: customerUpiId || null,
        paymentStatus,
        paymentNote,
        orderStatus: 'PENDING_PAYMENT',
        currency: 'INR',
        subtotalInr,
        shippingInr,
        totalInr,
        inventoryRestored: false,
        utrReference: null,
        utrSubmittedAt: null,
        phonepeRedirectUrl: null,
        upiIntentUri: null,
        createdAt: now,
        updatedAt: now,
      };

      tx.set(db.collection('orders').doc(orderId), record);
      return record;
    });

    // Clear owner's cart items after successful reservation
    const cartSnap = await db.collection('cartItems').where('ownerId', '==', uid).get();
    if (!cartSnap.empty) {
      const batch = db.batch();
      cartSnap.docs.forEach((doc) => batch.delete(doc.ref));
      await batch.commit();
    }

    // Handle genuine PhonePe PG initiation or UPI deep link/QR generation
    let upiQrDataUrl = null;
    const updates = {};

    if (paymentMethod === 'UPI' && isUpiVpaConfigured()) {
      const params = new URLSearchParams({
        pa: MERCHANT_UPI_VPA,
        pn: MERCHANT_UPI_NAME,
        am: orderRecord.totalInr.toFixed(2),
        cu: 'INR',
        tr: merchantTransactionId,
        tn: `OFFBLACK ${orderNumber}`,
      });
      const upiIntentUri = `upi://pay?${params.toString()}`;
      upiQrDataUrl = await QRCode.toDataURL(upiIntentUri, {
        width: 320,
        margin: 2,
        color: { dark: '#0B0B0C', light: '#F4F3EF' },
      });
      updates.upiIntentUri = upiIntentUri;
      orderRecord.upiIntentUri = upiIntentUri;
    } else if (paymentMethod === 'PHONEPE' && isPhonePeConfigured()) {
      try {
        const baseUrl = getBaseUrl(req);
        const payPayload = {
          merchantId: PHONEPE_MERCHANT_ID,
          merchantTransactionId,
          merchantUserId: uid.slice(0, 36),
          amount: Math.round(orderRecord.totalInr * 100), // paise
          redirectUrl: `${baseUrl}/orders?order=${orderId}`,
          redirectMode: 'REDIRECT',
          callbackUrl: `${baseUrl}/api/payments/phonepe/webhook`,
          mobileNumber: shipping.phone,
          paymentInstrument: { type: 'PAY_PAGE' },
        };
        const base64Payload = Buffer.from(JSON.stringify(payPayload)).toString('base64');
        const apiPath = '/pg/v1/pay';
        const checksum = buildPhonePeChecksum(base64Payload, apiPath);

        const phonepeRes = await fetch(`${PHONEPE_BASE_URL}${apiPath}`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'X-VERIFY': checksum,
            accept: 'application/json',
          },
          body: JSON.stringify({ request: base64Payload }),
        });

        const phonepeJson = await phonepeRes.json().catch(() => null);
        const redirectUrl = phonepeJson?.data?.instrumentResponse?.redirectInfo?.url;
        if (phonepeRes.ok && phonepeJson?.success && redirectUrl) {
          updates.phonepeRedirectUrl = redirectUrl;
          updates.paymentStatus = 'AWAITING_PHONEPE_PAYMENT';
          updates.paymentNote = 'PhonePe checkout session created. Complete authorization inside PhonePe.';
          orderRecord.phonepeRedirectUrl = redirectUrl;
          orderRecord.paymentStatus = 'AWAITING_PHONEPE_PAYMENT';
          orderRecord.paymentNote = updates.paymentNote;
        } else {
          updates.paymentStatus = 'GATEWAY_ERROR';
          updates.paymentNote = phonepeJson?.message || 'PhonePe gateway did not return a checkout URL. No payment was charged.';
          orderRecord.paymentStatus = 'GATEWAY_ERROR';
          orderRecord.paymentNote = updates.paymentNote;
        }
      } catch (gwErr) {
        console.error('PhonePe initiation failed:', gwErr?.message || gwErr);
        updates.paymentStatus = 'GATEWAY_ERROR';
        updates.paymentNote = 'Could not reach PhonePe Payment Gateway right now. No payment was charged.';
        orderRecord.paymentStatus = 'GATEWAY_ERROR';
        orderRecord.paymentNote = updates.paymentNote;
      }
    }

    if (Object.keys(updates).length > 0) {
      updates.updatedAt = new Date().toISOString();
      await db.collection('orders').doc(orderId).update(updates);
    }

    return res.status(201).json({ order: orderRecord, upiQrDataUrl });
  } catch (err) {
    const status = err?.status || 500;
    console.error('Order creation error:', err?.message || err);
    return res.status(status).json({ error: err?.message || 'Unable to create order right now.' });
  }
});

app.get('/api/orders/:orderId/upi-qr', requireAuth, async (req, res) => {
  try {
    const orderId = sanitizeString(req.params.orderId, 80);
    const snap = await db.collection('orders').doc(orderId).get();
    if (!snap.exists) return res.status(404).json({ error: 'Order not found.' });
    const data = snap.data();
    if (data.ownerId !== req.user.uid) return res.status(403).json({ error: 'Forbidden.' });
    if (!data.upiIntentUri) return res.status(404).json({ error: 'No UPI link configured for this order.' });
    const upiQrDataUrl = await QRCode.toDataURL(data.upiIntentUri, {
      width: 320,
      margin: 2,
      color: { dark: '#0B0B0C', light: '#F4F3EF' },
    });
    return res.json({ upiQrDataUrl, upiIntentUri: data.upiIntentUri });
  } catch (err) {
    console.error('QR generation failed:', err?.message || err);
    return res.status(500).json({ error: 'Unable to generate UPI QR.' });
  }
});

app.post('/api/orders/:orderId/submit-utr', requireAuth, async (req, res) => {
  try {
    const orderId = sanitizeString(req.params.orderId, 80);
    const utr = sanitizeString(String(req.body?.utr || ''), 24).replace(/\s+/g, '');
    if (!/^\d{12}$/.test(utr)) {
      return res.status(400).json({ error: 'Enter the exact 12-digit UPI UTR / Reference number from your payment app.' });
    }

    const ref = db.collection('orders').doc(orderId);
    const updated = await db.runTransaction(async (tx) => {
      const snap = await tx.get(ref);
      if (!snap.exists) throw Object.assign(new Error('Order not found.'), { status: 404 });
      const data = snap.data();
      if (data.ownerId !== req.user.uid) throw Object.assign(new Error('Forbidden.'), { status: 403 });
      if (!UNPAID_STATUSES.has(data.paymentStatus) || data.orderStatus === 'CANCELLED') {
        throw Object.assign(new Error('This order cannot accept a UTR reference in its current state.'), { status: 409 });
      }
      const now = new Date().toISOString();
      const patch = {
        utrReference: utr,
        utrSubmittedAt: now,
        paymentStatus: 'AWAITING_VERIFICATION',
        paymentNote: 'UTR reference recorded. Order remains unconfirmed until the merchant verifies receipt in their bank/UPI statement.',
        updatedAt: now,
      };
      tx.update(ref, patch);
      return { ...data, ...patch };
    });

    return res.json({ order: updated });
  } catch (err) {
    return res.status(err?.status || 500).json({ error: err?.message || 'Unable to submit UTR reference.' });
  }
});

app.post('/api/orders/:orderId/cancel', requireAuth, async (req, res) => {
  try {
    const orderId = sanitizeString(req.params.orderId, 80);
    const orderRef = db.collection('orders').doc(orderId);

    const updated = await db.runTransaction(async (tx) => {
      const orderSnap = await tx.get(orderRef);
      if (!orderSnap.exists) throw Object.assign(new Error('Order not found.'), { status: 404 });
      const order = orderSnap.data();
      if (order.ownerId !== req.user.uid) throw Object.assign(new Error('Forbidden.'), { status: 403 });
      if (order.orderStatus === 'CANCELLED') return order;
      if (!UNPAID_STATUSES.has(order.paymentStatus) && order.paymentStatus !== 'AWAITING_PHONEPE_PAYMENT') {
        throw Object.assign(new Error('Confirmed or paid orders must be cancelled through support.'), { status: 409 });
      }

      if (!order.inventoryRestored && Array.isArray(order.items)) {
        const prodSnaps = new Map();
        for (const item of order.items) {
          if (!prodSnaps.has(item.productId)) {
            const pSnap = await tx.get(db.collection('products').doc(item.productId));
            if (pSnap.exists) prodSnaps.set(item.productId, pSnap);
          }
        }
        const stagedSizes = new Map();
        for (const item of order.items) {
          const pSnap = prodSnaps.get(item.productId);
          if (!pSnap) continue;
          const sizes = stagedSizes.get(item.productId) || { ...(pSnap.data().sizes || {}) };
          sizes[item.size] = Number(sizes[item.size] || 0) + Number(item.quantity || 0);
          stagedSizes.set(item.productId, sizes);
        }
        const now = new Date().toISOString();
        for (const [productId, sizes] of stagedSizes.entries()) {
          const totalStock = Object.values(sizes).reduce((acc, n) => acc + Number(n || 0), 0);
          tx.update(db.collection('products').doc(productId), { sizes, totalStock, updatedAt: now });
        }
      }

      const now = new Date().toISOString();
      const patch = {
        orderStatus: 'CANCELLED',
        paymentStatus: 'CANCELLED',
        inventoryRestored: true,
        paymentNote: 'Order cancelled and reserved inventory returned to stock.',
        updatedAt: now,
      };
      tx.update(orderRef, patch);
      return { ...order, ...patch };
    });

    return res.json({ order: updated });
  } catch (err) {
    return res.status(err?.status || 500).json({ error: err?.message || 'Unable to cancel order.' });
  }
});

app.post('/api/payments/phonepe/webhook', async (req, res) => {
  try {
    if (!isPhonePeConfigured()) {
      return res.status(503).json({ error: 'PhonePe gateway not configured.' });
    }
    const base64Response = typeof req.body?.response === 'string' ? req.body.response : '';
    const receivedVerify = (req.headers['x-verify'] || '').toString();
    if (!base64Response || !receivedVerify) {
      return res.status(400).json({ error: 'Missing webhook payload or signature.' });
    }
    const expectedHash = crypto
      .createHash('sha256')
      .update(base64Response + PHONEPE_SALT_KEY)
      .digest('hex');
    const expectedVerify = `${expectedHash}###${PHONEPE_SALT_INDEX}`;

    const a = Buffer.from(receivedVerify);
    const b = Buffer.from(expectedVerify);
    if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
      return res.status(401).json({ error: 'Invalid webhook signature.' });
    }

    const decoded = JSON.parse(Buffer.from(base64Response, 'base64').toString('utf8'));
    const txId = decoded?.data?.merchantTransactionId;
    if (!txId) return res.status(400).json({ error: 'Missing merchantTransactionId.' });

    const snap = await db.collection('orders').where('merchantTransactionId', '==', txId).limit(1).get();
    if (snap.empty) return res.status(404).json({ error: 'Order not found.' });

    const orderDoc = snap.docs[0];
    const isSuccess = decoded?.success === true && decoded?.code === 'PAYMENT_SUCCESS';
    await orderDoc.ref.update({
      paymentStatus: isSuccess ? 'PAID' : 'PAYMENT_FAILED',
      orderStatus: isSuccess ? 'CONFIRMED' : 'PENDING_PAYMENT',
      paymentNote: isSuccess
        ? 'Verified PhonePe payment confirmation received via signed webhook.'
        : decoded?.message || 'PhonePe reported an incomplete or failed payment.',
      phonepeTransactionId: decoded?.data?.transactionId || null,
      updatedAt: new Date().toISOString(),
    });

    return res.json({ received: true });
  } catch (err) {
    console.error('PhonePe webhook error:', err?.message || err);
    return res.status(500).json({ error: 'Webhook processing error.' });
  }
});

app.post('/api/newsletter', async (req, res) => {
  try {
    const email = sanitizeString(req.body?.email || '', 160).toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
      return res.status(400).json({ error: 'Enter a valid email address.' });
    }
    const id = crypto.createHash('sha256').update(email).digest('hex').slice(0, 32);
    const ref = db.collection('newsletterSubscribers').doc(id);
    const snap = await ref.get();
    if (snap.exists) {
      return res.json({ ok: true, alreadySubscribed: true, message: 'This email is already on the OFFBLACK dispatch list.' });
    }
    await ref.set({ email, createdAt: new Date().toISOString() });
    return res.status(201).json({ ok: true, alreadySubscribed: false, message: 'Added to the OFFBLACK dispatch list.' });
  } catch (err) {
    console.error('Newsletter error:', err?.message || err);
    return res.status(500).json({ error: 'Could not save subscription right now.' });
  }
});

app.post('/api/contact', async (req, res) => {
  try {
    const name = sanitizeString(req.body?.name || '', 120);
    const email = sanitizeString(req.body?.email || '', 160).toLowerCase();
    const subject = sanitizeString(req.body?.subject || '', 160);
    const message = sanitizeString(req.body?.message || '', 2000);

    if (name.length < 2) return res.status(400).json({ error: 'Enter your name.' });
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) return res.status(400).json({ error: 'Enter a valid email address.' });
    if (subject.length < 3) return res.status(400).json({ error: 'Enter a brief subject.' });
    if (message.length < 10) return res.status(400).json({ error: 'Message must be at least 10 characters.' });

    const inquiryId = `INQ-${crypto.randomBytes(3).toString('hex').toUpperCase()}`;
    await db.collection('contactInquiries').doc(inquiryId).set({
      id: inquiryId,
      name,
      email,
      subject,
      message,
      createdAt: new Date().toISOString(),
    });
    return res.status(201).json({ ok: true, referenceId: inquiryId, message: 'Your message has been logged.' });
  } catch (err) {
    console.error('Contact inquiry error:', err?.message || err);
    return res.status(500).json({ error: 'Could not submit inquiry right now.' });
  }
});

// Unknown /api routes return JSON 404
app.all('/api/*', (_req, res) => {
  res.status(404).json({ error: 'API route not found.' });
});

// Static frontend build
const distDir = path.join(__dirname, 'dist');
app.use(express.static(distDir, { maxAge: '1h', index: false }));

app.get('*', (_req, res) => {
  const indexHtml = path.join(distDir, 'index.html');
  if (fs.existsSync(indexHtml)) {
    return res.sendFile(indexHtml);
  }
  return res.status(503).send('Storefront build not found. Run npm run build first.');
});

const PORT = Number(process.env.PORT || 8080);
const HOST = process.env.K_SERVICE ? '0.0.0.0' : '127.0.0.1';

app.listen(PORT, HOST, () => {
  console.log(`OFFBLACK DENIM server running at http://localhost:${PORT}`);
  seedCatalogIfNeeded();
});
