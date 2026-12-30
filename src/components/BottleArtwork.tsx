import { useState } from 'react';
import type { FragranceItem } from '../data/catalog';

interface BottleArtworkProps {
  item: FragranceItem;
  className?: string;
}

export function BottleArtwork({ item, className = '' }: BottleArtworkProps) {
  const [imgFailed, setImgFailed] = useState(false);

  if (!imgFailed) {
    return (
      <div className={`flex h-full w-full items-center justify-center overflow-hidden p-5 sm:p-6 ${className}`}>
        <img
          src={item.imageUrl}
          alt={item.fullName}
          referrerPolicy="no-referrer"
          loading="lazy"
          onError={() => setImgFailed(true)}
          className={`h-full w-full object-contain mix-blend-multiply transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.035] ${
            item.imageFitClass ?? 'object-center'
          }`}
        />
      </div>
    );
  }

  return (
    <div className={`flex h-full w-full flex-col items-center justify-center p-6 text-center ${className}`}>
      <span className="font-serif text-2xl text-[#231B15]">{item.name}</span>
      <span className="mt-1 text-xs text-[#6E6358]">{item.house}</span>
    </div>
  );
}
