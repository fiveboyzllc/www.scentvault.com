import { useState } from 'react';
import { Check, Star } from 'lucide-react';
import type { FragranceReview, OrderConfirmation } from '../types';

interface PostPurchaseReviewListProps {
  order: OrderConfirmation;
  onReviewPosted?: (review: FragranceReview) => void;
}

interface DraftState {
  rating: number;
  comment: string;
  reviewerName: string;
  submitting: boolean;
  error: string | null;
  posted: FragranceReview | null;
}

export function PostPurchaseReviewList({
  order,
  onReviewPosted,
}: PostPurchaseReviewListProps) {
  const defaultName = order.shippingName ? order.shippingName.trim().split(/\s+/)[0].slice(0, 40) : '';

  // Deduplicate by cologne ID so a buyer sees one review box per cologne bought
  const uniqueProducts = Array.from(
    new Map(order.items.map((item) => [item.id, item])).values(),
  );

  const [drafts, setDrafts] = useState<Record<string, DraftState>>(() =>
    Object.fromEntries(
      uniqueProducts.map((item) => [
        item.id,
        {
          rating: 0,
          comment: '',
          reviewerName: defaultName,
          submitting: false,
          error: null,
          posted: null,
        },
      ]),
    ),
  );

  const updateDraft = (productId: string, patch: Partial<DraftState>) => {
    setDrafts((prev) => ({
      ...prev,
      [productId]: {
        ...prev[productId],
        ...patch,
      },
    }));
  };

  const handlePost = async (productId: string) => {
    const draft = drafts[productId];
    if (!draft || draft.submitting || draft.posted) return;

    if (draft.rating < 1 || draft.rating > 5) {
      updateDraft(productId, { error: 'Tap 1 to 5 stars first.' });
      return;
    }
    if (draft.comment.trim().length < 2) {
      updateDraft(productId, { error: 'Add a short sentence before posting.' });
      return;
    }

    updateDraft(productId, { submitting: true, error: null });
    try {
      const response = await fetch('/api/reviews', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          orderId: order.orderId,
          productId,
          rating: draft.rating,
          comment: draft.comment.trim(),
          reviewerName: draft.reviewerName.trim(),
        }),
      });
      const data = (await response.json().catch(() => ({}))) as {
        review?: FragranceReview;
        error?: string;
      };
      if (!response.ok || !data.review) {
        updateDraft(productId, {
          submitting: false,
          error: data.error || 'Could not post your review right now.',
        });
        return;
      }
      updateDraft(productId, {
        submitting: false,
        error: null,
        posted: data.review,
      });
      onReviewPosted?.(data.review);
    } catch {
      updateDraft(productId, {
        submitting: false,
        error: 'Network error. Please try again.',
      });
    }
  };

  return (
    <div className="space-y-3 border-t border-[#2A221B] pt-5">
      <div>
        <p className="text-[11px] font-medium tracking-[0.14em] text-[#C9AB7A] uppercase">
          Leave a review
        </p>
        <p className="mt-0.5 text-xs text-[#A69A8C]">
          Rate each cologne you bought—everyone browsing can see posted reviews.
        </p>
      </div>

      <div className="space-y-3">
        {uniqueProducts.map((item) => {
          const draft = drafts[item.id];
          if (!draft) return null;

          if (draft.posted) {
            return (
              <div
                key={item.id}
                className="border border-[#3F3528] bg-[#191511] p-4"
              >
                <div className="flex items-center justify-between gap-2">
                  <p className="font-serif text-lg text-[#F5EFE6]">{item.name}</p>
                  <span className="inline-flex items-center gap-1 text-[11px] font-medium text-[#8EC99A]">
                    <Check className="h-3.5 w-3.5" strokeWidth={2} />
                    <span>Posted</span>
                  </span>
                </div>
                <div className="mt-1.5 flex items-center gap-0.5" aria-label={`${draft.posted.rating} out of 5 stars`}>
                  {[1, 2, 3, 4, 5].map((n) => (
                    <Star
                      key={n}
                      className={`h-3.5 w-3.5 ${
                        n <= draft.posted!.rating
                          ? 'fill-[#C9AB7A] text-[#C9AB7A]'
                          : 'text-[#3B3128]'
                      }`}
                    />
                  ))}
                </div>
                <p className="mt-1.5 text-xs leading-relaxed text-[#D4CBBF]">
                  “{draft.posted.comment}”
                </p>
              </div>
            );
          }

          return (
            <div
              key={item.id}
              className="space-y-3 border border-[#2E251D] bg-[#161310] p-4"
            >
              <div className="flex items-center justify-between gap-2">
                <div>
                  <p className="text-[10px] tracking-[0.12em] text-[#C9AB7A] uppercase">
                    {item.house}
                  </p>
                  <p className="font-serif text-lg leading-tight text-[#F5EFE6]">
                    {item.name}
                  </p>
                </div>

                {/* 5-star selector */}
                <div className="flex items-center gap-1" role="group" aria-label={`Rate ${item.name}`}>
                  {[1, 2, 3, 4, 5].map((n) => {
                    const active = n <= draft.rating;
                    return (
                      <button
                        key={n}
                        type="button"
                        onClick={() => updateDraft(item.id, { rating: n, error: null })}
                        aria-label={`${n} ${n === 1 ? 'star' : 'stars'}`}
                        aria-pressed={draft.rating === n}
                        className="p-0.5 transition-transform hover:scale-110 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#C9AB7A]"
                      >
                        <Star
                          className={`h-4.5 w-4.5 ${
                            active ? 'fill-[#C9AB7A] text-[#C9AB7A]' : 'text-[#4A3D2E] hover:text-[#C9AB7A]/70'
                          }`}
                        />
                      </button>
                    );
                  })}
                </div>
              </div>

              <input
                type="text"
                maxLength={40}
                value={draft.reviewerName}
                onChange={(e) => updateDraft(item.id, { reviewerName: e.target.value })}
                placeholder="Your name (optional — defaults to Verified Buyer)"
                className="w-full border border-[#342B22] bg-[#0E0C0A] px-3 py-2 text-xs text-[#F5EFE6] placeholder-[#6E6357] focus:border-[#C9AB7A] focus:outline-none"
              />

              <textarea
                rows={2}
                maxLength={400}
                value={draft.comment}
                onChange={(e) => updateDraft(item.id, { comment: e.target.value, error: null })}
                placeholder={`Write a quick sentence about ${item.name}...`}
                className="w-full resize-none border border-[#342B22] bg-[#0E0C0A] px-3 py-2 text-xs text-[#F5EFE6] placeholder-[#6E6357] focus:border-[#C9AB7A] focus:outline-none"
              />

              {draft.error && (
                <p className="text-[11px] font-medium text-[#FF6B6B]">{draft.error}</p>
              )}

              <button
                type="button"
                disabled={draft.submitting}
                onClick={() => handlePost(item.id)}
                className="w-full border border-[#C9AB7A]/70 bg-[#C9AB7A]/12 py-2 text-xs font-medium tracking-[0.06em] text-[#F5EFE6] uppercase transition-colors hover:bg-[#C9AB7A] hover:text-[#120F0C] disabled:opacity-50"
              >
                {draft.submitting ? 'Posting...' : 'Post review'}
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}
