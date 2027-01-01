import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import dotenv from 'dotenv';
import express from 'express';
import {
  FLAT_SHIPPING_COST,
  FRAGRANCES,
  FREE_SHIPPING_THRESHOLD,
} from './src/data/catalog.ts';
import { OWNER_SOURCING } from './server/ownerSourcing.ts';
import {
  buildFragranceFallbackHtml,
  buildRobotsTxt,
  buildSitemapXml,
  getFragranceSeo,
  getNotFoundSeo,
  getStorefrontSeo,
  injectSeoIntoHtml,
  parseRequestedSizeLabel,
  type PageSeo,
} from './src/lib/seo.ts';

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
const OWNER_TOKEN_TTL_MS = 4 * 60 * 60 * 1000; // 4 hours
const OWNER_LOGIN_WINDOW_MS = 15 * 60 * 1000; // 15 minutes
const OWNER_MAX_LOGIN_ATTEMPTS = 8;
const MAX_STOCK_QTY = 999;

const DATA_DIR = path.resolve(process.cwd(), 'data');
const STOCK_FILE_PATH = path.resolve(DATA_DIR, 'stock.json');
const OWNER_AUTH_FILE_PATH = path.resolve(DATA_DIR, 'owner-auth.json');
const REQUESTS_FILE_PATH = path.resolve(DATA_DIR, 'prelaunch-requests.json');
const REVIEWS_FILE_PATH = path.resolve(DATA_DIR, 'reviews.json');
const ORDER_RECEIPTS_FILE_PATH = path.resolve(DATA_DIR, 'order-receipts.json');
const ORDERS_FILE_PATH = path.resolve(DATA_DIR, 'orders.json');
const REVIEW_WINDOW_MS = 15 * 60 * 1000;
const REVIEW_MAX_PER_WINDOW = 10;
const REQUEST_NOTIFY_EMAIL =
  process.env.REQUEST_NOTIFY_EMAIL && process.env.REQUEST_NOTIFY_EMAIL.trim().length > 0
    ? process.env.REQUEST_NOTIFY_EMAIL.trim()
    : 'beckhamleague5@gmail.com';
const ORDER_NOTIFY_EMAIL =
  process.env.ORDER_NOTIFY_EMAIL && process.env.ORDER_NOTIFY_EMAIL.trim().length > 0
    ? process.env.ORDER_NOTIFY_EMAIL.trim()
    : REQUEST_NOTIFY_EMAIL;
const REQUEST_WINDOW_MS = 15 * 60 * 1000;
const REQUEST_MAX_PER_WINDOW = 8;
const ALLOWED_REQUEST_SIZES = new Set([
  'Full bottle (standard size)',
  '3-Sample Pack (3×5 ml)',
  '4-Sample Pack (4×5 ml)',
  '10 ml Travel Spray',
  'Not sure yet',
]);

const VALID_PRODUCT_IDS = new Set(FRAGRANCES.map((item) => item.id));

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
    pickedSampleNames?: string[];
  }>;
  subtotal: number;
  shipping: number;
  total: number;
  paymentMethod: 'card' | 'paypal' | 'venmo' | 'apple_cash';
  paymentSummary: string;
  shippingName?: string;
  shippingStreet?: string;
  shippingApt?: string;
  shippingCity?: string;
  shippingState?: string;
  shippingZip?: string;
  shippingCountry?: string;
  shippingAddress?: string;
  buyerContact?: string;
  emailSent?: boolean;
  estimatedDispatch: string;
}

interface PreLaunchRequestRecord {
  requestId: string;
  createdAt: string;
  name: string;
  contact: string;
  contactType: 'email' | 'phone';
  fragranceName: string;
  catalogId?: string;
  sizeOption: string;
  quantity: number;
  notes?: string;
  status: 'pending' | 'ordered' | 'ready';
  emailSent: boolean;
}

interface StoredReviewRecord {
  id: string;
  orderId: string;
  productId: string;
  reviewerName: string;
  rating: number;
  comment: string;
  createdAt: string;
}

interface OrderReceiptEntry {
  orderId: string;
  productIds: string[];
  createdAt: string;
}

const challenges = new Map<string, StoredChallenge>();
const orders = new Map<string, OrderRecord>();
const ownerLoginAttempts = new Map<string, { count: number; resetAt: number }>();
const requestRateLimits = new Map<string, { count: number; resetAt: number }>();
const reviewRateLimits = new Map<string, { count: number; resetAt: number }>();

function assertInDataDir(targetPath: string): string {
  const resolved = path.resolve(targetPath);
  if (!resolved.startsWith(DATA_DIR + path.sep)) {
    throw new Error('Invalid storage path.');
  }
  return resolved;
}

function writeJsonAtomic(filePath: string, data: unknown): void {
  const safePath = assertInDataDir(filePath);
  fs.mkdirSync(DATA_DIR, { recursive: true, mode: 0o700 });
  const tempPath = assertInDataDir(`${safePath}.${crypto.randomBytes(6).toString('hex')}.tmp`);
  fs.writeFileSync(tempPath, JSON.stringify(data, null, 2), { encoding: 'utf8', mode: 0o600 });
  fs.renameSync(tempPath, safePath);
}

function loadPersistedStock(): Map<string, number> {
  const map = new Map<string, number>(FRAGRANCES.map((item) => [item.id, item.stock]));
  try {
    const safePath = assertInDataDir(STOCK_FILE_PATH);
    if (!fs.existsSync(safePath)) return map;
    const raw = JSON.parse(fs.readFileSync(safePath, 'utf8')) as Record<string, unknown>;
    if (!raw || typeof raw !== 'object') return map;
    for (const [id, value] of Object.entries(raw)) {
      if (VALID_PRODUCT_IDS.has(id) && typeof value === 'number' && Number.isInteger(value)) {
        map.set(id, Math.max(0, Math.min(MAX_STOCK_QTY, value)));
      }
    }
  } catch {
    // Fallback to catalog seed if stock file is unreadable
  }
  return map;
}

function persistStockMap(map: Map<string, number>): void {
  const snapshot: Record<string, number> = {};
  for (const item of FRAGRANCES) {
    snapshot[item.id] = map.get(item.id) ?? item.stock;
  }
  writeJsonAtomic(STOCK_FILE_PATH, snapshot);
}

function loadPreLaunchRequests(): PreLaunchRequestRecord[] {
  try {
    const safePath = assertInDataDir(REQUESTS_FILE_PATH);
    if (!fs.existsSync(safePath)) return [];
    const parsed = JSON.parse(fs.readFileSync(safePath, 'utf8'));
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (entry): entry is PreLaunchRequestRecord =>
        entry &&
        typeof entry.requestId === 'string' &&
        typeof entry.name === 'string' &&
        typeof entry.contact === 'string' &&
        typeof entry.fragranceName === 'string',
    );
  } catch {
    return [];
  }
}

function persistPreLaunchRequests(list: PreLaunchRequestRecord[]): void {
  writeJsonAtomic(REQUESTS_FILE_PATH, list.slice(0, 500));
}

function checkRequestRateLimit(ip: string): boolean {
  const now = Date.now();
  const entry = requestRateLimits.get(ip);
  if (!entry || entry.resetAt <= now) {
    requestRateLimits.set(ip, { count: 1, resetAt: now + REQUEST_WINDOW_MS });
    return true;
  }
  if (entry.count >= REQUEST_MAX_PER_WINDOW) {
    return false;
  }
  entry.count += 1;
  return true;
}

const preLaunchRequests: PreLaunchRequestRecord[] = loadPreLaunchRequests();

function loadReviews(): StoredReviewRecord[] {
  try {
    const safePath = assertInDataDir(REVIEWS_FILE_PATH);
    if (!fs.existsSync(safePath)) return [];
    const parsed = JSON.parse(fs.readFileSync(safePath, 'utf8'));
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (entry): entry is StoredReviewRecord =>
        entry &&
        typeof entry.id === 'string' &&
        typeof entry.productId === 'string' &&
        typeof entry.rating === 'number' &&
        typeof entry.comment === 'string',
    );
  } catch {
    return [];
  }
}

function persistReviews(list: StoredReviewRecord[]): void {
  writeJsonAtomic(REVIEWS_FILE_PATH, list.slice(0, 2000));
}

function loadOrderReceipts(): Map<string, OrderReceiptEntry> {
  const map = new Map<string, OrderReceiptEntry>();
  try {
    const safePath = assertInDataDir(ORDER_RECEIPTS_FILE_PATH);
    if (!fs.existsSync(safePath)) return map;
    const parsed = JSON.parse(fs.readFileSync(safePath, 'utf8'));
    if (!Array.isArray(parsed)) return map;
    for (const entry of parsed) {
      if (
        entry &&
        typeof entry.orderId === 'string' &&
        Array.isArray(entry.productIds)
      ) {
        map.set(entry.orderId, {
          orderId: entry.orderId,
          productIds: entry.productIds.filter((x: unknown): x is string => typeof x === 'string'),
          createdAt: typeof entry.createdAt === 'string' ? entry.createdAt : new Date().toISOString(),
        });
      }
    }
  } catch {
    // Fallback to empty map
  }
  return map;
}

function persistOrderReceipts(map: Map<string, OrderReceiptEntry>): void {
  writeJsonAtomic(ORDER_RECEIPTS_FILE_PATH, Array.from(map.values()).slice(-2000));
}

function checkReviewRateLimit(ip: string): boolean {
  const now = Date.now();
  const entry = reviewRateLimits.get(ip);
  if (!entry || entry.resetAt <= now) {
    reviewRateLimits.set(ip, { count: 1, resetAt: now + REVIEW_WINDOW_MS });
    return true;
  }
  if (entry.count >= REVIEW_MAX_PER_WINDOW) return false;
  entry.count += 1;
  return true;
}

function loadPersistedOrders(): Map<string, OrderRecord> {
  const map = new Map<string, OrderRecord>();
  try {
    const safePath = assertInDataDir(ORDERS_FILE_PATH);
    if (!fs.existsSync(safePath)) return map;
    const parsed = JSON.parse(fs.readFileSync(safePath, 'utf8'));
    if (!Array.isArray(parsed)) return map;
    for (const entry of parsed) {
      if (entry && typeof entry.orderId === 'string' && Array.isArray(entry.items)) {
        map.set(entry.orderId, entry as OrderRecord);
      }
    }
  } catch {
    // Fallback to empty map
  }
  return map;
}

function persistOrders(map: Map<string, OrderRecord>): void {
  writeJsonAtomic(ORDERS_FILE_PATH, Array.from(map.values()).slice(-2000));
}

const storedReviews: StoredReviewRecord[] = loadReviews();
const orderReceipts: Map<string, OrderReceiptEntry> = loadOrderReceipts();
for (const [id, rec] of loadPersistedOrders().entries()) {
  orders.set(id, rec);
}

function getEnvAdminPasscode(): string {
  const raw = process.env.ADMIN_PASSCODE;
  return typeof raw === 'string' && raw.trim().length > 0 ? raw.trim() : '';
}

interface StoredOwnerAuth {
  salt: string;
  hash: string;
  claimedAt: string;
}

function loadClaimedOwnerAuth(): StoredOwnerAuth | null {
  try {
    const safePath = assertInDataDir(OWNER_AUTH_FILE_PATH);
    if (!fs.existsSync(safePath)) return null;
    const parsed = JSON.parse(fs.readFileSync(safePath, 'utf8')) as Partial<StoredOwnerAuth>;
    if (
      typeof parsed?.salt === 'string' &&
      parsed.salt.length >= 16 &&
      typeof parsed?.hash === 'string' &&
      parsed.hash.length >= 64
    ) {
      return {
        salt: parsed.salt,
        hash: parsed.hash,
        claimedAt: typeof parsed.claimedAt === 'string' ? parsed.claimedAt : new Date().toISOString(),
      };
    }
    return null;
  } catch {
    return null;
  }
}

function hashOwnerPassword(password: string, saltHex = crypto.randomBytes(16).toString('hex')): {
  salt: string;
  hash: string;
} {
  const derived = crypto.scryptSync(password, saltHex, 64).toString('hex');
  return { salt: saltHex, hash: derived };
}

function verifyOwnerPassword(password: string): boolean {
  const claimed = loadClaimedOwnerAuth();
  if (claimed) {
    const candidate = hashOwnerPassword(password, claimed.salt);
    return safeEqualHex(candidate.hash, claimed.hash);
  }
  const envPasscode = getEnvAdminPasscode();
  if (envPasscode) {
    const providedDigest = crypto.createHash('sha256').update(password, 'utf8').digest('hex');
    const expectedDigest = crypto.createHash('sha256').update(envPasscode, 'utf8').digest('hex');
    return safeEqualHex(providedDigest, expectedDigest);
  }
  return false;
}

function createOwnerToken(): string {
  const exp = Date.now() + OWNER_TOKEN_TTL_MS;
  const body = Buffer.from(JSON.stringify({ role: 'owner', exp }), 'utf8').toString('base64url');
  const sig = crypto.createHmac('sha256', VERIFICATION_SECRET).update(`owner:${body}`).digest('base64url');
  return `${body}.${sig}`;
}

function verifyOwnerToken(token: string | undefined): boolean {
  if (typeof token !== 'string' || !token.includes('.')) return false;
  const parts = token.split('.');
  if (parts.length !== 2) return false;
  const [body, sig] = parts;
  const expected = crypto.createHmac('sha256', VERIFICATION_SECRET).update(`owner:${body}`).digest('base64url');
  if (sig.length !== expected.length) return false;
  if (!crypto.timingSafeEqual(Buffer.from(sig, 'utf8'), Buffer.from(expected, 'utf8'))) return false;

  try {
    const parsed = JSON.parse(Buffer.from(body, 'base64url').toString('utf8')) as {
      role?: string;
      exp?: number;
    };
    return parsed.role === 'owner' && typeof parsed.exp === 'number' && parsed.exp > Date.now();
  } catch {
    return false;
  }
}

function extractBearerToken(authHeader: string | undefined): string | undefined {
  if (typeof authHeader !== 'string') return undefined;
  const match = /^Bearer\s+(\S+)$/i.exec(authHeader.trim());
  return match ? match[1] : undefined;
}

function checkOwnerRateLimit(ip: string): { allowed: boolean; retryAfterSec?: number } {
  const now = Date.now();
  const entry = ownerLoginAttempts.get(ip);
  if (!entry || entry.resetAt <= now) {
    return { allowed: true };
  }
  if (entry.count >= OWNER_MAX_LOGIN_ATTEMPTS) {
    return { allowed: false, retryAfterSec: Math.ceil((entry.resetAt - now) / 1000) };
  }
  return { allowed: true };
}

function recordOwnerFailure(ip: string): void {
  const now = Date.now();
  const entry = ownerLoginAttempts.get(ip);
  if (!entry || entry.resetAt <= now) {
    ownerLoginAttempts.set(ip, { count: 1, resetAt: now + OWNER_LOGIN_WINDOW_MS });
  } else {
    entry.count += 1;
  }
}

// Live per-fragrance stock counts (restored from data/stock.json when present)
const stockMap = loadPersistedStock();

// Periodic cleanup of expired verification codes and login attempt windows
setInterval(() => {
  const now = Date.now();
  for (const [key, value] of challenges.entries()) {
    if (value.expiresAt <= now) {
      challenges.delete(key);
    }
  }
  for (const [ip, entry] of ownerLoginAttempts.entries()) {
    if (entry.resetAt <= now) {
      ownerLoginAttempts.delete(ip);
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
      subject: 'Your Cologne Row verification code',
      text: `Your Cologne Row verification code is ${code}. It expires in 10 minutes.`,
    }),
  });
  return response.ok;
}

async function sendPreLaunchRequestEmail(record: PreLaunchRequestRecord): Promise<boolean> {
  if (!hasLiveEmailProvider()) return false;
  const lines = [
    `New Cologne Row Pre-Launch Request (${record.requestId})`,
    '',
    `Fragrance: ${record.fragranceName}`,
    `Size / Format: ${record.sizeOption}`,
    `Quantity: ${record.quantity}`,
    `Customer Name: ${record.name}`,
    `Contact (${record.contactType}): ${record.contact}`,
    record.notes ? `Notes: ${record.notes}` : '',
    `Submitted: ${record.createdAt}`,
  ].filter((line, idx) => line !== '' || idx === 1);

  const payload: Record<string, unknown> = {
    from: process.env.RESEND_FROM_EMAIL,
    to: [REQUEST_NOTIFY_EMAIL],
    subject: `Pre-Launch Request (${record.requestId}): ${record.fragranceName}`,
    text: lines.join('\n'),
  };
  if (record.contactType === 'email') {
    payload.reply_to = record.contact;
  }

  const response = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(payload),
  });
  return response.ok;
}

async function sendOrderNotificationEmail(order: OrderRecord): Promise<boolean> {
  if (!hasLiveEmailProvider()) return false;

  const itemLines = order.items.map((item) => {
    const base = `- ${item.house} ${item.name} | Size: ${item.sizeLabel} (${item.sizeMl} ml) | Qty: ${item.quantity} | $${item.unitPrice} each ($${item.lineTotal})`;
    if (item.pickedSampleNames && item.pickedSampleNames.length > 0) {
      return `${base}\n  Included samples: ${item.name} + ${item.pickedSampleNames.join(' + ')}`;
    }
    return base;
  });

  const addressLines = [
    order.shippingName ? `Recipient: ${order.shippingName}` : '',
    order.shippingStreet
      ? `Street: ${order.shippingStreet}${order.shippingApt ? `, ${order.shippingApt}` : ''}`
      : '',
    order.shippingCity || order.shippingState || order.shippingZip
      ? `City / State / ZIP: ${[order.shippingCity, order.shippingState].filter(Boolean).join(', ')} ${order.shippingZip ?? ''}`.trim()
      : '',
    order.shippingCountry ? `Country: ${order.shippingCountry}` : '',
    !order.shippingStreet && order.shippingAddress ? `Address: ${order.shippingAddress}` : '',
  ].filter(Boolean);

  const textLines = [
    `New Cologne Row Order: ${order.orderId}`,
    `Placed: ${order.createdAt}`,
    '',
    'ITEMS ORDERED:',
    ...itemLines,
    '',
    `Subtotal: $${order.subtotal}`,
    `Shipping: ${order.shipping === 0 ? 'Free ($0)' : `$${order.shipping.toFixed(2)}`}`,
    `Total: $${order.total}`,
    '',
    `Payment Method: ${order.paymentSummary}`,
    `Customer Contact (${order.channel}): ${order.buyerContact || order.maskedContact}`,
    '',
    'SHIP TO:',
    ...(addressLines.length > 0 ? addressLines : ['(No shipping address provided)']),
  ];

  const payload: Record<string, unknown> = {
    from: process.env.RESEND_FROM_EMAIL,
    to: [ORDER_NOTIFY_EMAIL],
    subject: `New Order ${order.orderId} — $${order.total} (${order.items.reduce((s, i) => s + i.quantity, 0)} item${order.items.reduce((s, i) => s + i.quantity, 0) === 1 ? '' : 's'})`,
    text: textLines.join('\n'),
  };
  if (order.channel === 'email' && order.buyerContact && isValidEmail(order.buyerContact)) {
    payload.reply_to = order.buyerContact;
  }

  const response = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(payload),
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
    Body: `Cologne Row: Your verification code is ${code}. Expires in 10 minutes.`,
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

  app.get('/api/reviews', (_req, res) => {
    const publicReviews = storedReviews.map(
      ({ id, productId, reviewerName, rating, comment, createdAt }) => ({
        id,
        productId,
        reviewerName,
        rating,
        comment,
        createdAt,
      }),
    );
    res.json({ reviews: publicReviews });
  });

  app.post('/api/reviews', (req, res) => {
    const clientIp = req.ip || 'unknown';
    if (!checkReviewRateLimit(clientIp)) {
      res.status(429).json({
        error: 'Too many review submissions. Please wait a few minutes and try again.',
      });
      return;
    }

    const orderId = typeof req.body?.orderId === 'string' ? req.body.orderId.trim() : '';
    const productId = typeof req.body?.productId === 'string' ? req.body.productId.trim() : '';
    const rating = Number(req.body?.rating);
    const comment = typeof req.body?.comment === 'string' ? req.body.comment.trim() : '';
    const reviewerNameRaw =
      typeof req.body?.reviewerName === 'string' ? req.body.reviewerName.trim() : '';
    const reviewerName = reviewerNameRaw.slice(0, 40) || 'Verified Buyer';

    if (!VALID_PRODUCT_IDS.has(productId)) {
      res.status(400).json({ error: 'Fragrance not found.' });
      return;
    }
    const receipt = orderReceipts.get(orderId);
    if (!receipt || !receipt.productIds.includes(productId)) {
      res.status(403).json({
        error: 'Only customers who purchased this fragrance can post a review for it.',
      });
      return;
    }
    if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
      res.status(400).json({ error: 'Please select a rating from 1 to 5 stars.' });
      return;
    }
    if (comment.length < 2 || comment.length > 400) {
      res.status(400).json({ error: 'Please write a short review (2–400 characters).' });
      return;
    }
    const duplicate = storedReviews.some(
      (r) => r.orderId === orderId && r.productId === productId,
    );
    if (duplicate) {
      res.status(409).json({ error: 'You already posted a review for this fragrance.' });
      return;
    }

    const record: StoredReviewRecord = {
      id: `REV-${crypto.randomInt(1000, 9999)}${crypto.randomBytes(2).toString('hex').toUpperCase()}`,
      orderId,
      productId,
      reviewerName,
      rating,
      comment,
      createdAt: new Date().toISOString(),
    };
    storedReviews.unshift(record);
    try {
      persistReviews(storedReviews);
    } catch {
      // Keep in-memory copy if disk write fails
    }

    res.status(201).json({
      review: {
        id: record.id,
        productId: record.productId,
        reviewerName: record.reviewerName,
        rating: record.rating,
        comment: record.comment,
        createdAt: record.createdAt,
      },
    });
  });

  app.get('/api/owner/status', (req, res) => {
    const token = extractBearerToken(req.headers.authorization);
    res.setHeader('Cache-Control', 'no-store');
    res.json({
      configured: true,
      claimed: true,
      authenticated: verifyOwnerToken(token),
    });
  });

  app.post('/api/owner/setup', (_req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    res.status(403).json({
      error: 'The owner password is locked and cannot be changed online.',
    });
  });

  app.post('/api/owner/login', (req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    const clientIp = req.ip || 'unknown';
    const rate = checkOwnerRateLimit(clientIp);
    if (!rate.allowed) {
      res.status(429).json({
        error: `Too many failed attempts. Please wait ${rate.retryAfterSec}s before trying again.`,
      });
      return;
    }

    const hasConfiguredPassword = getEnvAdminPasscode().length > 0 || loadClaimedOwnerAuth() !== null;
    if (!hasConfiguredPassword) {
      res.status(400).json({ error: 'No owner password has been set yet.' });
      return;
    }

    const password = typeof req.body?.password === 'string' ? req.body.password : '';
    if (!password || password.length > 128) {
      recordOwnerFailure(clientIp);
      res.status(401).json({ error: 'Incorrect owner password.' });
      return;
    }

    if (!verifyOwnerPassword(password)) {
      recordOwnerFailure(clientIp);
      res.status(401).json({ error: 'Incorrect owner password.' });
      return;
    }

    ownerLoginAttempts.delete(clientIp);
    const token = createOwnerToken();
    res.json({ token, expiresInSeconds: Math.floor(OWNER_TOKEN_TTL_MS / 1000) });
  });

  app.get('/api/owner/sourcing', (req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    const token = extractBearerToken(req.headers.authorization);
    if (!verifyOwnerToken(token)) {
      res.status(401).json({ error: 'Owner sign-in required to view sourcing details.' });
      return;
    }
    res.json({ sourcing: OWNER_SOURCING });
  });

  app.patch('/api/owner/stock', (req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    const token = extractBearerToken(req.headers.authorization);
    if (!verifyOwnerToken(token)) {
      res.status(401).json({ error: 'Owner sign-in required to update stock.' });
      return;
    }

    const id = typeof req.body?.id === 'string' ? req.body.id : '';
    if (!VALID_PRODUCT_IDS.has(id)) {
      res.status(400).json({ error: 'Fragrance not found.' });
      return;
    }

    const current = stockMap.get(id) ?? 0;
    let nextStock: number;

    if (req.body?.stock !== undefined) {
      const parsed = req.body.stock;
      if (typeof parsed !== 'number' || !Number.isInteger(parsed) || parsed < 0 || parsed > MAX_STOCK_QTY) {
        res.status(400).json({ error: `Stock must be a whole number between 0 and ${MAX_STOCK_QTY}.` });
        return;
      }
      nextStock = parsed;
    } else if (req.body?.delta !== undefined) {
      const delta = req.body.delta;
      if (typeof delta !== 'number' || !Number.isInteger(delta) || delta < -MAX_STOCK_QTY || delta > MAX_STOCK_QTY) {
        res.status(400).json({ error: 'Stock adjustment must be a valid whole number.' });
        return;
      }
      nextStock = Math.max(0, Math.min(MAX_STOCK_QTY, current + delta));
    } else {
      res.status(400).json({ error: 'Provide a stock count or adjustment.' });
      return;
    }

    stockMap.set(id, nextStock);
    try {
      persistStockMap(stockMap);
    } catch {
      // Keep in-memory stock updated even if disk write fails
    }

    res.json({ id, stock: nextStock });
  });

  app.post('/api/requests', async (req, res) => {
    const clientIp = req.ip || 'unknown';
    if (!checkRequestRateLimit(clientIp)) {
      res.status(429).json({
        error: 'Too many requests from this device. Please wait a few minutes and try again.',
      });
      return;
    }

    const name = typeof req.body?.name === 'string' ? req.body.name.trim() : '';
    const contact = typeof req.body?.contact === 'string' ? req.body.contact.trim() : '';
    const fragranceName =
      typeof req.body?.fragranceName === 'string' ? req.body.fragranceName.trim() : '';
    const catalogIdRaw =
      typeof req.body?.catalogId === 'string' ? req.body.catalogId.trim() : '';
    const sizeOptionRaw =
      typeof req.body?.sizeOption === 'string' ? req.body.sizeOption.trim() : '';
    const quantity = Number(req.body?.quantity);
    const notes = typeof req.body?.notes === 'string' ? req.body.notes.trim() : '';

    if (name.length < 2 || name.length > 80) {
      res.status(400).json({ error: 'Please enter your name.' });
      return;
    }
    if (fragranceName.length < 2 || fragranceName.length > 140) {
      res.status(400).json({ error: 'Please enter the fragrance you want.' });
      return;
    }
    const emailCheck = isValidEmail(contact);
    const phoneDigits = contact.replace(/\D/g, '');
    const phoneCheck = phoneDigits.length >= 10 && phoneDigits.length <= 15;
    if (!emailCheck && !phoneCheck) {
      res.status(400).json({ error: 'Please enter a valid email address or phone number.' });
      return;
    }
    const sizeOption = ALLOWED_REQUEST_SIZES.has(sizeOptionRaw)
      ? sizeOptionRaw
      : 'Full bottle (standard size)';
    if (!Number.isInteger(quantity) || quantity < 1 || quantity > 10) {
      res.status(400).json({ error: 'Quantity must be between 1 and 10.' });
      return;
    }
    if (notes.length > 500) {
      res.status(400).json({ error: 'Notes must be 500 characters or fewer.' });
      return;
    }

    const requestId = `REQ-${crypto.randomInt(1000, 9999)}${crypto.randomBytes(1).toString('hex').toUpperCase()}`;
    const record: PreLaunchRequestRecord = {
      requestId,
      createdAt: new Date().toISOString(),
      name,
      contact,
      contactType: emailCheck ? 'email' : 'phone',
      fragranceName,
      ...(catalogIdRaw && VALID_PRODUCT_IDS.has(catalogIdRaw) ? { catalogId: catalogIdRaw } : {}),
      sizeOption,
      quantity,
      ...(notes ? { notes } : {}),
      status: 'pending',
      emailSent: false,
    };

    try {
      record.emailSent = await sendPreLaunchRequestEmail(record);
    } catch {
      record.emailSent = false;
    }

    preLaunchRequests.unshift(record);
    try {
      persistPreLaunchRequests(preLaunchRequests);
    } catch {
      // Keep in-memory copy if disk write fails
    }

    res.status(201).json({
      ok: true,
      requestId: record.requestId,
      emailSent: record.emailSent,
    });
  });

  app.get('/api/owner/requests', (req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    const token = extractBearerToken(req.headers.authorization);
    if (!verifyOwnerToken(token)) {
      res.status(401).json({ error: 'Owner sign-in required to view pre-launch requests.' });
      return;
    }
    res.json({ requests: preLaunchRequests });
  });

  app.patch('/api/owner/requests/:id', (req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    const token = extractBearerToken(req.headers.authorization);
    if (!verifyOwnerToken(token)) {
      res.status(401).json({ error: 'Owner sign-in required to update requests.' });
      return;
    }
    const id = typeof req.params.id === 'string' ? req.params.id : '';
    const status = req.body?.status;
    if (status !== 'pending' && status !== 'ordered' && status !== 'ready') {
      res.status(400).json({ error: 'Invalid request status.' });
      return;
    }
    const target = preLaunchRequests.find((item) => item.requestId === id);
    if (!target) {
      res.status(404).json({ error: 'Request not found.' });
      return;
    }
    target.status = status;
    try {
      persistPreLaunchRequests(preLaunchRequests);
    } catch {
      // Keep in-memory update
    }
    res.json({ request: target });
  });

  app.get('/api/owner/orders', (req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    const token = extractBearerToken(req.headers.authorization);
    if (!verifyOwnerToken(token)) {
      res.status(401).json({ error: 'Owner sign-in required to view orders.' });
      return;
    }
    const list = Array.from(orders.values()).sort((a, b) =>
      b.createdAt.localeCompare(a.createdAt),
    );
    res.json({ orders: list });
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

  app.post('/api/orders', async (req, res) => {
    const verificationToken = req.body?.verificationToken;
    const itemsRaw = req.body?.items;
    const paymentRaw = req.body?.payment;
    const shippingRaw = req.body?.shipping;
    const buyerContactRaw = req.body?.buyerContact;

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
      let pickedSampleNames: string[] | undefined;
      if (variant.packCount && variant.packCount > 1) {
        const expected = variant.packCount - 1;
        const rawPicks = rawItem.pickedSampleIds;
        if (!Array.isArray(rawPicks) || rawPicks.length !== expected) {
          res.status(400).json({
            error: `Please pick ${expected} other samples for your ${product.name} ${variant.packCount}-pack.`,
          });
          return;
        }
        const resolvedNames: string[] = [];
        for (const pid of rawPicks) {
          const picked =
            typeof pid === 'string' && pid !== product.id
              ? FRAGRANCES.find((item) => item.id === pid)
              : undefined;
          if (!picked) {
            res.status(400).json({
              error: `One of the selected samples for ${product.name} is invalid.`,
            });
            return;
          }
          resolvedNames.push(picked.name);
        }
        pickedSampleNames = resolvedNames;
      }
      lineItems.push({
        id: product.id,
        name: product.name,
        house: product.house,
        sizeMl: variant.sizeMl,
        sizeLabel: variant.sizeLabel,
        quantity,
        unitPrice: variant.price,
        lineTotal: variant.price * quantity,
        ...(pickedSampleNames ? { pickedSampleNames } : {}),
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
        : '';
    const shippingStreet =
      shippingRaw && typeof shippingRaw.street === 'string'
        ? shippingRaw.street.trim().slice(0, 140)
        : '';
    const shippingApt =
      shippingRaw && typeof shippingRaw.apt === 'string'
        ? shippingRaw.apt.trim().slice(0, 60)
        : '';
    const shippingCity =
      shippingRaw && typeof shippingRaw.city === 'string'
        ? shippingRaw.city.trim().slice(0, 80)
        : '';
    const shippingState =
      shippingRaw && typeof shippingRaw.state === 'string'
        ? shippingRaw.state.trim().slice(0, 40)
        : '';
    const shippingZip =
      shippingRaw && typeof shippingRaw.zip === 'string'
        ? shippingRaw.zip.trim().slice(0, 16)
        : '';
    const shippingCountry =
      shippingRaw && typeof shippingRaw.country === 'string' && shippingRaw.country.trim().length >= 2
        ? shippingRaw.country.trim().slice(0, 60)
        : 'United States';

    if (shippingName.length < 2) {
      res.status(400).json({ error: 'Please enter the recipient full name.' });
      return;
    }
    if (shippingStreet.length < 3) {
      res.status(400).json({ error: 'Please enter a valid street address.' });
      return;
    }
    if (shippingCity.length < 2) {
      res.status(400).json({ error: 'Please enter your city.' });
      return;
    }
    if (shippingState.length < 2) {
      res.status(400).json({ error: 'Please enter your state or province.' });
      return;
    }
    if (shippingZip.length < 3) {
      res.status(400).json({ error: 'Please enter your ZIP or postal code.' });
      return;
    }

    const streetLine = shippingApt ? `${shippingStreet}, ${shippingApt}` : shippingStreet;
    const shippingAddress = `${streetLine}, ${shippingCity}, ${shippingState} ${shippingZip}, ${shippingCountry}`;

    // Verify optional plaintext contact matches the signed verification token before sharing with owner
    let verifiedBuyerContact: string | undefined;
    if (typeof buyerContactRaw === 'string' && buyerContactRaw.trim().length > 0) {
      const normalized =
        verifiedSession.channel === 'email'
          ? normalizeEmail(buyerContactRaw)
          : normalizePhone(buyerContactRaw);
      if (
        normalized &&
        safeEqualHex(hmacDigest(`${verifiedSession.channel}:${normalized}`), verifiedSession.contactKey)
      ) {
        verifiedBuyerContact = normalized;
      }
    }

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
      shippingName,
      shippingStreet,
      ...(shippingApt ? { shippingApt } : {}),
      shippingCity,
      shippingState,
      shippingZip,
      shippingCountry,
      shippingAddress,
      ...(verifiedBuyerContact ? { buyerContact: verifiedBuyerContact } : {}),
      emailSent: false,
      estimatedDispatch: 'Ships within 1–2 business days',
    };

    try {
      order.emailSent = await sendOrderNotificationEmail(order);
    } catch {
      order.emailSent = false;
    }

    // Atomically decrement stock once payment validation succeeds
    const stockUpdates: Record<string, number> = {};
    for (const [productId, needed] of requestedById.entries()) {
      const current = stockMap.get(productId) ?? 0;
      const updated = Math.max(0, current - needed);
      stockMap.set(productId, updated);
      stockUpdates[productId] = updated;
    }
    try {
      persistStockMap(stockMap);
    } catch {
      // Keep in-memory stock updated even if disk write fails
    }

    orders.set(orderId, order);
    try {
      persistOrders(orders);
    } catch {
      // Keep in-memory order record if disk write fails
    }
    orderReceipts.set(orderId, {
      orderId,
      productIds: Array.from(new Set(lineItems.map((item) => item.id))),
      createdAt: order.createdAt,
    });
    try {
      persistOrderReceipts(orderReceipts);
    } catch {
      // Keep in-memory receipt if disk write fails
    }
    const { buyerContact: _omitBuyerContact, ...publicOrder } = order;
    res.status(201).json({ order: publicOrder, stockUpdates });
  });

  function resolveOrigin(req: express.Request): string {
    const envUrl = process.env.APP_URL?.trim();
    if (envUrl && /^https?:\/\/[^/\s]+/i.test(envUrl)) {
      return envUrl.replace(/\/+$/, '');
    }
    const rawHost = req.get('host') || `localhost:${PORT}`;
    const safeHost = /^[a-zA-Z0-9.:-]+$/.test(rawHost) ? rawHost : `localhost:${PORT}`;
    const protocol = req.protocol === 'https' ? 'https' : 'http';
    return `${protocol}://${safeHost}`;
  }

  app.get('/robots.txt', (req, res) => {
    res.setHeader('Content-Type', 'text/plain; charset=utf-8');
    res.setHeader('Cache-Control', 'public, max-age=3600');
    res.send(buildRobotsTxt(resolveOrigin(req)));
  });

  app.get('/sitemap.xml', (req, res) => {
    res.setHeader('Content-Type', 'application/xml; charset=utf-8');
    res.setHeader('Cache-Control', 'public, max-age=3600');
    res.send(buildSitemapXml(resolveOrigin(req), FRAGRANCES, stockMap));
  });

  const isProd = process.env.NODE_ENV === 'production';
  const distDir = path.resolve(process.cwd(), 'dist');
  const devIndexPath = path.resolve(process.cwd(), 'index.html');
  const prodIndexPath = path.join(distDir, 'index.html');

  const vite = isProd
    ? null
    : await (await import('vite')).createServer({
        server: { middlewareMode: true },
        appType: 'spa',
      });

  async function sendSeoHtml(
    req: express.Request,
    res: express.Response,
    statusCode: number,
    seo: PageSeo,
    rootFallbackHtml?: string,
  ): Promise<void> {
    const templatePath = isProd ? prodIndexPath : devIndexPath;
    if (!fs.existsSync(templatePath)) {
      res.status(404).send('Build output not found.');
      return;
    }
    const rawTemplate = fs.readFileSync(templatePath, 'utf8');
    let html = injectSeoIntoHtml(rawTemplate, seo, rootFallbackHtml);
    if (vite) {
      html = await vite.transformIndexHtml(req.originalUrl, html);
    }
    res.status(statusCode).setHeader('Content-Type', 'text/html; charset=utf-8').send(html);
  }

  const handleFragrancePage = async (req: express.Request, res: express.Response) => {
    const slug = String(req.params.slug || '').trim().toLowerCase();
    const rawSize =
      (typeof req.params.sizeSlug === 'string' && req.params.sizeSlug) ||
      (typeof req.query.size === 'string' ? req.query.size : undefined);
    const origin = resolveOrigin(req);
    const product = FRAGRANCES.find((item) => item.id.toLowerCase() === slug);
    if (!product) {
      await sendSeoHtml(req, res, 404, getNotFoundSeo(origin, req.path));
      return;
    }
    const liveStock = stockMap.get(product.id) ?? product.stock;
    const productReviews = storedReviews.filter((r) => r.productId === product.id);
    const reviewStats =
      productReviews.length > 0
        ? {
            count: productReviews.length,
            avg: productReviews.reduce((sum, r) => sum + r.rating, 0) / productReviews.length,
          }
        : undefined;
    const requestedSizeText = parseRequestedSizeLabel(rawSize);
    const seo = getFragranceSeo(product, origin, liveStock, reviewStats, requestedSizeText);
    const fallbackHtml = buildFragranceFallbackHtml(product, liveStock, productReviews);
    await sendSeoHtml(req, res, 200, seo, fallbackHtml);
  };

  app.get('/fragrance/:slug', (req, res, next) => {
    handleFragrancePage(req, res).catch(next);
  });
  app.get('/fragrance/:slug/:sizeSlug', (req, res, next) => {
    handleFragrancePage(req, res).catch(next);
  });

  app.get('/', (req, res, next) => {
    sendSeoHtml(req, res, 200, getStorefrontSeo(resolveOrigin(req), FRAGRANCES.length)).catch(next);
  });

  if (isProd) {
    app.use(express.static(distDir));
    app.get('*', (req, res, next) => {
      if (
        req.path.startsWith('/api/') ||
        req.path.startsWith('/images/') ||
        req.path.startsWith('/assets/')
      ) {
        res.status(404).end();
        return;
      }
      sendSeoHtml(req, res, 200, getStorefrontSeo(resolveOrigin(req), FRAGRANCES.length)).catch(next);
    });
  } else if (vite) {
    app.use(vite.middlewares);
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Cologne Row running on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start Cologne Row server:', err);
  process.exit(1);
});
