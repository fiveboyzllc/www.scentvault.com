import { useEffect, useRef } from 'react';

interface EntranceIntroProps {
  onRevealStart?: () => void;
  onComplete: () => void;
}

const REVEAL_SIGNAL_MS = 2620;
const INTRO_DURATION_MS = 3500;

export function EntranceIntro({ onRevealStart, onComplete }: EntranceIntroProps) {
  const doneRef = useRef(false);
  const onRevealRef = useRef(onRevealStart);
  const onCompleteRef = useRef(onComplete);
  onRevealRef.current = onRevealStart;
  onCompleteRef.current = onComplete;

  useEffect(() => {
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const finish = () => {
      if (doneRef.current) return;
      doneRef.current = true;
      document.body.style.overflow = prevOverflow;
      onRevealRef.current?.();
      onCompleteRef.current();
    };

    const revealTimer = window.setTimeout(() => {
      onRevealRef.current?.();
    }, REVEAL_SIGNAL_MS);
    const endTimer = window.setTimeout(finish, INTRO_DURATION_MS);

    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' || e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        finish();
      }
    };
    window.addEventListener('keydown', handleKey);

    return () => {
      window.clearTimeout(revealTimer);
      window.clearTimeout(endTimer);
      window.removeEventListener('keydown', handleKey);
      document.body.style.overflow = prevOverflow;
    };
  }, []);

  const handleSkip = () => {
    if (doneRef.current) return;
    doneRef.current = true;
    document.body.style.overflow = '';
    onRevealRef.current?.();
    onCompleteRef.current();
  };

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center overflow-hidden"
      role="presentation"
      aria-hidden="true"
    >
      {/* Full-bleed dark studio stage centered on the dark green-blue Jean Paul bottle */}
      <div className="intro-backdrop-fade absolute inset-0 bg-black">
        <div className="intro-camera-push relative h-full w-full">
          <img
            src="/images/intro_jpg_le_beau.jpg"
            alt=""
            draggable={false}
            className="h-full w-full object-cover object-center"
          />
        </div>

        {/* Soft vignette keeping focus on the bottle center */}
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_46%,transparent_22%,rgba(0,0,0,0.72)_92%)]" />
      </div>

      {/* Pitch-black tunnel layer: hits 100% black as the camera dives into the bottle front, then fades into Hero */}
      <div className="intro-blackout pointer-events-none absolute inset-0 bg-black" />

      {/* Quiet skip button */}
      <button
        type="button"
        onClick={handleSkip}
        className="pointer-events-auto absolute right-6 bottom-6 z-10 border border-[#C9AB7A]/30 bg-black/45 px-4 py-1.5 text-[10.5px] font-medium tracking-[0.2em] text-[#DFD3C1]/85 uppercase backdrop-blur-sm transition-colors hover:border-[#C9AB7A] hover:text-[#F5EFE6] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C9AB7A]"
      >
        Skip
      </button>
    </div>
  );
}
