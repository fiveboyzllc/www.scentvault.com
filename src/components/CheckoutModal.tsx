import { useEffect, useState, type FormEvent } from 'react';
import {
  Check,
  Mail,
  Smartphone,
  ShieldCheck,
  X,
  ArrowLeft,
} from 'lucide-react';
import {
  FLAT_SHIPPING_COST,
  FRAGRANCES,
  FREE_SHIPPING_THRESHOLD,
  SELLER_PAYOUT,
  STORE_TEST_MODE,
} from '../data/catalog';
import type { CheckoutTarget, FragranceReview, OrderConfirmation } from '../types';
import { PostPurchaseReviewList } from './PostPurchaseReviewList';

interface CheckoutModalProps {
  target: CheckoutTarget | null;
  onClose: () => void;
  onOrderConfirmed: (
    order: OrderConfirmation,
    mode: 'bag' | 'single',
    stockUpdates?: Record<string, number>,
  ) => void;
  onReviewPosted?: (review: FragranceReview) => void;
}

type Step = 'contact' | 'code' | 'payment' | 'confirmed';
type Channel = 'email' | 'sms';
type PaymentMethod = 'stripe' | 'paypal' | 'venmo' | 'apple_cash';

export function CheckoutModal({
  target,
  onClose,
  onOrderConfirmed,
  onReviewPosted,
}: CheckoutModalProps) {
  const [step, setStep] = useState<Step>('contact');
  const [channel, setChannel] = useState<Channel>('email');
  const [contact, setContact] = useState('');
  const [maskedContact, setMaskedContact] = useState('');
  const [deliveryMode, setDeliveryMode] = useState<'live' | 'preview'>('preview');
  const [previewCode, setPreviewCode] = useState<string | null>(null);
  const [code, setCode] = useState('');
  const [verificationToken, setVerificationToken] = useState<string | null>(null);

  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('stripe');
  const [paypalHandle, setPaypalHandle] = useState('');
  const [venmoHandle, setVenmoHandle] = useState('');
  const [appleCashNote, setAppleCashNote] = useState('');
  const [shippingName, setShippingName] = useState('');
  const [shippingStreet, setShippingStreet] = useState('');
  const [shippingApt, setShippingApt] = useState('');
  const [shippingCity, setShippingCity] = useState('');
  const [shippingState, setShippingState] = useState('');
  const [shippingZip, setShippingZip] = useState('');
  const [shippingCountry, setShippingCountry] = useState('United States');

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [resendCooldown, setResendCooldown] = useState(0);
  const [confirmedOrder, setConfirmedOrder] = useState<OrderConfirmation | null>(null);
  const [stripeConfigured, setStripeConfigured] = useState<boolean | null>(null);

  useEffect(() => {
    if (!target) return;
    let cancelled = false;
    fetch('/api/stripe/status')
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { configured?: boolean } | null) => {
        if (!cancelled && typeof data?.configured === 'boolean') {
          setStripeConfigured(data.configured);
        }
      })
      .catch(() => {
        if (!cancelled) setStripeConfigured(false);
      });
    return () => {
      cancelled = true;
    };
  }, [target]);

  useEffect(() => {
    if (target) {
      setStep('contact');
      setError(null);
      setCode('');
      setPreviewCode(null);
      setVerificationToken(null);
      setConfirmedOrder(null);
    }
  }, [target]);

  useEffect(() => {
    if (resendCooldown <= 0) return;
    const timer = window.setInterval(() => {
      setResendCooldown((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [resendCooldown]);

  useEffect(() => {
    if (!target) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [target, onClose]);

  if (!target) return null;

  const resolvedItems = target.items
    .map((entry) => {
      const product = FRAGRANCES.find((f) => f.id === entry.id);
      if (!product) return null;
      const variant =
        product.variants.find((v) => v.sizeMl === entry.sizeMl) ?? product.variants[0];
      const packKey = entry.pickedSampleIds?.length
        ? [...entry.pickedSampleIds].sort().join(',')
        : '';
      const pickedSampleNames = entry.pickedSampleIds
        ?.map((sid) => FRAGRANCES.find((f) => f.id === sid)?.name)
        .filter((n): n is string => Boolean(n));
      return {
        product,
        sizeMl: variant.sizeMl,
        sizeLabel: variant.sizeLabel,
        packKey,
        pickedSampleIds: entry.pickedSampleIds,
        pickedSampleNames,
        quantity: entry.quantity,
        unitPrice: variant.price,
        lineTotal: variant.price * entry.quantity,
      };
    })
    .filter((entry): entry is NonNullable<typeof entry> => entry !== null);

  const subtotal = resolvedItems.reduce((sum, item) => sum + item.lineTotal, 0);
  const shipping = subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : FLAT_SHIPPING_COST;
  const total = Math.round(subtotal + shipping);

  const handleSendCode = async (e?: FormEvent) => {
    e?.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const response = await fetch('/api/verification/send', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ channel, contact }),
      });
      const data = (await response.json()) as {
        sent?: boolean;
        maskedContact?: string;
        deliveryMode?: 'live' | 'preview';
        previewCode?: string;
        error?: string;
      };
      if (!response.ok || !data.sent) {
        setError(data.error ?? 'Could not send verification code. Please try again.');
        return;
      }
      setMaskedContact(data.maskedContact ?? contact);
      setDeliveryMode(data.deliveryMode ?? 'preview');
      setPreviewCode(data.previewCode ?? null);
      setCode('');
      setStep('code');
      setResendCooldown(15);
    } catch {
      setError('Network error while sending verification code.');
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyCode = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const response = await fetch('/api/verification/verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ channel, contact, code }),
      });
      const data = (await response.json()) as {
        verified?: boolean;
        verificationToken?: string;
        maskedContact?: string;
        error?: string;
      };
      if (!response.ok || !data.verified || !data.verificationToken) {
        setError(data.error ?? 'Invalid code. Please check and try again.');
        return;
      }
      setVerificationToken(data.verificationToken);
      setMaskedContact(data.maskedContact ?? maskedContact);
      setStep('payment');
    } catch {
      setError('Network error while verifying your code.');
    } finally {
      setLoading(false);
    }
  };

  const handleStripeCheckout = async () => {
    if (STORE_TEST_MODE) {
      setError('Cologne Row is in Test Mode. Ordering and payments are disabled until launch.');
      return;
    }
    setError(null);
    setLoading(true);
    try {
      // Strictly send only product IDs, sizes, selected scent names, and quantities — never prices or shipping fees.
      const itemsPayload = resolvedItems.map((entry) => ({
        id: entry.product.id,
        sizeMl: entry.sizeMl,
        quantity: entry.quantity,
        ...(entry.pickedSampleIds?.length ? { pickedSampleIds: entry.pickedSampleIds } : {}),
        selectedScentNames: entry.pickedSampleNames?.length
          ? [entry.product.name, ...entry.pickedSampleNames]
          : [entry.product.name],
      }));

      const response = await fetch('/api/stripe/checkout-session', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ items: itemsPayload }),
      });
      const data = (await response.json().catch(() => ({}))) as {
        url?: string;
        error?: string;
      };
      if (!response.ok || typeof data.url !== 'string') {
        setError(data.error ?? 'Could not start Stripe checkout.');
        return;
      }
      if (!data.url.startsWith('https://checkout.stripe.com/')) {
        setError('Invalid checkout redirect URL.');
        return;
      }
      window.location.assign(data.url);
    } catch {
      setError('Network error while connecting to Stripe.');
    } finally {
      setLoading(false);
    }
  };

  const handlePlaceOrder = async (e: FormEvent) => {
    e.preventDefault();
    if (STORE_TEST_MODE) {
      setError('Cologne Row is in Test Mode. Ordering and payments are disabled until launch.');
      return;
    }
    if (paymentMethod === 'stripe') {
      await handleStripeCheckout();
      return;
    }
    if (!verificationToken) {
      setError('Please verify your contact info first.');
      setStep('contact');
      return;
    }

    setError(null);
    setLoading(true);
    try {
      const paymentPayload =
        paymentMethod === 'paypal'
          ? { method: 'paypal', handle: paypalHandle }
          : paymentMethod === 'venmo'
            ? { method: 'venmo', handle: venmoHandle }
            : { method: 'apple_cash', note: appleCashNote };

      // Strictly send only product IDs, sizes, selected scent names, and quantities — never prices or shipping fees.
      const itemsPayload = resolvedItems.map((entry) => ({
        id: entry.product.id,
        sizeMl: entry.sizeMl,
        quantity: entry.quantity,
        ...(entry.pickedSampleIds?.length ? { pickedSampleIds: entry.pickedSampleIds } : {}),
        selectedScentNames: entry.pickedSampleNames?.length
          ? [entry.product.name, ...entry.pickedSampleNames]
          : [entry.product.name],
      }));

      const response = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          verificationToken,
          buyerContact: contact,
          items: itemsPayload,
          payment: paymentPayload,
          shipping: {
            name: shippingName,
            street: shippingStreet,
            apt: shippingApt,
            city: shippingCity,
            state: shippingState,
            zip: shippingZip,
            country: shippingCountry,
          },
        }),
      });
      const data = (await response.json()) as {
        order?: OrderConfirmation;
        stockUpdates?: Record<string, number>;
        error?: string;
      };
      if (!response.ok || !data.order) {
        setError(data.error ?? 'Could not complete order. Please check your details.');
        return;
      }
      setConfirmedOrder(data.order);
      setStep('confirmed');
      onOrderConfirmed(data.order, target.mode, data.stockUpdates);
    } catch {
      setError('Network error while placing your order.');
    } finally {
      setLoading(false);
    }
  };

  const stepIndex =
    step === 'contact' || step === 'code' ? 1 : step === 'payment' ? 2 : 3;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-label="Checkout"
    >
      <div
        className="fixed inset-0 bg-black/75 backdrop-blur-[2px]"
        onClick={onClose}
        aria-hidden="true"
      />

      <div className="relative z-10 flex max-h-[92vh] w-full max-w-3xl flex-col overflow-hidden border border-[#322921] bg-[#14110E] shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[#2A221B] px-6 py-4 sm:px-8">
          <div>
            <p className="font-serif text-2xl font-normal text-[#F5EFE6]">
              {step === 'confirmed' ? 'Order Confirmed' : 'Cologne Row Checkout'}
            </p>
            <div className="mt-1 flex items-center gap-3 text-[11px] tracking-[0.12em] text-[#8E8275] uppercase">
              <span className={stepIndex >= 1 ? 'font-semibold text-[#C9AB7A]' : ''}>
                1. Verify
              </span>
              <span aria-hidden="true">·</span>
              <span className={stepIndex >= 2 ? 'font-semibold text-[#C9AB7A]' : ''}>
                2. Payment
              </span>
              <span aria-hidden="true">·</span>
              <span className={stepIndex >= 3 ? 'font-semibold text-[#C9AB7A]' : ''}>
                3. Done
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close checkout"
            className="p-1.5 text-[#A69A8C] transition-colors hover:text-[#F5EFE6]"
          >
            <X className="h-5 w-5" strokeWidth={1.5} />
          </button>
        </div>

        {/* Body */}
        <div className="grid flex-1 grid-cols-1 overflow-y-auto md:grid-cols-12">
          {/* Left column: active checkout step */}
          <div className="p-6 sm:p-8 md:col-span-7">
            {STORE_TEST_MODE && (
              <div className="mb-5 border border-[#C9AB7A]/50 bg-[#1D1710] px-4 py-3 text-xs leading-relaxed text-[#E6DDD0]">
                <span className="font-semibold text-[#C9AB7A] uppercase">Test Mode Active</span>
                {' — '}You can preview checkout, but purchasing and payments are disabled until launch. No one can be charged or place an order.
              </div>
            )}

            {error && (
              <div
                role="alert"
                className="mb-5 border border-[#8E4A3A] bg-[#291713] px-4 py-3 text-xs leading-relaxed text-[#F2BEB2]"
              >
                {error}
              </div>
            )}

            {/* STEP 1A: Enter email or phone */}
            {step === 'contact' && (
              <form onSubmit={handleSendCode} className="space-y-5">
                <div>
                  <h3 className="font-serif text-2xl text-[#F5EFE6]">
                    Verify your email or number
                  </h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-[#A69A8C]">
                    We’ll send a quick 6-digit code before payment so your order is tied to you.
                  </p>
                </div>

                {/* Channel toggle */}
                <div className="grid grid-cols-2 border border-[#342B22] bg-[#1C1713] p-1">
                  <button
                    type="button"
                    onClick={() => {
                      setChannel('email');
                      setContact('');
                      setError(null);
                    }}
                    className={`flex items-center justify-center gap-2 py-2.5 text-xs font-medium transition-colors ${
                      channel === 'email'
                        ? 'bg-[#F5EFE6] text-[#120F0C]'
                        : 'text-[#A69A8C] hover:text-[#F5EFE6]'
                    }`}
                  >
                    <Mail className="h-3.5 w-3.5" />
                    <span>Email</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setChannel('sms');
                      setContact('');
                      setError(null);
                    }}
                    className={`flex items-center justify-center gap-2 py-2.5 text-xs font-medium transition-colors ${
                      channel === 'sms'
                        ? 'bg-[#F5EFE6] text-[#120F0C]'
                        : 'text-[#A69A8C] hover:text-[#F5EFE6]'
                    }`}
                  >
                    <Smartphone className="h-3.5 w-3.5" />
                    <span>Phone number</span>
                  </button>
                </div>

                <div>
                  <label
                    htmlFor="checkout-contact"
                    className="mb-1.5 block text-xs font-medium text-[#D8CEC0]"
                  >
                    {channel === 'email' ? 'Email address' : 'Mobile phone number'}
                  </label>
                  <input
                    id="checkout-contact"
                    type={channel === 'email' ? 'email' : 'tel'}
                    required
                    value={contact}
                    onChange={(e) => setContact(e.target.value)}
                    placeholder={channel === 'email' ? 'you@example.com' : '(555) 234-5678'}
                    className="w-full border border-[#3A3027] bg-[#0E0C0A] px-4 py-3 text-sm text-[#F5EFE6] placeholder-[#6E6357] focus:border-[#C9AB7A] focus:outline-none"
                  />
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full bg-[#F5EFE6] py-3.5 text-sm font-medium text-[#120F0C] transition-colors hover:bg-[#C9AB7A] disabled:opacity-60"
                >
                  {loading ? 'Sending code...' : 'Send verification code'}
                </button>
              </form>
            )}

            {/* STEP 1B: Enter 6-digit verification code */}
            {step === 'code' && (
              <form onSubmit={handleVerifyCode} className="space-y-5">
                <button
                  type="button"
                  onClick={() => {
                    setStep('contact');
                    setError(null);
                  }}
                  className="inline-flex items-center gap-1.5 text-xs text-[#A69A8C] transition-colors hover:text-[#F5EFE6]"
                >
                  <ArrowLeft className="h-3.5 w-3.5" />
                  <span>Change {channel === 'email' ? 'email' : 'number'}</span>
                </button>

                <div>
                  <h3 className="font-serif text-2xl text-[#F5EFE6]">
                    Enter verification code
                  </h3>
                  <p className="mt-1.5 text-sm text-[#A69A8C]">
                    Sent to <span className="font-medium text-[#F5EFE6]">{maskedContact}</span>. Expires in 10 minutes.
                  </p>
                </div>

                {deliveryMode === 'preview' && previewCode && (
                  <div className="border border-[#5A4932] bg-[#1F1A14] px-4 py-3">
                    <div className="flex items-center justify-between gap-3">
                      <div>
                        <p className="text-[11px] font-medium tracking-[0.12em] text-[#C9AB7A] uppercase">
                          Preview code (live {channel === 'email' ? 'email' : 'SMS'} not connected yet)
                        </p>
                        <p className="mt-1 font-mono text-lg font-semibold tracking-[0.22em] text-[#F5EFE6] tabular-nums">
                          {previewCode}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => setCode(previewCode)}
                        className="shrink-0 border border-[#C9AB7A]/60 px-3 py-1.5 text-xs font-medium text-[#F5EFE6] transition-colors hover:bg-[#C9AB7A] hover:text-[#120F0C]"
                      >
                        Fill code
                      </button>
                    </div>
                  </div>
                )}

                <div>
                  <label
                    htmlFor="verification-code-input"
                    className="mb-1.5 block text-xs font-medium text-[#D8CEC0]"
                  >
                    6-digit code
                  </label>
                  <input
                    id="verification-code-input"
                    type="text"
                    inputMode="numeric"
                    maxLength={6}
                    required
                    autoFocus
                    value={code}
                    onChange={(e) => setCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                    placeholder="••••••"
                    className="w-full border border-[#3A3027] bg-[#0E0C0A] px-4 py-3 text-center font-mono text-xl tracking-[0.38em] text-[#F5EFE6] placeholder-[#5A5046] tabular-nums focus:border-[#C9AB7A] focus:outline-none"
                  />
                </div>

                <button
                  type="submit"
                  disabled={loading || code.length !== 6}
                  className="w-full bg-[#F5EFE6] py-3.5 text-sm font-medium text-[#120F0C] transition-colors hover:bg-[#C9AB7A] disabled:opacity-50"
                >
                  {loading ? 'Verifying...' : 'Verify & continue to payment'}
                </button>

                <div className="flex justify-center">
                  <button
                    type="button"
                    disabled={resendCooldown > 0 || loading}
                    onClick={() => handleSendCode()}
                    className="text-xs text-[#A69A8C] underline-offset-4 hover:text-[#F5EFE6] hover:underline disabled:opacity-50"
                  >
                    {resendCooldown > 0 ? `Resend code in ${resendCooldown}s` : 'Resend code'}
                  </button>
                </div>
              </form>
            )}

            {/* STEP 2: Payment method */}
            {step === 'payment' && (
              <form onSubmit={handlePlaceOrder} className="space-y-5">
                <div className="flex items-center gap-2 text-xs text-[#8FC59F]">
                  <ShieldCheck className="h-4 w-4 shrink-0" />
                  <span>Verified: {maskedContact}</span>
                </div>

                <div>
                  <h3 className="font-serif text-2xl text-[#F5EFE6]">
                    Choose how to pay
                  </h3>
                  <p className="mt-1 text-xs text-[#A69A8C]">
                    Card payments redirect directly to Stripe Checkout. PayPal, Venmo, and Apple Cash never ask for card details.
                  </p>
                </div>

                {/* Payment selector */}
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                  {[
                    { id: 'stripe', label: 'Stripe (Card)' },
                    { id: 'paypal', label: 'PayPal' },
                    { id: 'venmo', label: 'Venmo' },
                    { id: 'apple_cash', label: 'Apple Cash' },
                  ].map((option) => {
                    const selected = paymentMethod === option.id;
                    return (
                      <button
                        key={option.id}
                        type="button"
                        onClick={() => {
                          setPaymentMethod(option.id as PaymentMethod);
                          setError(null);
                        }}
                        className={`border py-2.5 text-xs font-medium transition-colors ${
                          selected
                            ? 'border-[#C9AB7A] bg-[#C9AB7A] text-[#120F0C]'
                            : 'border-[#3A3027] bg-[#1B1612] text-[#D8CEC0] hover:border-[#C9AB7A]'
                        }`}
                      >
                        {option.label}
                      </button>
                    );
                  })}
                </div>

                {/* Stripe hosted checkout */}
                {paymentMethod === 'stripe' && (
                  <div className="space-y-2.5 border border-[#2F261E] bg-[#1A1511] p-4">
                    <div className="flex items-center gap-2 text-xs font-medium text-[#F5EFE6]">
                      <ShieldCheck className="h-4 w-4 text-[#C9AB7A]" />
                      <span>Secure Stripe Checkout</span>
                    </div>
                    <p className="text-xs leading-relaxed text-[#A69A8C]">
                      Your browser sends only the product IDs, selected scent names, and quantities. Our server verifies prices, checks that sample bundles have at least 3 scents, and waives the $6.00 shipping fee automatically at $100+.
                    </p>
                    {stripeConfigured === false && (
                      <p className="text-[11px] text-[#C9AB7A]">
                        Stripe is ready to connect once <code className="font-mono">STRIPE_SECRET_KEY</code> is added on the server.
                      </p>
                    )}
                  </div>
                )}

                {/* PayPal form */}
                {paymentMethod === 'paypal' && (
                  <div className="space-y-3 border border-[#2F261E] bg-[#1A1511] p-4">
                    <p className="text-sm font-medium text-[#F5EFE6]">Pay with PayPal</p>
                    <p className="text-xs text-[#A69A8C]">
                      {SELLER_PAYOUT.paypalHandle
                        ? `Send $${total} to ${SELLER_PAYOUT.paypalHandle}, then enter your PayPal email or @username below so we can match your payment.`
                        : 'No card number required here. Just enter your PayPal email or username so we can send your payment request.'}
                    </p>
                    <input
                      type="text"
                      required
                      value={paypalHandle}
                      onChange={(e) => setPaypalHandle(e.target.value)}
                      placeholder="you@email.com or @yourpaypal"
                      className="w-full border border-[#3A3027] bg-[#0E0C0A] px-3 py-2.5 text-sm text-[#F5EFE6] placeholder-[#6E6357] focus:border-[#C9AB7A] focus:outline-none"
                    />
                  </div>
                )}

                {/* Venmo form */}
                {paymentMethod === 'venmo' && (
                  <div className="space-y-3 border border-[#2F261E] bg-[#1A1511] p-4">
                    <p className="text-sm font-medium text-[#F5EFE6]">Pay with Venmo</p>
                    <p className="text-xs text-[#A69A8C]">
                      {SELLER_PAYOUT.venmoHandle
                        ? `Send $${total} to ${SELLER_PAYOUT.venmoHandle} on Venmo, then enter your @handle below so we can match your order.`
                        : 'No card number needed. Enter your Venmo @handle or phone number.'}
                    </p>
                    <input
                      type="text"
                      required
                      value={venmoHandle}
                      onChange={(e) => setVenmoHandle(e.target.value)}
                      placeholder="@your-venmo"
                      className="w-full border border-[#3A3027] bg-[#0E0C0A] px-3 py-2.5 text-sm text-[#F5EFE6] placeholder-[#6E6357] focus:border-[#C9AB7A] focus:outline-none"
                    />
                  </div>
                )}

                {/* Apple Cash — no card info required */}
                {paymentMethod === 'apple_cash' && (
                  <div className="space-y-3 border border-[#2F261E] bg-[#1A1511] p-4">
                    <p className="text-sm font-medium text-[#F5EFE6]">Apple Cash</p>
                    <p className="text-xs leading-relaxed text-[#A69A8C]">
                      {SELLER_PAYOUT.appleCashContact
                        ? `No card info required. Send $${total} via Apple Cash to ${SELLER_PAYOUT.appleCashContact}, then confirm below with your optional iMessage note.`
                        : 'No card info required. Select confirm below and we’ll reserve your bottle and follow up via your verified contact to complete your Apple Cash transfer.'}
                    </p>
                    <input
                      type="text"
                      value={appleCashNote}
                      onChange={(e) => setAppleCashNote(e.target.value)}
                      placeholder="Optional note or iMessage contact"
                      className="w-full border border-[#3A3027] bg-[#0E0C0A] px-3 py-2.5 text-sm text-[#F5EFE6] placeholder-[#6E6357] focus:border-[#C9AB7A] focus:outline-none"
                    />
                  </div>
                )}

                {/* Required shipping details (Stripe collects shipping on its hosted page) */}
                {paymentMethod !== 'stripe' && (
                  <div className="space-y-3 border-t border-[#2A221B] pt-4">
                    <p className="text-[11px] font-medium tracking-[0.12em] text-[#C9AB7A] uppercase">
                      Shipping Address
                    </p>
                    <div>
                      <label className="mb-1 block text-[11px] text-[#A69A8C]">
                        Full name
                      </label>
                      <input
                        type="text"
                        required
                        value={shippingName}
                        onChange={(e) => setShippingName(e.target.value)}
                        placeholder="First and last name"
                        className="w-full border border-[#3A3027] bg-[#0E0C0A] px-3 py-2 text-xs text-[#F5EFE6] placeholder-[#6E6357] focus:border-[#C9AB7A] focus:outline-none"
                      />
                    </div>
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                      <div className="sm:col-span-2">
                        <label className="mb-1 block text-[11px] text-[#A69A8C]">
                          Street address
                        </label>
                        <input
                          type="text"
                          required
                          value={shippingStreet}
                          onChange={(e) => setShippingStreet(e.target.value)}
                          placeholder="123 Main St"
                          className="w-full border border-[#3A3027] bg-[#0E0C0A] px-3 py-2 text-xs text-[#F5EFE6] placeholder-[#6E6357] focus:border-[#C9AB7A] focus:outline-none"
                        />
                      </div>
                      <div>
                        <label className="mb-1 block text-[11px] text-[#A69A8C]">
                          Apt / Suite (opt.)
                        </label>
                        <input
                          type="text"
                          value={shippingApt}
                          onChange={(e) => setShippingApt(e.target.value)}
                          placeholder="Apt 4B"
                          className="w-full border border-[#3A3027] bg-[#0E0C0A] px-3 py-2 text-xs text-[#F5EFE6] placeholder-[#6E6357] focus:border-[#C9AB7A] focus:outline-none"
                        />
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                      <div className="col-span-2 sm:col-span-1">
                        <label className="mb-1 block text-[11px] text-[#A69A8C]">
                          City
                        </label>
                        <input
                          type="text"
                          required
                          value={shippingCity}
                          onChange={(e) => setShippingCity(e.target.value)}
                          placeholder="City"
                          className="w-full border border-[#3A3027] bg-[#0E0C0A] px-3 py-2 text-xs text-[#F5EFE6] placeholder-[#6E6357] focus:border-[#C9AB7A] focus:outline-none"
                        />
                      </div>
                      <div>
                        <label className="mb-1 block text-[11px] text-[#A69A8C]">
                          State
                        </label>
                        <input
                          type="text"
                          required
                          value={shippingState}
                          onChange={(e) => setShippingState(e.target.value)}
                          placeholder="TX"
                          className="w-full border border-[#3A3027] bg-[#0E0C0A] px-3 py-2 text-xs text-[#F5EFE6] placeholder-[#6E6357] focus:border-[#C9AB7A] focus:outline-none"
                        />
                      </div>
                      <div>
                        <label className="mb-1 block text-[11px] text-[#A69A8C]">
                          ZIP code
                        </label>
                        <input
                          type="text"
                          required
                          value={shippingZip}
                          onChange={(e) => setShippingZip(e.target.value)}
                          placeholder="78701"
                          className="w-full border border-[#3A3027] bg-[#0E0C0A] px-3 py-2 text-xs text-[#F5EFE6] placeholder-[#6E6357] focus:border-[#C9AB7A] focus:outline-none"
                        />
                      </div>
                    </div>
                    <div>
                      <label className="mb-1 block text-[11px] text-[#A69A8C]">
                        Country
                      </label>
                      <input
                        type="text"
                        required
                        value={shippingCountry}
                        onChange={(e) => setShippingCountry(e.target.value)}
                        placeholder="United States"
                        className="w-full border border-[#3A3027] bg-[#0E0C0A] px-3 py-2 text-xs text-[#F5EFE6] placeholder-[#6E6357] focus:border-[#C9AB7A] focus:outline-none"
                      />
                    </div>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={loading || STORE_TEST_MODE}
                  className="w-full bg-[#F5EFE6] py-3.5 text-sm font-medium text-[#120F0C] transition-colors hover:bg-[#C9AB7A] disabled:cursor-not-allowed disabled:bg-[#3A3129] disabled:text-[#A69A8C]"
                >
                  {STORE_TEST_MODE
                    ? 'Test Mode — Ordering Disabled'
                    : loading
                      ? paymentMethod === 'stripe'
                        ? 'Opening Stripe Checkout...'
                        : 'Confirming order...'
                      : paymentMethod === 'stripe'
                        ? `Continue with Stripe · $${total}`
                        : paymentMethod === 'apple_cash'
                          ? `Confirm Apple Cash order · $${total}`
                          : `Place order · $${total}`}
                </button>
              </form>
            )}

            {/* STEP 3: Order confirmation */}
            {step === 'confirmed' && confirmedOrder && (
              <div className="space-y-5">
                <div className="flex h-11 w-11 items-center justify-center rounded-full bg-[#C9AB7A] text-[#120F0C]">
                  <Check className="h-5 w-5" strokeWidth={2.2} />
                </div>

                <div>
                  <h3 className="font-serif text-3xl text-[#F5EFE6]">
                    Thank you for your order.
                  </h3>
                  <p className="mt-1.5 text-sm text-[#A69A8C]">
                    Order <span className="font-medium tabular-nums text-[#F5EFE6]">{confirmedOrder.orderId}</span> has been recorded for <span className="text-[#F5EFE6]">{confirmedOrder.maskedContact}</span>.
                  </p>
                </div>

                <div className="space-y-2.5 border-y border-[#2A221B] py-4 text-xs">
                  <div className="flex justify-between gap-4">
                    <span className="text-[#A69A8C]">Payment</span>
                    <span className="text-right font-medium text-[#F5EFE6]">
                      {confirmedOrder.paymentSummary}
                    </span>
                  </div>
                  <div className="flex justify-between gap-4">
                    <span className="text-[#A69A8C]">Dispatch</span>
                    <span className="text-right text-[#F5EFE6]">
                      {confirmedOrder.estimatedDispatch}
                    </span>
                  </div>
                  {confirmedOrder.shippingName && (
                    <div className="flex justify-between gap-4">
                      <span className="text-[#A69A8C]">Recipient</span>
                      <span className="text-right text-[#F5EFE6]">
                        {confirmedOrder.shippingName}
                      </span>
                    </div>
                  )}
                  {confirmedOrder.shippingAddress && (
                    <div className="flex justify-between gap-4">
                      <span className="text-[#A69A8C]">Ship to</span>
                      <span className="text-right text-[#F5EFE6]">
                        {confirmedOrder.shippingAddress}
                      </span>
                    </div>
                  )}
                </div>

                {confirmedOrder.emailSent === false && (
                  <div className="border border-[#4E3F2E] bg-[#191511] p-3.5 text-xs text-[#D4CBBF]">
                    <p className="leading-relaxed">
                      Your order is saved with Cologne Row. Tap below if you’d like to also email your order summary straight to <span className="text-[#F5EFE6]">beckhamleague5@gmail.com</span>.
                    </p>
                    <a
                      href={`mailto:beckhamleague5@gmail.com?subject=${encodeURIComponent(`New Order ${confirmedOrder.orderId} — $${confirmedOrder.total}`)}&body=${encodeURIComponent(
                        [
                          `Order ID: ${confirmedOrder.orderId}`,
                          '',
                          'Items:',
                          ...confirmedOrder.items.map((item) => {
                            const line = `- ${item.house} ${item.name} (${item.sizeLabel}, ${item.sizeMl} ml) x${item.quantity} — $${item.lineTotal}`;
                            return item.pickedSampleNames?.length
                              ? `${line}\n  Included samples: ${item.name} + ${item.pickedSampleNames.join(' + ')}`
                              : line;
                          }),
                          '',
                          `Total: $${confirmedOrder.total} (Shipping: ${confirmedOrder.shipping === 0 ? 'Free' : `$${confirmedOrder.shipping.toFixed(2)}`})`,
                          `Payment: ${confirmedOrder.paymentSummary}`,
                          `Contact: ${contact || confirmedOrder.maskedContact}`,
                          `Ship to: ${confirmedOrder.shippingName || ''} — ${confirmedOrder.shippingAddress || ''}`,
                        ].join('\n'),
                      )}`}
                      className="mt-2.5 inline-flex items-center gap-1.5 border border-[#C9AB7A] px-3 py-1.5 text-[11px] font-medium text-[#C9AB7A] transition-colors hover:bg-[#C9AB7A] hover:text-[#120F0C]"
                    >
                      <Mail className="h-3.5 w-3.5" />
                      <span>Email order details</span>
                    </a>
                  </div>
                )}

                <PostPurchaseReviewList
                  order={confirmedOrder}
                  onReviewPosted={onReviewPosted}
                />

                <button
                  type="button"
                  onClick={onClose}
                  className="w-full bg-[#F5EFE6] py-3.5 text-sm font-medium text-[#120F0C] transition-colors hover:bg-[#C9AB7A]"
                >
                  Continue exploring Cologne Row
                </button>
              </div>
            )}
          </div>

          {/* Right column: order summary */}
          <aside className="border-t border-[#2A221B] bg-[#191511] p-6 sm:p-8 md:col-span-5 md:border-t-0 md:border-l">
            <h4 className="text-xs font-medium tracking-[0.14em] text-[#C9AB7A] uppercase">
              Order Summary
            </h4>

            <ul className="mt-5 divide-y divide-[#2A221B]">
              {resolvedItems.map(({ product, sizeMl, sizeLabel, packKey, pickedSampleNames, quantity, lineTotal }) => (
                <li key={`${product.id}-${sizeMl}-${packKey}`} className="flex items-start justify-between gap-3 py-3 first:pt-0">
                  <div>
                    <p className="font-serif text-lg leading-tight text-[#F5EFE6]">
                      {product.name}
                    </p>
                    <p className="text-xs text-[#A69A8C]">
                      {product.house} · {sizeLabel} × {quantity}
                    </p>
                    {pickedSampleNames && pickedSampleNames.length > 0 && (
                      <p className="mt-0.5 text-[11px] leading-snug text-[#D4CBBF]">
                        Includes: {product.name} + {pickedSampleNames.join(' + ')}
                      </p>
                    )}
                  </div>
                  <span className="shrink-0 text-sm tabular-nums text-[#F5EFE6]">
                    ${lineTotal}
                  </span>
                </li>
              ))}
            </ul>

            <div className="mt-5 space-y-2 border-t border-[#2F261E] pt-4 text-sm">
              <div className="flex justify-between text-[#B8AC9E]">
                <span>Subtotal</span>
                <span className="tabular-nums">${subtotal}</span>
              </div>
              <div className="flex justify-between text-[#B8AC9E]">
                <span>Shipping</span>
                <span className="tabular-nums">
                  {shipping === 0 ? 'Free' : `$${shipping.toFixed(2)}`}
                </span>
              </div>
              <div className="flex justify-between border-t border-[#2F261E] pt-3 text-base font-medium text-[#F5EFE6]">
                <span>Total</span>
                <span className="tabular-nums">${total}</span>
              </div>
            </div>

            <p className="mt-5 text-[11px] leading-relaxed text-[#8E8275]">
              All card payments are processed directly by Stripe — Cologne Row never sees or stores card details. Free shipping automatically applies at ${FREE_SHIPPING_THRESHOLD}+.
            </p>
          </aside>
        </div>
      </div>
    </div>
  );
}
