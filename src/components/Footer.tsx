import { useRef } from 'react';
import type { NavTab } from '../types';
import type { PolicySlug } from './PolicyPages';

interface FooterProps {
  onSelectTab: (tab: NavTab) => void;
  onBuildClick: () => void;
  onLayerClick: () => void;
  onClimateClick: () => void;
  onRequestClick: () => void;
  onOpenCheckout: () => void;
  onOpenPolicy: (policy: PolicySlug) => void;
  onCopyrightTripleClick?: () => void;
}

export function Footer({
  onSelectTab,
  onBuildClick,
  onLayerClick,
  onClimateClick,
  onRequestClick,
  onOpenCheckout,
  onOpenPolicy,
  onCopyrightTripleClick,
}: FooterProps) {
  const tapCountRef = useRef(0);
  const tapResetRef = useRef<number | null>(null);

  const handleCopyrightClick = () => {
    if (!onCopyrightTripleClick) return;
    tapCountRef.current += 1;
    if (tapResetRef.current !== null) {
      window.clearTimeout(tapResetRef.current);
    }
    if (tapCountRef.current >= 3) {
      tapCountRef.current = 0;
      onCopyrightTripleClick();
      return;
    }
    tapResetRef.current = window.setTimeout(() => {
      tapCountRef.current = 0;
    }, 1200);
  };
  return (
    <footer className="border-t border-[#2A221B] bg-[#13100D]">
      <div className="mx-auto max-w-[1440px] px-5 py-14 sm:px-10">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-4">
          <div>
            <p className="font-serif text-xl tracking-[0.14em] text-[#F5EFE6]">
              COLOGNE ROW
            </p>
            <p className="mt-3 max-w-xs text-sm leading-relaxed text-[#A69A8C]">
              Authentic men’s and women’s fragrances priced fairly — $6.00 shipping, free on orders $100+.
            </p>
          </div>

          <div className="flex flex-col gap-2.5 text-sm text-[#B8AC9E]">
            <p className="mb-1 text-xs font-medium tracking-[0.14em] text-[#C9AB7A] uppercase">
              Browse
            </p>
            <button
              type="button"
              onClick={() => onSelectTab('discover')}
              className="w-fit text-left transition-colors hover:text-[#F5EFE6]"
            >
              Discover all fragrances
            </button>
            <button
              type="button"
              onClick={() => onSelectTab('new')}
              className="w-fit text-left transition-colors hover:text-[#F5EFE6]"
            >
              New arrivals
            </button>
            <button
              type="button"
              onClick={() => onSelectTab('men')}
              className="w-fit text-left transition-colors hover:text-[#F5EFE6]"
            >
              Men’s vault
            </button>
            <button
              type="button"
              onClick={() => onSelectTab('women')}
              className="w-fit text-left transition-colors hover:text-[#F5EFE6]"
            >
              Women’s vault
            </button>
            <button
              type="button"
              onClick={onBuildClick}
              className="w-fit text-left text-[#D8BC8E] transition-colors hover:text-[#F5EFE6]"
            >
              Build your scent
            </button>
            <button
              type="button"
              onClick={onLayerClick}
              className="w-fit text-left text-[#D8BC8E] transition-colors hover:text-[#F5EFE6]"
            >
              Layering lab
            </button>
            <button
              type="button"
              onClick={onClimateClick}
              className="w-fit text-left text-[#D8BC8E] transition-colors hover:text-[#F5EFE6]"
            >
              Climate check
            </button>
            <button
              type="button"
              onClick={onRequestClick}
              className="w-fit text-left text-[#D8BC8E] transition-colors hover:text-[#F5EFE6]"
            >
              Request before launch
            </button>
          </div>

          <div className="flex flex-col gap-2.5 text-sm text-[#B8AC9E]">
            <p className="mb-1 text-xs font-medium tracking-[0.14em] text-[#C9AB7A] uppercase">
              Checkout
            </p>
            <p className="text-[#A69A8C]">
              Email or phone verification protects every order.
            </p>
            <p className="text-[#A69A8C]">
              Accepted: Stripe (Card) · PayPal · Venmo · Apple Cash
            </p>
            <button
              type="button"
              onClick={onOpenCheckout}
              className="mt-1 w-fit border-b border-[#C9AB7A] pb-0.5 text-left text-xs font-medium text-[#F5EFE6] transition-opacity hover:opacity-75"
            >
              Open bag & checkout
            </button>
          </div>

          <div className="flex flex-col gap-2.5 text-sm text-[#B8AC9E]">
            <p className="mb-1 text-xs font-medium tracking-[0.14em] text-[#C9AB7A] uppercase">
              Policies
            </p>
            <button
              type="button"
              onClick={() => onOpenPolicy('refund-policy')}
              className="w-fit text-left transition-colors hover:text-[#F5EFE6]"
            >
              Refund &amp; Return Policy
            </button>
            <button
              type="button"
              onClick={() => onOpenPolicy('terms')}
              className="w-fit text-left transition-colors hover:text-[#F5EFE6]"
            >
              Terms of Service
            </button>
            <button
              type="button"
              onClick={() => onOpenPolicy('privacy')}
              className="w-fit text-left transition-colors hover:text-[#F5EFE6]"
            >
              Privacy Policy
            </button>
          </div>
        </div>

        <div className="mt-12 border-t border-[#241D17] pt-8">
          <p className="text-xs font-medium tracking-[0.14em] text-[#C9AB7A] uppercase">
            Return Policy
          </p>
          <p className="mt-2.5 max-w-3xl text-xs leading-relaxed text-[#A69A8C]">
            Returns are accepted within{' '}
            <span className="font-medium text-[#EDE6DB]">5 days of delivery</span> only for items
            that are <span className="font-medium text-[#EDE6DB]">unopened, unused, and in their original sealed packaging</span>.
            For hygiene and authenticity reasons, any bottle or sample that has been{' '}
            <span className="font-medium text-[#EDE6DB]">opened, sprayed, or used at all cannot be returned</span>{' '}
            and is considered final sale. To request a return, please email{' '}
            <a
              href="mailto:beckhamleague5@gmail.com?subject=Return%20Request%20%E2%80%94%20Cologne%20Row"
              className="border-b border-[#C9AB7A]/60 text-[#EDE6DB] transition-colors hover:border-[#C9AB7A] hover:text-[#C9AB7A]"
            >
              beckhamleague5@gmail.com
            </a>{' '}
            with your order number, the item you wish to return, and a brief reason for your request
            before shipping anything back, and we will follow up with next steps.{' '}
            <button
              type="button"
              onClick={() => onOpenPolicy('refund-policy')}
              className="border-b border-[#C9AB7A]/60 text-[#EDE6DB] transition-colors hover:border-[#C9AB7A] hover:text-[#C9AB7A]"
            >
              Read full Refund &amp; Return Policy
            </button>
            .
          </p>
        </div>

        <div className="mt-8 flex flex-col justify-between gap-2 border-t border-[#241D17] pt-6 text-xs text-[#807468] sm:flex-row">
          <span onClick={handleCopyrightClick} className="select-none">
            © 2026 Cologne Row. All rights reserved.
          </span>
          <span>Fair pricing · Verified orders · Packaged with care</span>
        </div>
      </div>
    </footer>
  );
}
