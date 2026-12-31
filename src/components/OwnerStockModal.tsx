import { useEffect, useState, type FormEvent } from 'react';
import { Eye, EyeOff, Lock, X } from 'lucide-react';

interface OwnerStockModalProps {
  open: boolean;
  onClose: () => void;
  onUnlocked: (token: string) => void;
}

type StatusState =
  | { phase: 'loading' }
  | { phase: 'error'; message: string }
  | { phase: 'ready'; needsSetup: boolean; usingEnvPasscode: boolean };

export function OwnerStockModal({ open, onClose, onUnlocked }: OwnerStockModalProps) {
  const [status, setStatus] = useState<StatusState>({ phase: 'loading' });
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    let cancelled = false;
    setStatus({ phase: 'loading' });
    setPassword('');
    setConfirmPassword('');
    setShowPassword(false);
    setFormError(null);

    fetch('/api/owner/status', { cache: 'no-store' })
      .then((res) => (res.ok ? res.json() : Promise.reject(new Error('Status check failed'))))
      .then((data: { configured?: boolean; claimed?: boolean }) => {
        if (cancelled) return;
        const usingEnvPasscode = Boolean(data.configured);
        const claimed = Boolean(data.claimed);
        setStatus({
          phase: 'ready',
          needsSetup: !usingEnvPasscode && !claimed,
          usingEnvPasscode,
        });
      })
      .catch(() => {
        if (cancelled) return;
        setStatus({
          phase: 'error',
          message: 'Could not reach the store server. Please try again.',
        });
      });

    return () => {
      cancelled = true;
    };
  }, [open]);

  if (!open) return null;

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (status.phase !== 'ready' || submitting) return;
    setFormError(null);

    if (status.needsSetup) {
      if (password.length < 8) {
        setFormError('Choose a password that is at least 8 characters long.');
        return;
      }
      if (password !== confirmPassword) {
        setFormError('Passwords do not match.');
        return;
      }
    } else if (!password.trim()) {
      setFormError('Enter your owner password.');
      return;
    }

    setSubmitting(true);
    try {
      const endpoint = status.needsSetup ? '/api/owner/setup' : '/api/owner/login';
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password }),
      });
      const data = (await response.json().catch(() => ({}))) as {
        token?: string;
        error?: string;
      };
      if (!response.ok || typeof data.token !== 'string') {
        setFormError(data.error || 'Could not unlock stock controls. Please try again.');
        setSubmitting(false);
        return;
      }

      setPassword('');
      setConfirmPassword('');
      onUnlocked(data.token);
    } catch {
      setFormError('Network error. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 px-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="owner-stock-title"
    >
      <div className="relative w-full max-w-md border border-[#3E3226] bg-[#14110E] p-7 text-[#F5EFE6] shadow-2xl sm:p-8">
        <button
          type="button"
          onClick={onClose}
          aria-label="Back to store"
          className="absolute top-4 right-4 p-1.5 text-[#A69A8C] transition-colors hover:text-[#F5EFE6]"
        >
          <X className="h-4 w-4" />
        </button>

        <div className="flex items-center gap-2.5 text-[#C9AB7A]">
          <Lock className="h-4 w-4" strokeWidth={1.6} />
          <span className="text-[11px] font-medium tracking-[0.16em] uppercase">
            Private Owner Access
          </span>
        </div>

        <h2
          id="owner-stock-title"
          className="mt-3 font-serif text-3xl font-normal text-[#F5EFE6]"
        >
          {status.phase === 'ready' && status.needsSetup
            ? 'Set Owner Password'
            : 'Unlock Stock Controls'}
        </h2>

        <p className="mt-2 text-xs leading-relaxed text-[#A69A8C]">
          {status.phase === 'ready' && status.needsSetup
            ? 'Create your private password to unlock add/remove stock buttons directly on each bottle card. No shoppers see this page or any owner icon.'
            : 'Enter your private password to adjust bottle stock counts. Controls stay locked for all shoppers and reset whenever you refresh or lock.'}
        </p>

        {status.phase === 'loading' && (
          <p className="mt-6 text-xs text-[#A69A8C]">Checking owner access...</p>
        )}

        {status.phase === 'error' && (
          <div className="mt-6 space-y-4">
            <p className="text-xs text-[#FF6B6B]">{status.message}</p>
            <button
              type="button"
              onClick={onClose}
              className="w-full border border-[#3E3226] py-2.5 text-xs font-medium text-[#F5EFE6] transition-colors hover:border-[#C9AB7A]"
            >
              Back to store
            </button>
          </div>
        )}

        {status.phase === 'ready' && (
          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div>
              <label
                htmlFor="owner-password-input"
                className="block text-[11px] font-medium tracking-[0.08em] text-[#C9AB7A] uppercase"
              >
                {status.needsSetup ? 'New owner password' : 'Owner password'}
              </label>
              <div className="relative mt-1.5">
                <input
                  id="owner-password-input"
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  autoComplete={status.needsSetup ? 'new-password' : 'current-password'}
                  autoFocus
                  placeholder={status.needsSetup ? 'Minimum 8 characters' : 'Enter your password'}
                  className="w-full border border-[#3E3226] bg-[#0E0C0A] py-2.5 pr-10 pl-3 text-sm text-[#F5EFE6] placeholder-[#6B6156] focus:border-[#C9AB7A] focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute top-1/2 right-2.5 -translate-y-1/2 text-[#8C8175] transition-colors hover:text-[#F5EFE6]"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            {status.needsSetup && (
              <div>
                <label
                  htmlFor="owner-password-confirm"
                  className="block text-[11px] font-medium tracking-[0.08em] text-[#C9AB7A] uppercase"
                >
                  Confirm password
                </label>
                <input
                  id="owner-password-confirm"
                  type={showPassword ? 'text' : 'password'}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  autoComplete="new-password"
                  placeholder="Re-enter password"
                  className="mt-1.5 w-full border border-[#3E3226] bg-[#0E0C0A] px-3 py-2.5 text-sm text-[#F5EFE6] placeholder-[#6B6156] focus:border-[#C9AB7A] focus:outline-none"
                />
              </div>
            )}

            {formError && (
              <p role="alert" className="text-xs font-medium text-[#FF6B6B]">
                {formError}
              </p>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full bg-[#C9AB7A] py-2.5 text-xs font-semibold tracking-[0.08em] text-[#120F0C] uppercase transition-colors hover:bg-[#D8BC8E] disabled:opacity-50"
            >
              {submitting
                ? 'Verifying...'
                : status.needsSetup
                  ? 'Save password & edit stock'
                  : 'Unlock stock editor'}
            </button>

            <button
              type="button"
              onClick={onClose}
              className="w-full py-1.5 text-xs text-[#A69A8C] transition-colors hover:text-[#F5EFE6]"
            >
              Cancel and return to store
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
