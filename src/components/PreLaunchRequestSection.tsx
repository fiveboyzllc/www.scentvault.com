import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { CheckCircle2, Mail, PackageCheck, Search, Send } from 'lucide-react';
import type { FragranceItem } from '../data/catalog';
import type { PreLaunchRequestRecord } from '../types';

interface PreLaunchRequestSectionProps {
  catalog: FragranceItem[];
  ownerToken: string | null;
}

const SIZE_OPTIONS = [
  'Full bottle (standard size)',
  '3-Sample Pack (3×5 ml)',
  '4-Sample Pack (4×5 ml)',
  '10 ml Travel Spray',
  'Not sure yet',
];

const NOTIFY_EMAIL = 'beckhamleague5@gmail.com';

interface SubmittedState {
  requestId: string;
  name: string;
  contact: string;
  fragranceName: string;
  sizeOption: string;
  quantity: number;
  notes: string;
  emailSent: boolean;
}

export function PreLaunchRequestSection({
  catalog,
  ownerToken,
}: PreLaunchRequestSectionProps) {
  const [name, setName] = useState('');
  const [contact, setContact] = useState('');
  const [fragranceName, setFragranceName] = useState('');
  const [selectedCatalogId, setSelectedCatalogId] = useState<string | undefined>(undefined);
  const [sizeOption, setSizeOption] = useState(SIZE_OPTIONS[0]);
  const [quantity, setQuantity] = useState(1);
  const [notes, setNotes] = useState('');
  const [showSuggestions, setShowSuggestions] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState<SubmittedState | null>(null);

  const [ownerRequests, setOwnerRequests] = useState<PreLaunchRequestRecord[]>([]);
  const [loadingOwnerRequests, setLoadingOwnerRequests] = useState(false);
  const [updatingRequestId, setUpdatingRequestId] = useState<string | null>(null);

  const suggestions = useMemo(() => {
    const q = fragranceName.trim().toLowerCase();
    if (!q) return [];
    return catalog
      .filter((item) =>
        `${item.fullName} ${item.house} ${item.name} ${item.family}`
          .toLowerCase()
          .includes(q),
      )
      .slice(0, 6);
  }, [catalog, fragranceName]);

  useEffect(() => {
    if (!ownerToken) {
      setOwnerRequests([]);
      return;
    }
    let cancelled = false;
    setLoadingOwnerRequests(true);
    fetch('/api/owner/requests', {
      cache: 'no-store',
      headers: { Authorization: `Bearer ${ownerToken}` },
    })
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { requests?: PreLaunchRequestRecord[] } | null) => {
        if (!cancelled && Array.isArray(data?.requests)) {
          setOwnerRequests(data.requests);
        }
      })
      .catch(() => {
        if (!cancelled) setOwnerRequests([]);
      })
      .finally(() => {
        if (!cancelled) setLoadingOwnerRequests(false);
      });
    return () => {
      cancelled = true;
    };
  }, [ownerToken, submitted]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      const response = await fetch('/api/requests', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: name.trim(),
          contact: contact.trim(),
          fragranceName: fragranceName.trim(),
          catalogId: selectedCatalogId,
          sizeOption,
          quantity,
          notes: notes.trim(),
        }),
      });
      const data = (await response.json()) as {
        ok?: boolean;
        requestId?: string;
        emailSent?: boolean;
        error?: string;
      };
      if (!response.ok || !data.requestId) {
        setError(data.error ?? 'Could not submit your request. Please check your details.');
        return;
      }
      setSubmitted({
        requestId: data.requestId,
        name: name.trim(),
        contact: contact.trim(),
        fragranceName: fragranceName.trim(),
        sizeOption,
        quantity,
        notes: notes.trim(),
        emailSent: Boolean(data.emailSent),
      });
      setName('');
      setContact('');
      setFragranceName('');
      setSelectedCatalogId(undefined);
      setSizeOption(SIZE_OPTIONS[0]);
      setQuantity(1);
      setNotes('');
    } catch {
      setError('Network error while sending your request. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleUpdateStatus = async (
    requestId: string,
    status: PreLaunchRequestRecord['status'],
  ) => {
    if (!ownerToken) return;
    setUpdatingRequestId(requestId);
    try {
      const response = await fetch(`/api/owner/requests/${encodeURIComponent(requestId)}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${ownerToken}`,
        },
        body: JSON.stringify({ status }),
      });
      if (!response.ok) return;
      const data = (await response.json()) as { request?: PreLaunchRequestRecord };
      if (data.request) {
        setOwnerRequests((prev) =>
          prev.map((item) => (item.requestId === requestId ? data.request! : item)),
        );
      }
    } finally {
      setUpdatingRequestId(null);
    }
  };

  const mailtoHref = submitted
    ? `mailto:${NOTIFY_EMAIL}?subject=${encodeURIComponent(
        `Pre-Launch Request (${submitted.requestId}): ${submitted.fragranceName}`,
      )}&body=${encodeURIComponent(
        [
          `Request ID: ${submitted.requestId}`,
          `Name: ${submitted.name}`,
          `Contact: ${submitted.contact}`,
          `Fragrance: ${submitted.fragranceName}`,
          `Size / Format: ${submitted.sizeOption}`,
          `Quantity: ${submitted.quantity}`,
          submitted.notes ? `Notes: ${submitted.notes}` : '',
        ]
          .filter(Boolean)
          .join('\n'),
      )}`
    : '';

  return (
    <section
      id="request-before-launch"
      className="mx-auto max-w-[1440px] px-5 py-14 sm:px-10 sm:py-20"
    >
      <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-16">
        {/* Left editorial column */}
        <div className="lg:col-span-5">
          <p className="text-[11px] font-medium tracking-[0.2em] text-[#C9AB7A] uppercase">
            Before Launch
          </p>
          <h1 className="mt-3 font-serif text-4xl leading-[1.08] font-normal text-[#F5EFE6] sm:text-5xl">
            Request your bottle before we open.
          </h1>
          <p className="mt-5 max-w-md text-sm leading-relaxed text-[#B8AC9E]">
            Tell us which cologne or sample pack you want before Cologne Row goes live.
            We’ll buy and set it aside ahead of launch so it’s ready for you on day one.
          </p>

          <ol className="mt-10 space-y-6 border-t border-[#2A221B] pt-8">
            <li className="flex gap-4">
              <span className="font-serif text-xl text-[#C9AB7A]">01</span>
              <div>
                <p className="text-sm font-medium text-[#F5EFE6]">Submit your request</p>
                <p className="mt-0.5 text-xs leading-relaxed text-[#A69A8C]">
                  Pick a scent from our catalog or type any fragrance you want us to bring in.
                </p>
              </div>
            </li>
            <li className="flex gap-4">
              <span className="font-serif text-xl text-[#C9AB7A]">02</span>
              <div>
                <p className="text-sm font-medium text-[#F5EFE6]">We source it early</p>
                <p className="mt-0.5 text-xs leading-relaxed text-[#A69A8C]">
                  No payment is taken today—we order requested bottles before launch day.
                </p>
              </div>
            </li>
            <li className="flex gap-4">
              <span className="font-serif text-xl text-[#C9AB7A]">03</span>
              <div>
                <p className="text-sm font-medium text-[#F5EFE6]">Ready when we launch</p>
                <p className="mt-0.5 text-xs leading-relaxed text-[#A69A8C]">
                  We’ll email or text you as soon as your bottle is in hand and ready for pickup or shipping.
                </p>
              </div>
            </li>
          </ol>
        </div>

        {/* Right form / confirmation panel */}
        <div className="lg:col-span-7">
          <div className="border border-[#2E251D] bg-[#161310] p-6 sm:p-10">
            {submitted ? (
              <div className="space-y-6">
                <div className="flex items-start gap-3">
                  <CheckCircle2 className="mt-0.5 h-6 w-6 shrink-0 text-[#C9AB7A]" strokeWidth={1.6} />
                  <div>
                    <p className="text-[11px] font-medium tracking-[0.16em] text-[#C9AB7A] uppercase">
                      Request Saved · {submitted.requestId}
                    </p>
                    <h2 className="mt-1 font-serif text-3xl font-normal text-[#F5EFE6]">
                      You’re on the pre-launch list.
                    </h2>
                    <p className="mt-2 text-sm leading-relaxed text-[#B8AC9E]">
                      {submitted.emailSent
                        ? 'Your request was emailed straight to Cologne Row. We’ll reach out when your fragrance is ready before launch.'
                        : 'Your request is saved in our pre-launch queue. Click below if you’d also like to send a direct copy from your email app.'}
                    </p>
                  </div>
                </div>

                <dl className="divide-y divide-[#261F18] border-y border-[#261F18] text-sm">
                  <div className="flex justify-between gap-4 py-3">
                    <dt className="text-[#9E9285]">Fragrance</dt>
                    <dd className="text-right font-medium text-[#F5EFE6]">{submitted.fragranceName}</dd>
                  </div>
                  <div className="flex justify-between gap-4 py-3">
                    <dt className="text-[#9E9285]">Format</dt>
                    <dd className="text-right text-[#EDE6DB]">
                      {submitted.sizeOption} × {submitted.quantity}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-4 py-3">
                    <dt className="text-[#9E9285]">Contact</dt>
                    <dd className="text-right text-[#EDE6DB]">{submitted.contact}</dd>
                  </div>
                  {submitted.notes && (
                    <div className="flex justify-between gap-4 py-3">
                      <dt className="text-[#9E9285]">Notes</dt>
                      <dd className="max-w-xs text-right text-[#EDE6DB]">{submitted.notes}</dd>
                    </div>
                  )}
                </dl>

                <div className="flex flex-wrap gap-3">
                  {!submitted.emailSent && (
                    <a
                      href={mailtoHref}
                      className="inline-flex items-center gap-2 bg-[#C9AB7A] px-5 py-3 text-sm font-medium text-[#120F0C] transition-colors hover:bg-[#DEC295]"
                    >
                      <Mail className="h-4 w-4" strokeWidth={1.7} />
                      <span>Send copy via email</span>
                    </a>
                  )}
                  <button
                    type="button"
                    onClick={() => setSubmitted(null)}
                    className="border border-[#44382B] px-5 py-3 text-sm font-medium text-[#F5EFE6] transition-colors hover:border-[#C9AB7A] hover:text-[#C9AB7A]"
                  >
                    Request another fragrance
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-5">
                <div>
                  <h2 className="font-serif text-2xl font-normal text-[#F5EFE6] sm:text-3xl">
                    Pre-Launch Request Form
                  </h2>
                  <p className="mt-1 text-xs text-[#9E9285]">
                    Open now before the store launches — no payment required today.
                  </p>
                </div>

                {/* Fragrance input with catalog suggestions */}
                <div className="relative">
                  <label
                    htmlFor="req-fragrance"
                    className="mb-1.5 block text-[11px] font-medium tracking-[0.14em] text-[#C9AB7A] uppercase"
                  >
                    Fragrance you want
                  </label>
                  <div className="relative">
                    <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#7D7266]" />
                    <input
                      id="req-fragrance"
                      type="text"
                      required
                      maxLength={140}
                      value={fragranceName}
                      onFocus={() => setShowSuggestions(true)}
                      onBlur={() => window.setTimeout(() => setShowSuggestions(false), 150)}
                      onChange={(e) => {
                        setFragranceName(e.target.value);
                        setSelectedCatalogId(undefined);
                        setShowSuggestions(true);
                      }}
                      placeholder="Search our catalog or type any cologne..."
                      className="w-full border border-[#3B3128] bg-[#100D0B] py-3 pr-4 pl-10 text-sm text-[#F5EFE6] placeholder-[#6E6358] focus:border-[#C9AB7A] focus:outline-none"
                    />
                  </div>
                  {showSuggestions && suggestions.length > 0 && (
                    <ul className="absolute z-20 mt-1 max-h-56 w-full overflow-y-auto border border-[#3B3128] bg-[#14110E] shadow-2xl">
                      {suggestions.map((item) => (
                        <li key={item.id}>
                          <button
                            type="button"
                            onMouseDown={(e) => {
                              e.preventDefault();
                              setFragranceName(item.fullName);
                              setSelectedCatalogId(item.id);
                              setShowSuggestions(false);
                            }}
                            className="flex w-full items-center justify-between gap-3 px-4 py-2.5 text-left text-xs transition-colors hover:bg-[#231D17]"
                          >
                            <span className="truncate font-medium text-[#F5EFE6]">
                              {item.fullName}
                            </span>
                            <span className="shrink-0 text-[#9E9285]">
                              {item.sizeLabel} · ${item.price}
                            </span>
                          </button>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                  <div className="sm:col-span-2">
                    <label
                      htmlFor="req-size"
                      className="mb-1.5 block text-[11px] font-medium tracking-[0.14em] text-[#A69A8C] uppercase"
                    >
                      Size / Format
                    </label>
                    <select
                      id="req-size"
                      value={sizeOption}
                      onChange={(e) => setSizeOption(e.target.value)}
                      className="w-full border border-[#3B3128] bg-[#100D0B] px-3.5 py-3 text-sm text-[#F5EFE6] focus:border-[#C9AB7A] focus:outline-none"
                    >
                      {SIZE_OPTIONS.map((opt) => (
                        <option key={opt} value={opt}>
                          {opt}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor="req-qty"
                      className="mb-1.5 block text-[11px] font-medium tracking-[0.14em] text-[#A69A8C] uppercase"
                    >
                      Quantity
                    </label>
                    <input
                      id="req-qty"
                      type="number"
                      min={1}
                      max={10}
                      value={quantity}
                      onChange={(e) =>
                        setQuantity(Math.max(1, Math.min(10, Number(e.target.value) || 1)))
                      }
                      className="w-full border border-[#3B3128] bg-[#100D0B] px-3.5 py-3 text-sm tabular-nums text-[#F5EFE6] focus:border-[#C9AB7A] focus:outline-none"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="req-name"
                      className="mb-1.5 block text-[11px] font-medium tracking-[0.14em] text-[#A69A8C] uppercase"
                    >
                      Your name
                    </label>
                    <input
                      id="req-name"
                      type="text"
                      required
                      maxLength={80}
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="First & last name"
                      className="w-full border border-[#3B3128] bg-[#100D0B] px-3.5 py-3 text-sm text-[#F5EFE6] placeholder-[#6E6358] focus:border-[#C9AB7A] focus:outline-none"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="req-contact"
                      className="mb-1.5 block text-[11px] font-medium tracking-[0.14em] text-[#A69A8C] uppercase"
                    >
                      Email or phone
                    </label>
                    <input
                      id="req-contact"
                      type="text"
                      required
                      maxLength={140}
                      value={contact}
                      onChange={(e) => setContact(e.target.value)}
                      placeholder="you@email.com or (555) 123-4567"
                      className="w-full border border-[#3B3128] bg-[#100D0B] px-3.5 py-3 text-sm text-[#F5EFE6] placeholder-[#6E6358] focus:border-[#C9AB7A] focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="req-notes"
                    className="mb-1.5 block text-[11px] font-medium tracking-[0.14em] text-[#A69A8C] uppercase"
                  >
                    Notes <span className="text-[#6E6358]">(optional)</span>
                  </label>
                  <textarea
                    id="req-notes"
                    rows={3}
                    maxLength={500}
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Preferred concentration, extra sample picks, or when you need it..."
                    className="w-full resize-none border border-[#3B3128] bg-[#100D0B] px-3.5 py-3 text-sm text-[#F5EFE6] placeholder-[#6E6358] focus:border-[#C9AB7A] focus:outline-none"
                  />
                </div>

                {error && (
                  <p className="border border-[#6D2E2E] bg-[#241313] px-3.5 py-2.5 text-xs text-[#FF8C8C]">
                    {error}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex w-full items-center justify-center gap-2 bg-[#F5EFE6] px-6 py-3.5 text-sm font-medium text-[#120F0C] transition-colors hover:bg-[#C9AB7A] disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <Send className="h-4 w-4" strokeWidth={1.7} />
                  <span>{submitting ? 'Sending request…' : 'Send pre-launch request'}</span>
                </button>
              </form>
            )}
          </div>
        </div>
      </div>

      {/* Owner-only saved requests inbox */}
      {ownerToken && (
        <div className="mt-14 border-t border-[#2A221B] pt-10">
          <div className="flex items-center gap-2.5">
            <PackageCheck className="h-5 w-5 text-[#C9AB7A]" strokeWidth={1.6} />
            <h2 className="font-serif text-2xl font-normal text-[#F5EFE6]">
              Owner Request List ({ownerRequests.length})
            </h2>
          </div>

          {loadingOwnerRequests ? (
            <p className="mt-4 text-sm text-[#9E9285]">Loading requests…</p>
          ) : ownerRequests.length === 0 ? (
            <p className="mt-4 text-sm text-[#9E9285]">No pre-launch requests yet.</p>
          ) : (
            <div className="mt-5 overflow-x-auto border border-[#2A221B]">
              <table className="w-full min-w-[680px] text-left text-xs">
                <thead className="border-b border-[#2A221B] bg-[#171310] text-[10.5px] tracking-[0.14em] text-[#C9AB7A] uppercase">
                  <tr>
                    <th className="px-4 py-3 font-medium">ID</th>
                    <th className="px-4 py-3 font-medium">Fragrance</th>
                    <th className="px-4 py-3 font-medium">Format</th>
                    <th className="px-4 py-3 font-medium">Customer</th>
                    <th className="px-4 py-3 font-medium">Notes</th>
                    <th className="px-4 py-3 font-medium">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#241D17] bg-[#120F0C]">
                  {ownerRequests.map((req) => (
                    <tr key={req.requestId}>
                      <td className="px-4 py-3 font-medium tabular-nums text-[#C9AB7A]">
                        {req.requestId}
                      </td>
                      <td className="px-4 py-3 text-[#F5EFE6]">{req.fragranceName}</td>
                      <td className="px-4 py-3 text-[#B8AC9E]">
                        {req.sizeOption} × {req.quantity}
                      </td>
                      <td className="px-4 py-3 text-[#D4CBBF]">
                        <div>{req.name}</div>
                        <div className="text-[#8E8275]">{req.contact}</div>
                      </td>
                      <td className="max-w-[200px] px-4 py-3 text-[#A69A8C]">
                        {req.notes || '—'}
                      </td>
                      <td className="px-4 py-3">
                        <select
                          disabled={updatingRequestId === req.requestId}
                          value={req.status}
                          onChange={(e) =>
                            handleUpdateStatus(
                              req.requestId,
                              e.target.value as PreLaunchRequestRecord['status'],
                            )
                          }
                          className="border border-[#3B3128] bg-[#171310] px-2.5 py-1 text-xs text-[#F5EFE6] focus:border-[#C9AB7A] focus:outline-none"
                        >
                          <option value="pending">Pending</option>
                          <option value="ordered">Ordered</option>
                          <option value="ready">Ready</option>
                        </select>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </section>
  );
}
