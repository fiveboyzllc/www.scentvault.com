import { ArrowLeft, Mail, ShieldCheck } from 'lucide-react';

export type PolicySlug = 'refund-policy' | 'terms' | 'privacy';

interface PolicyPagesProps {
  activePolicy: PolicySlug;
  onSelectPolicy: (policy: PolicySlug) => void;
  onBackToShop: () => void;
}

const POLICY_TABS: Array<{ id: PolicySlug; label: string }> = [
  { id: 'refund-policy', label: 'Refund & Return Policy' },
  { id: 'terms', label: 'Terms of Service' },
  { id: 'privacy', label: 'Privacy Policy' },
];

export function PolicyPages({
  activePolicy,
  onSelectPolicy,
  onBackToShop,
}: PolicyPagesProps) {
  return (
    <section className="mx-auto max-w-4xl px-5 py-14 sm:px-10 sm:py-20">
      <button
        type="button"
        onClick={onBackToShop}
        className="inline-flex items-center gap-2 text-xs font-medium tracking-[0.1em] text-[#C9AB7A] uppercase transition-opacity hover:opacity-75"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        <span>Back to Cologne Row</span>
      </button>

      <div className="mt-8 flex flex-wrap gap-2 border-b border-[#2A221B] pb-4">
        {POLICY_TABS.map((tab) => {
          const active = tab.id === activePolicy;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => onSelectPolicy(tab.id)}
              className={`border px-4 py-2 text-xs font-medium transition-colors ${
                active
                  ? 'border-[#C9AB7A] bg-[#C9AB7A] text-[#120F0C]'
                  : 'border-[#332A22] bg-[#16120E] text-[#D8CEC0] hover:border-[#C9AB7A]'
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      <article className="mt-10 space-y-8 text-sm leading-relaxed text-[#D4CBBF]">
        {activePolicy === 'refund-policy' && (
          <>
            <header>
              <p className="text-[11px] font-medium tracking-[0.16em] text-[#C9AB7A] uppercase">
                Cologne Row · Physical Fragrance Goods
              </p>
              <h1 className="mt-2 font-serif text-4xl font-normal text-[#F5EFE6] sm:text-5xl">
                Refund &amp; Return Policy
              </h1>
              <p className="mt-3 text-xs text-[#8E8275]">
                Last updated: January 2027 · Contact:{' '}
                <a
                  href="mailto:beckhamleague5@gmail.com"
                  className="text-[#C9AB7A] underline-offset-4 hover:underline"
                >
                  beckhamleague5@gmail.com
                </a>
              </p>
            </header>

            <div className="border border-[#4E3F2E] bg-[#191511] p-5 text-xs leading-relaxed text-[#EDE6DB]">
              <strong className="text-[#C9AB7A]">Quick summary:</strong> Unopened, unused,
              factory-sealed items may be returned within <strong>5 days of delivery</strong>.
              Any bottle, travel spray, or sample pack that has been{' '}
              <strong>opened, sprayed, or used in any way is final sale</strong> and cannot be
              returned or refunded.
            </div>

            <section className="space-y-2.5">
              <h2 className="font-serif text-2xl text-[#F5EFE6]">
                1. Eligible Returns (5-Day Window)
              </h2>
              <p>
                Because fragrances are personal-use physical items, Cologne Row accepts returns
                only when <strong>all</strong> of the following conditions are met:
              </p>
              <ul className="list-disc space-y-1.5 pl-5 text-[#C9BEB0]">
                <li>
                  You email{' '}
                  <a
                    href="mailto:beckhamleague5@gmail.com?subject=Return%20Request%20%E2%80%94%20Cologne%20Row"
                    className="text-[#F5EFE6] underline underline-offset-4 hover:text-[#C9AB7A]"
                  >
                    beckhamleague5@gmail.com
                  </a>{' '}
                  within <strong>5 calendar days</strong> of the carrier&apos;s delivery date.
                </li>
                <li>
                  The item is <strong>completely unopened, unused, and un-sprayed</strong> in its
                  original sealed packaging with all labels and inserts intact.
                </li>
                <li>You wait for written approval and return instructions before shipping it back.</li>
              </ul>
            </section>

            <section className="space-y-2.5">
              <h2 className="font-serif text-2xl text-[#F5EFE6]">
                2. Non-Returnable / Final Sale Items
              </h2>
              <p>
                For hygiene, safety, and authenticity protection, the following items are{' '}
                <strong>strictly final sale</strong> and are not eligible for return or refund:
              </p>
              <ul className="list-disc space-y-1.5 pl-5 text-[#C9BEB0]">
                <li>
                  Any full bottle, 10 ml travel spray, or 5 ml sample pack that has been opened,
                  unsealed, sprayed, or used at all.
                </li>
                <li>
                  Custom 3-Sample or 4-Sample Packs that have been opened or mixed (unless the
                  wrong scent was shipped or an item arrived damaged).
                </li>
                <li>
                  Returns requested more than 5 days after delivery, or packages mailed back
                  without prior approval.
                </li>
              </ul>
              <p className="text-xs text-[#A69A8C]">
                Tip: Not sure if you&apos;ll love a scent? Grab a custom 3- or 4-Sample Pack before
                committing to a full bottle, because personal scent preference is not grounds for
                a return on opened fragrances.
              </p>
            </section>

            <section className="space-y-2.5">
              <h2 className="font-serif text-2xl text-[#F5EFE6]">
                3. Damaged or Wrong Items
              </h2>
              <p>
                If your order arrives damaged, leaking, missing an item, or with the wrong
                fragrance, email{' '}
                <a
                  href="mailto:beckhamleague5@gmail.com?subject=Damaged%20or%20Wrong%20Order%20%E2%80%94%20Cologne%20Row"
                  className="text-[#F5EFE6] underline underline-offset-4 hover:text-[#C9AB7A]"
                >
                  beckhamleague5@gmail.com
                </a>{' '}
                within <strong>5 days of delivery</strong> with your order number and clear photos
                of the box and item. We will gladly replace the item or issue a refund once
                verified.
              </p>
            </section>

            <section className="space-y-2.5">
              <h2 className="font-serif text-2xl text-[#F5EFE6]">
                4. How Refunds Work &amp; Shipping Costs
              </h2>
              <p>
                Approved returns are inspected upon arrival. Once confirmed unopened and unused,
                refunds are issued back to your original payment method (for Stripe orders, Stripe
                typically posts the refund within 5–10 business days depending on your bank).
                Original shipping fees ($6.00 on orders under $100) are non-refundable unless the
                mistake was ours.
              </p>
            </section>

            <section className="space-y-2.5">
              <h2 className="font-serif text-2xl text-[#F5EFE6]">
                5. Please Email Before Filing a Dispute
              </h2>
              <p>
                Cologne Row is run by a solo US-based seller who genuinely wants every customer
                taken care of. If anything goes wrong with your order, please reach out directly to{' '}
                <a
                  href="mailto:beckhamleague5@gmail.com?subject=Order%20Help%20%E2%80%94%20Cologne%20Row"
                  className="text-[#F5EFE6] underline underline-offset-4 hover:text-[#C9AB7A]"
                >
                  beckhamleague5@gmail.com
                </a>{' '}
                first so we can resolve it quickly before you contact your bank or file a payment
                dispute.
              </p>
            </section>
          </>
        )}

        {activePolicy === 'terms' && (
          <>
            <header>
              <p className="text-[11px] font-medium tracking-[0.16em] text-[#C9AB7A] uppercase">
                Cologne Row · Plain-English Agreement
              </p>
              <h1 className="mt-2 font-serif text-4xl font-normal text-[#F5EFE6] sm:text-5xl">
                Terms of Service
              </h1>
              <p className="mt-3 text-xs text-[#8E8275]">
                Last updated: January 2027 · Operated by Cologne Row (US-based independent seller)
              </p>
            </header>

            <section className="space-y-2.5">
              <h2 className="font-serif text-2xl text-[#F5EFE6]">1. Who We Are &amp; What We Sell</h2>
              <p>
                Cologne Row is an independent, US-based online shop selling physical fragrance
                items: 100% authentic men&apos;s and women&apos;s full bottles, customizable 5 ml
                sample packs (3- and 4-packs), and 10 ml travel sprays. By browsing this site or
                placing an order, you agree to these plain-English terms.
              </p>
            </section>

            <section className="space-y-2.5">
              <h2 className="font-serif text-2xl text-[#F5EFE6]">2. Test Mode &amp; Order Acceptance</h2>
              <p>
                While the site displays <strong>Test Mode</strong>, ordering and payments are
                paused so you can browse products and submit pre-launch requests without being
                charged. When live ordering is enabled, all prices, sample bundle requirements
                (at least 3 scents per sample pack), and stock counts are verified directly on our
                server. We reserve the right to cancel and fully refund any order due to an out-of-stock
                item, obvious pricing error, or suspected fraud.
              </p>
            </section>

            <section className="space-y-2.5">
              <h2 className="font-serif text-2xl text-[#F5EFE6]">3. Payments</h2>
              <p>
                Debit and credit card payments are handled exclusively by{' '}
                <strong>Stripe Checkout</strong> on Stripe&apos;s secure hosted payment page.
                Cologne Row never collects, sees, or stores your card number or CVC code.
              </p>
            </section>

            <section className="space-y-2.5">
              <h2 className="font-serif text-2xl text-[#F5EFE6]">4. Shipping &amp; Delivery</h2>
              <p>
                Orders ship within the United States and are typically packaged and dispatched
                within <strong>1–2 business days</strong> after payment confirmation. Standard
                shipping is <strong>$6.00</strong> for orders under <strong>$100</strong> and{' '}
                <strong>free</strong> on orders with a subtotal of <strong>$100 or more</strong>.
                Please double-check your shipping address at checkout—Cologne Row is not
                responsible for delays or lost packages caused by an incorrect address provided by
                the buyer or carrier delays outside our control.
              </p>
            </section>

            <section className="space-y-2.5">
              <h2 className="font-serif text-2xl text-[#F5EFE6]">5. Refunds &amp; Returns</h2>
              <p>
                All purchases are governed by our{' '}
                <button
                  type="button"
                  onClick={() => onSelectPolicy('refund-policy')}
                  className="text-[#C9AB7A] underline underline-offset-4 hover:text-[#F5EFE6]"
                >
                  Refund &amp; Return Policy
                </button>{' '}
                (5-day window for unopened, unused sealed items only; opened/used items are final
                sale).
              </p>
            </section>

            <section className="space-y-2.5">
              <h2 className="font-serif text-2xl text-[#F5EFE6]">6. Product Use &amp; Limitation of Liability</h2>
              <p>
                We guarantee our fragrances are authentic, sourced from reputable retailers.
                Because skin chemistry and allergies vary by person, please check fragrance notes
                and ingredients and test carefully before wearing. Cologne Row is not responsible
                for skin reactions, allergic sensitivities, or staining of delicate fabrics. To
                the fullest extent allowed by US law, Cologne Row&apos;s total liability for any
                claim related to an order is limited to the exact amount you paid for that order,
                and we are not liable for indirect or consequential damages.
              </p>
            </section>

            <section className="space-y-2.5">
              <h2 className="font-serif text-2xl text-[#F5EFE6]">7. Brand Independence</h2>
              <p>
                Cologne Row is an independent reseller and is not affiliated with, endorsed by, or
                sponsored by the designer or niche fragrance houses listed on this site. All brand
                names belong to their respective owners and are used solely to identify the
                authentic items offered for sale.
              </p>
            </section>

            <section className="space-y-2.5">
              <h2 className="font-serif text-2xl text-[#F5EFE6]">8. Contact</h2>
              <p>
                Questions about these terms or an order? Email{' '}
                <a
                  href="mailto:beckhamleague5@gmail.com?subject=Terms%20Question%20%E2%80%94%20Cologne%20Row"
                  className="text-[#F5EFE6] underline underline-offset-4 hover:text-[#C9AB7A]"
                >
                  beckhamleague5@gmail.com
                </a>
                .
              </p>
            </section>
          </>
        )}

        {activePolicy === 'privacy' && (
          <>
            <header>
              <p className="text-[11px] font-medium tracking-[0.16em] text-[#C9AB7A] uppercase">
                Cologne Row · Plain-English Privacy
              </p>
              <h1 className="mt-2 font-serif text-4xl font-normal text-[#F5EFE6] sm:text-5xl">
                Privacy Policy
              </h1>
              <p className="mt-3 text-xs text-[#8E8275]">
                Last updated: January 2027 · Questions:{' '}
                <a
                  href="mailto:beckhamleague5@gmail.com"
                  className="text-[#C9AB7A] underline-offset-4 hover:underline"
                >
                  beckhamleague5@gmail.com
                </a>
              </p>
            </header>

            <div className="flex items-start gap-3 border border-[#4E3F2E] bg-[#191511] p-5 text-xs leading-relaxed text-[#EDE6DB]">
              <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#C9AB7A]" />
              <p>
                <strong className="text-[#C9AB7A]">Your payment data stays with Stripe:</strong>{' '}
                All debit and credit card payments are securely processed by Stripe Checkout.
                Cologne Row never sees, receives, or stores your card number, expiration date, or
                security code (CVC).
              </p>
            </div>

            <section className="space-y-2.5">
              <h2 className="font-serif text-2xl text-[#F5EFE6]">1. What Information We Collect</h2>
              <p>We only collect the basic details needed to run the store and ship your order:</p>
              <ul className="list-disc space-y-1.5 pl-5 text-[#C9BEB0]">
                <li>
                  <strong>Contact info:</strong> Your email address or phone number when you verify
                  checkout or submit a pre-launch fragrance request.
                </li>
                <li>
                  <strong>Shipping info:</strong> Your recipient name and US shipping address so
                  we can mail your package.
                </li>
                <li>
                  <strong>Order details:</strong> The fragrances, sizes, sample pack picks,
                  quantities, and totals for your order.
                </li>
                <li>
                  <strong>Optional reviews:</strong> If you choose to post a review after buying,
                  only your chosen display name (or &ldquo;Verified Buyer&rdquo;), star rating,
                  date, and short review text are shown publicly—never your email, phone number, or
                  address.
                </li>
              </ul>
            </section>

            <section className="space-y-2.5">
              <h2 className="font-serif text-2xl text-[#F5EFE6]">2. How We Use Your Info</h2>
              <ul className="list-disc space-y-1.5 pl-5 text-[#C9BEB0]">
                <li>To verify, fulfill, and ship your fragrance orders.</li>
                <li>To send order confirmations, shipping updates, or pre-launch availability notices.</li>
                <li>To respond to return requests, questions, or support emails.</li>
                <li>To prevent fraud, duplicate reviews, and unauthorized access.</li>
              </ul>
            </section>

            <section className="space-y-2.5">
              <h2 className="font-serif text-2xl text-[#F5EFE6]">3. Who We Share Info With</h2>
              <p>
                We <strong>never sell or rent</strong> your personal information to marketers or
                data brokers. We only share what is necessary with trusted service providers that
                help run the store—specifically <strong>Stripe</strong> (payment processing),
                shipping carriers (package delivery), and our email/SMS provider (order and
                verification messages).
              </p>
            </section>

            <section className="space-y-2.5">
              <h2 className="font-serif text-2xl text-[#F5EFE6]">4. Browser Storage</h2>
              <p>
                We use basic browser local storage solely to remember items in your shopping bag
                between visits. We do not run invasive advertising trackers or sell browsing
                profiles.
              </p>
            </section>

            <section className="space-y-2.5">
              <h2 className="font-serif text-2xl text-[#F5EFE6]">5. Data Requests &amp; Contact</h2>
              <p>
                If you want to view, update, or delete your personal contact info or pre-launch
                request from our records, just email{' '}
                <a
                  href="mailto:beckhamleague5@gmail.com?subject=Privacy%20Request%20%E2%80%94%20Cologne%20Row"
                  className="text-[#F5EFE6] underline underline-offset-4 hover:text-[#C9AB7A]"
                >
                  beckhamleague5@gmail.com
                </a>{' '}
                and we will take care of it promptly.
              </p>
            </section>
          </>
        )}
      </article>

      <div className="mt-12 flex flex-wrap items-center justify-between gap-4 border-t border-[#2A221B] pt-8">
        <a
          href="mailto:beckhamleague5@gmail.com?subject=Cologne%20Row%20Question"
          className="inline-flex items-center gap-2 border border-[#4E3F2E] px-4 py-2.5 text-xs font-medium text-[#F5EFE6] transition-colors hover:border-[#C9AB7A] hover:text-[#C9AB7A]"
        >
          <Mail className="h-3.5 w-3.5" />
          <span>Email beckhamleague5@gmail.com</span>
        </a>
        <button
          type="button"
          onClick={onBackToShop}
          className="bg-[#F5EFE6] px-5 py-2.5 text-xs font-medium text-[#120F0C] transition-colors hover:bg-[#C9AB7A]"
        >
          Return to shop
        </button>
      </div>
    </section>
  );
}
