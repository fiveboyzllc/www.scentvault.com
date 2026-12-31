import { ExternalLink } from 'lucide-react';
import type { OwnerSourcingEntry } from '../types';

interface OwnerSourcingCardProps {
  sourcing: OwnerSourcingEntry;
  sellPrice: number;
}

export function OwnerSourcingCard({ sourcing, sellPrice }: OwnerSourcingCardProps) {
  const safeHref = sourcing.url.startsWith('https://') ? sourcing.url : null;
  const margin = sellPrice - sourcing.buyPrice;
  const formattedBuy = sourcing.buyPrice.toFixed(2);
  const formattedMargin = `${margin >= 0 ? '+' : '-'}$${Math.abs(margin).toFixed(2)}`;

  return (
    <div className="mt-1.5 space-y-1 border border-[#3E3226] bg-[#120F0C] px-2 py-1.5 text-[10.5px] leading-snug">
      <div className="flex items-center justify-between gap-2">
        <span className="text-[#9E9285]">Buy from</span>
        {safeHref ? (
          <a
            href={safeHref}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 font-semibold text-[#C9AB7A] underline decoration-[#C9AB7A]/40 underline-offset-2 transition-colors hover:text-[#E7CCA0]"
          >
            <span>{sourcing.store}</span>
            <ExternalLink className="h-2.5 w-2.5 shrink-0" strokeWidth={1.8} />
          </a>
        ) : (
          <span className="font-semibold text-[#C9AB7A]">{sourcing.store}</span>
        )}
      </div>

      <div className="flex items-center justify-between gap-2 tabular-nums">
        <span className="text-[#F5EFE6]">Cost: ${formattedBuy}</span>
        <span className={margin >= 0 ? 'font-medium text-[#8EC99A]' : 'font-medium text-[#FF6B6B]'}>
          {formattedMargin}
        </span>
      </div>

      <p className="text-[10px] text-[#A69A8C]">Size: {sourcing.sizeLabel}</p>

      {sourcing.note && (
        <p className="text-[9.5px] text-[#8E8275]">{sourcing.note}</p>
      )}
    </div>
  );
}
