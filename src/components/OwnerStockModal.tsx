import { useEffect, useState, type FormEvent } from 'react';
import { Eye, EyeOff, Lock, X } from 'lucide-react';

interface OwnerStockModalProps {
  open: boolean;
  onClose: () => void;
  onUnlocked: (token: string) => void;
}

export function OwnerStockModal({ open, onClose, onUnlocked }: OwnerStockModalProps) {
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    setPassword('');
    setShowPassword(false);
    setFormError(null);
  }, [open]);

  if (!open) return null;

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    setFormError(null);

    if (!password) {
      setFormError('Enter your owner password.');
      return;
    }

    setSubmitting(true);
    try {
      const response = await fetch('/api/owner/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password }),
      });
      const data = (await response.json().catch(() => ({}))) as {
        token?: string;
        error?: string;
      };
      if (!response.ok || typeof data.token !== 'string') {
        setFormError(data.error || 'Incorrect owner password.');
        return;
      }

      setPassword('');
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
          Owner Sign In
        </h2>

        <p className="mt-2 text-xs leading-relaxed text-[#A69A8C]">
          Enter your private password to unlock stock controls, sourcing, and pre-launch requests.
        </p>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label
              htmlFor="owner-password-input"
              className="block text-[11px] font-medium tracking-[0.08em] text-[#C9AB7A] uppercase"
            >
              Owner password
            </label>
            <div className="relative mt-1.5">
              <input
                id="owner-password-input"
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete="current-password"
                autoFocus
                placeholder="Enter your password"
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
            {submitting ? 'Verifying...' : 'Unlock owner controls'}
          </button>

          <button
            type="button"
            onClick={onClose}
            className="w-full py-1.5 text-xs text-[#A69A8C] transition-colors hover:text-[#F5EFE6]"
          >
            Cancel and return to store
          </button>
        </form>
      </div>
    </div>
  );
}
