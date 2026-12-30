import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import dotenv from 'dotenv';
import express from 'express';
import { createServer as createViteServer } from 'vite';
import {
  FLAT_SHIPPING_COST,
  FRAGRANCES,
  FREE_SHIPPING_THRESHOLD,
} from './src/data/catalog.ts';

dotenv.config();

const PORT = Number(process.env.PORT) || 3000;
const VERIFICATION_SECRET =
  process.env.VERIFICATION_SECRET && process.env.VERIFICATION_SECRET.trim().length > 0
    ? process.env.VERIFICATION_SECRET.trim()
    : crypto.randomBytes(32).toString('hex');

const CODE_TTL_MS = 10 * 60 * 1000; // 10 minutes
const RESEND_COOLDOWN_MS = 15 * 1000; // 15 seconds
const MAX_VERIFY_ATTEMPTS = 5;
const TOKEN_TTL_MS = 30 * 60 * 1000; // 30 minutes

interface StoredChallenge {
  codeHash: string;
  contact: string;
  channel: 'email' | 'sms';
  maskedContact: string;
  expiresAt: number;
  lastSentAt: number;
  attempts: number;
}

interface OrderRecord {
  orderId: string;
  createdAt: string;
  maskedContact: string;
  channel: 'email' | 'sms';
  items: Array<{
    id: string;
    name: string;
    house: string;
    sizeMl: number;
    sizeLabel: string;
    quantity: number;
    unitPrice: number;
    lineTotal: number;
  }>;
  subtotal: number;
  shipping: number;
  total: number;
  paymentMethod: 'card' | 'paypal' | 'venmo' | 'apple_cash';
  paymentSummary: string;
  shippingName?: string;
  shippingAddress?: string;
  estimatedDispatch: string;
}

const challenges = new Map<string, StoredChallenge>();
const orders = new Map<string, OrderRecord>();

// Live per-fragrance stock counts (initialized from catalog seed in src/data/catalog.ts)
const stockMap = new Map<string, number>(
  FRAGRANCES.map((item) => [item.id, item.stock]),
);

// Periodic cleanup of expired verification codes so memory stays bounded
setInterval(() => {
  const now = Date.now();
  for (const [key, value] of challenges.entries()) {
    if (value.expiresAt <= now) {
      challenges.delete(key);
    }
  }
}, 60 * 1000).unref();

function hmacDigest(input: string): string {
  return crypto.createHmac('sha256', VERIFICATION_SECRET).update(input).digest('hex');
}

function safeEqualHex(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(Buffer.from(a, 'utf8'), Buffer.from(b, 'utf8'));
}

function normalizeEmail(raw: string): string {
  return raw.trim().toLowerCase();
}

function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email) && email.length <= 254;
}

function normalizePhone(raw: string): string {
  const trimmed = raw.trim();
  const hasPlus = trimmed.startsWith('+');
  const digits = trimmed.replace(/\D/g, '');
  if (digits.length === 10) return `+1${digits}`;
  if (digits.length >= 10 && digits.length <= 15) return hasPlus ? `+${digits}` : `+${digits}`;
  return '';
}

function maskContact(channel: 'email' | 'sms', normalized: string): string {
  if (channel === 'email') {
    const [local, domain] = normalized.split('@');
    if (!local || !domain) return '***';
    const visible = local.length <= 2 ? local.slice(0, 1) : local.slice(0, 2);
    return `${visible}${'*'.repeat(Math.min(Math.max(local.length - visible.length, 2), 6))}@${domain}`;
  }
  const digits = normalized.replace(/\D/g, '');
  const tail = digits.slice(-4);
  return `•••-•••-${tail}`;
}

function createVerificationToken(payload: {
  contactKey: string;
  channel: 'email' | 'sms';
  maskedContact: string;
}): string {
  const exp = Date.now() + TOKEN_TTL_MS;
  const body = Buffer.from(JSON.stringify({ ...payload, exp }), 'utf8').toString('base64url');
  const sig = crypto.createHmac('sha256', VERIFICATION_SECRET).update(body).digest('base64url');
  return `${body}.${sig}`;
}

function verifyVerificationToken(
  token: string,
): { contactKey: string; channel: 'email' | 'sms'; maskedContact: string; exp: number } | null {
  if (typeof token !== 'string' || !token.includes('.')) return null;
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [body, sig] = parts;
  const expected = crypto.createHmac('sha256', VERIFICATION_SECRET).update(body).digest('base64url');
  if (sig.length !== expected.length) return null;
  if (!crypto.timingSafeEqual(Buffer.from(sig, 'utf8'), Buffer.from(expected, 'utf8'))) return null;

  try {
    const parsed = JSON.parse(Buffer.from(body, 'base64url').toString('utf8')) as {
      contactKey?: string;
      channel?: 'email' | 'sms';
      maskedContact?: string;
      exp?: number;
    };
    if (
      typeof parsed.contactKey !== 'string' ||
      (parsed.channel !== 'email' && parsed.channel !== 'sms') ||
      typeof parsed.maskedContact !== 'string' ||
      typeof parsed.exp !== 'number' ||
      parsed.exp <= Date.now()
    ) {
      return null;
    }
    return {
      contactKey: parsed.contactKey,
      channel: parsed.channel,
      maskedContact: parsed.maskedContact,
      exp: parsed.exp,
    };
  } catch {
    return null;
  }
}

function passesLuhnCheck(cardDigits: string): boolean {
  if (!/^\d{13,19}$/.test(cardDigits)) return false;
  let sum = 0;
  let alternate = false;
  for (let i = cardDigits.length - 1; i >= 0; i -= 1) {
    let digit = Number(cardDigits[i]);
    if (alternate) {
      digit *= 2;
      if (digit > 9) digit -= 9;
    }
    sum += digit;
    alternate = !alternate;
  }
  return sum % 10 === 0;
}

function detectCardBrand(digits: string): string {
  if (/^4/.test(digits)) return 'Visa';
  if (/^(5[1-5]|2[2-7])/.test(digits)) return 'Mastercard';
  if (/^3[47]/.test(digits)) return 'American Express';
  if (/^6(?:011|5)/.test(digits)) return 'Discover';
  return 'Card';
}

function hasLiveEmailProvider(): boolean {
  return Boolean(process.env.RESEND_API_KEY && process.env.RESEND_FROM_EMAIL);
}

function hasLiveSmsProvider(): boolean {
  return Boolean(
    process.env.TWILIO_ACCOUNT_SID &&
      process.env.TWILIO_AUTH_TOKEN &&
      process.env.TWILIO_FROM_NUMBER,
  );
}

async function sendLiveEmail(to: string, code: string): Promise<boolean> {
  if (!hasLiveEmailProvider()) return false;
  const response = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      from: process.env.RESEND_FROM_EMAIL,
      to: [to],
      subject: 'Your Scent Vault verification code',
      text: `Your Scent Vault verification code is ${code}. It expires in 10 minutes.`,
    }),
  });
  return response.ok;
}

async function sendLiveSms(to: string, code: string): Promise<boolean> {
  if (!hasLiveSmsProvider()) return false;
  const sid = process.env.TWILIO_ACCOUNT_SID!;
  const auth = Buffer.from(`${sid}:${process.env.TWILIO_AUTH_TOKEN}`).toString('base64');
  const params = new URLSearchParams({
    From: process.env.TWILIO_FROM_NUMBER!,
    To: to,
    Body: `Scent Vault: Your verification code is ${code}. Expires in 10 minutes.`,
  });
  const response = await fetch(`https://api.twilio.com/2010-04-01/Accounts/${sid}/Messages.json`, {
    method: 'POST',
    headers: {
      Authorization: `Basic ${auth}`,
      'Content-Type': 'application/x-www-form-urlencoded',
    },
    body: params.toString(),
  });
  return response.ok;
}

async function startServer() {
  const app = express();
  app.set('trust proxy', 1);
  app.disable('x-powered-by');
  app.use(express.json({ limit: '16kb' }));

  app.get('/api/catalog', (_req, res) => {
    res.json({
      fragrances: FRAGRANCES.map((item) => ({
        ...item,
        stock: stockMap.get(item.id) ?? item.stock,
      })),
    });
  });

  app.post('/api/verification/send', async (req, res) => {
    const channelRaw = req.body?.channel;
    const contactRaw = req.body?.contact;

    if ((channelRaw !== 'email' && channelRaw !== 'sms') || typeof contactRaw !== 'string') {
      res.status(400).json({ error: 'Please provide a valid email address or phone number.' });
      return;
    }

    const channel: 'email' | 'sms' = channelRaw;
    let normalized = '';
    if (channel === 'email') {
      const candidate = normalizeEmail(contactRaw);
      if (!isValidEmail(candidate)) {
        res.status(400).json({ error: 'Please enter a valid email address.' });
        return;
      }
      normalized = candidate;
    } else {
      const candidate = normalizePhone(contactRaw);
      if (!candidate) {
        res.status(400).json({ error: 'Please enter a valid 10-digit or international phone number.' });
        return;
      }
      normalized = candidate;
    }

    const contactKey = hmacDigest(`${channel}:${normalized}`);
    const existing = challenges.get(contactKey);
    const now = Date.now();
    if (existing && now - existing.lastSentAt < RESEND_COOLDOWN_MS) {
      const waitSeconds = Math.ceil((RESEND_COOLDOWN_MS - (now - existing.lastSentAt)) / 1000);
      res.status(429).json({
        error: `Please wait ${waitSeconds}s before requesting another verification code.`,
      });
      return;
    }

    const code = String(crypto.randomInt(100000, 1000000));
    const maskedContact = maskContact(channel, normalized);
    const challenge: StoredChallenge = {
      codeHash: hmacDigest(`${contactKey}:${code}`),
      contact: normalized,
      channel,
      maskedContact,
      expiresAt: now + CODE_TTL_MS,
      lastSentAt: now,
      attempts: 0,
    };

    let sentLive = false;
    try {
      if (channel === 'email' && hasLiveEmailProvider()) {
        sentLive = await sendLiveEmail(normalized, code);
      } else if (channel === 'sms' && hasLiveSmsProvider()) {
        sentLive = await sendLiveSms(normalized, code);
      }
    } catch {
      sentLive = false;
    }

    challenges.set(contactKey, challenge);

    res.json({
      sent: true,
      channel,
      maskedContact,
      expiresInSeconds: Math.floor(CODE_TTL_MS / 1000),
      deliveryMode: sentLive ? 'live' : 'preview',
      // Only return previewCode when no live email/SMS provider is configured
      previewCode: sentLive ? undefined : code,
    });
  });

  app.post('/api/verification/verify', (req, res) => {
    const channelRaw = req.body?.channel;
    const contactRaw = req.body?.contact;
    const codeRaw = req.body?.code;

    if (
      (channelRaw !== 'email' && channelRaw !== 'sms') ||
      typeof contactRaw !== 'string' ||
      typeof codeRaw !== 'string'
    ) {
      res.status(400).json({ error: 'Invalid verification request.' });
      return;
    }

    const code = codeRaw.replace(/\D/g, '');
    if (code.length !== 6) {
      res.status(400).json({ error: 'Enter the 6-digit verification code.' });
      return;
    }

    const channel: 'email' | 'sms' = channelRaw;
    const normalized = channel === 'email' ? normalizeEmail(contactRaw) : normalizePhone(contactRaw);
    const contactKey = hmacDigest(`${channel}:${normalized}`);
    const challenge = challenges.get(contactKey);

    if (!challenge || challenge.expiresAt <= Date.now()) {
      challenges.delete(contactKey);
      res.status(400).json({ error: 'Code expired or not found. Please request a new code.' });
      return;
    }

    challenge.attempts += 1;
    if (challenge.attempts > MAX_VERIFY_ATTEMPTS) {
      challenges.delete(contactKey);
      res.status(429).json({ error: 'Too many incorrect attempts. Please request a new code.' });
      return;
    }

    const expectedHash = hmacDigest(`${contactKey}:${code}`);
    if (!safeEqualHex(challenge.codeHash, expectedHash)) {
      const remaining = MAX_VERIFY_ATTEMPTS - challenge.attempts;
      res.status(400).json({
        error:
          remaining > 0
            ? `Incorrect verification code. ${remaining} attempt${remaining === 1 ? '' : 's'} left.`
            : 'Too many incorrect attempts. Please request a new code.',
      });
      return;
    }

    challenges.delete(contactKey);
    const verificationToken = createVerificationToken({
      contactKey,
      channel: challenge.channel,
      maskedContact: challenge.maskedContact,
    });

    res.json({
      verified: true,
      verificationToken,
      maskedContact: challenge.maskedContact,
      channel: challenge.channel,
    });
  });

  app.post('/api/orders', (req, res) => {
    const verificationToken = req.body?.verificationToken;
    const itemsRaw = req.body?.items;
    const paymentRaw = req.body?.payment;
    const shippingRaw = req.body?.shipping;

    const verifiedSession = verifyVerificationToken(verificationToken);
    if (!verifiedSession) {
      res.status(401).json({
        error: 'Please verify your email or phone number before placing an order.',
      });
      return;
    }

    if (!Array.isArray(itemsRaw) || itemsRaw.length === 0 || itemsRaw.length > 25) {
      res.status(400).json({ error: 'Your bag is empty.' });
      return;
    }

    // Recompute authoritative prices strictly from the server catalog
    const lineItems: OrderRecord['items'] = [];
    for (const rawItem of itemsRaw) {
      if (!rawItem || typeof rawItem !== 'object') {
        res.status(400).json({ error: 'Invalid bag item.' });
        return;
      }
      const id = typeof rawItem.id === 'string' ? rawItem.id : '';
      const sizeMl = Number(rawItem.sizeMl);
      const quantity = Number(rawItem.quantity);
      if (!Number.isInteger(quantity) || quantity < 1 || quantity > 20) {
        res.status(400).json({ error: 'Invalid item quantity.' });
        return;
      }
      const product = FRAGRANCES.find((item) => item.id === id);
      if (!product) {
        res.status(400).json({ error: 'A selected fragrance is no longer available.' });
        return;
      }
      const variant = product.variants.find((v) => v.sizeMl === sizeMl) ?? product.variants[0];
      lineItems.push({
        id: product.id,
        name: product.name,
        house: product.house,
        sizeMl: variant.sizeMl,
        sizeLabel: variant.sizeLabel,
        quantity,
        unitPrice: variant.price,
        lineTotal: variant.price * quantity,
      });
    }

    // Check stock availability across combined quantities per bottle ID
    const requestedById = new Map<string, number>();
    for (const item of lineItems) {
      requestedById.set(item.id, (requestedById.get(item.id) ?? 0) + item.quantity);
    }
    for (const [productId, needed] of requestedById.entries()) {
      const product = FRAGRANCES.find((item) => item.id === productId);
      const available = stockMap.get(productId) ?? product?.stock ?? 0;
      if (needed > available) {
        res.status(409).json({
          error:
            available === 0
              ? `${product?.name ?? 'This fragrance'} is currently out of stock.`
              : `Only ${available} left of ${product?.name ?? 'this fragrance'}. Please lower the quantity.`,
        });
        return;
      }
    }

    if (!paymentRaw || typeof paymentRaw !== 'object') {
      res.status(400).json({ error: 'Please select a payment method.' });
      return;
    }

    const method = paymentRaw.method;
    let paymentSummary = '';

    if (method === 'card') {
      const cardholder = typeof paymentRaw.cardholder === 'string' ? paymentRaw.cardholder.trim() : '';
      const digits = typeof paymentRaw.cardNumber === 'string' ? paymentRaw.cardNumber.replace(/\D/g, '') : '';
      const expiry = typeof paymentRaw.expiry === 'string' ? paymentRaw.expiry.trim() : '';
      const cvc = typeof paymentRaw.cvc === 'string' ? paymentRaw.cvc.replace(/\D/g, '') : '';

      if (cardholder.length < 2 || cardholder.length > 80) {
        res.status(400).json({ error: 'Enter the cardholder name.' });
        return;
      }
      if (!passesLuhnCheck(digits)) {
        res.status(400).json({ error: 'Enter a valid card number.' });
        return;
      }
      const expMatch = /^(0[1-9]|1[0-2])\/(\d{2})$/.exec(expiry);
      if (!expMatch) {
        res.status(400).json({ error: 'Enter expiry as MM/YY.' });
        return;
      }
      const expMonth = Number(expMatch[1]);
      const expYear = 2000 + Number(expMatch[2]);
      const now = new Date();
      if (expYear < now.getFullYear() || (expYear === now.getFullYear() && expMonth < now.getMonth() + 1)) {
        res.status(400).json({ error: 'This card appears to be expired.' });
        return;
      }
      if (cvc.length < 3 || cvc.length > 4) {
        res.status(400).json({ error: 'Enter a 3- or 4-digit CVC code.' });
        return;
      }
      // Immediately discard full PAN and CVC; store only brand + last 4 digits
      paymentSummary = `${detectCardBrand(digits)} ending in ${digits.slice(-4)}`;
    } else if (method === 'paypal') {
      const handle = typeof paymentRaw.handle === 'string' ? paymentRaw.handle.trim() : '';
      if (handle.length < 3 || handle.length > 120) {
        res.status(400).json({ error: 'Enter your PayPal email or @username.' });
        return;
      }
      paymentSummary = `PayPal · ${handle}`;
    } else if (method === 'venmo') {
      const handle = typeof paymentRaw.handle === 'string' ? paymentRaw.handle.trim() : '';
      if (handle.length < 2 || handle.length > 80) {
        res.status(400).json({ error: 'Enter your Venmo @handle or phone number.' });
        return;
      }
      const normalizedHandle = handle.startsWith('@') || handle.includes('@') || /\d{7,}/.test(handle)
        ? handle
        : `@${handle}`;
      paymentSummary = `Venmo · ${normalizedHandle}`;
    } else if (method === 'apple_cash') {
      const note = typeof paymentRaw.note === 'string' ? paymentRaw.note.trim().slice(0, 80) : '';
      paymentSummary = note ? `Apple Cash · ${note}` : 'Apple Cash (no card required)';
    } else {
      res.status(400).json({ error: 'Please select a supported payment method.' });
      return;
    }

    const subtotal = lineItems.reduce((sum, item) => sum + item.lineTotal, 0);
    const shipping = subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : FLAT_SHIPPING_COST;
    const total = Math.round(subtotal + shipping);
    const orderId = `SV-${crypto.randomInt(1000, 9999)}${crypto.randomBytes(1).toString('hex').toUpperCase()}`;

    const shippingName =
      shippingRaw && typeof shippingRaw.name === 'string'
        ? shippingRaw.name.trim().slice(0, 100)
        : undefined;
    const shippingAddress =
      shippingRaw && typeof shippingRaw.address === 'string'
        ? shippingRaw.address.trim().slice(0, 200)
        : undefined;

    const order: OrderRecord = {
      orderId,
      createdAt: new Date().toISOString(),
      maskedContact: verifiedSession.maskedContact,
      channel: verifiedSession.channel,
      items: lineItems,
      subtotal,
      shipping,
      total,
      paymentMethod: method,
      paymentSummary,
      shippingName: shippingName || undefined,
      shippingAddress: shippingAddress || undefined,
      estimatedDispatch: 'Ships within 1–2 business days',
    };

    // Atomically decrement stock once payment validation succeeds
    const stockUpdates: Record<string, number> = {};
    for (const [productId, needed] of requestedById.entries()) {
      const current = stockMap.get(productId) ?? 0;
      const updated = Math.max(0, current - needed);
      stockMap.set(productId, updated);
      stockUpdates[productId] = updated;
    }

    orders.set(orderId, order);
    res.status(201).json({ order, stockUpdates });
  });

  if (process.env.NODE_ENV === 'production') {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      const indexHtml = path.join(distDir, 'index.html');
      if (fs.existsSync(indexHtml)) {
        res.sendFile(indexHtml);
      } else {
        res.status(404).send('Build output not found.');
      }
    });
  } else {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Scent Vault running on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start Scent Vault server:', err);
  process.exit(1);
});
