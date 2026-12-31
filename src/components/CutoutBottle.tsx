import { useEffect, useState } from 'react';

// In-memory cache so each bottle is only cut out once per session
const cutoutCache = new Map<string, string>();
const inflightCache = new Map<string, Promise<string | null>>();

function colorDistSq(
  r1: number,
  g1: number,
  b1: number,
  r2: number,
  g2: number,
  b2: number,
): number {
  const dr = r1 - r2;
  const dg = g1 - g2;
  const db = b1 - b2;
  return dr * dr + dg * dg + db * db;
}

/**
 * Flood-fills the background from all four image borders, removes white/studio
 * backdrop pixels while keeping interior white bottle labels & reflections intact,
 * applies soft edge feathering, and trims empty transparent margins.
 */
async function processCutout(src: string): Promise<string | null> {
  if (cutoutCache.has(src)) return cutoutCache.get(src)!;
  if (inflightCache.has(src)) return inflightCache.get(src)!;

  const promise = new Promise<string | null>((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';

    img.onload = () => {
      try {
        const maxDim = 520;
        const scale = Math.min(1, maxDim / Math.max(img.naturalWidth || 1, img.naturalHeight || 1));
        const w = Math.max(1, Math.round(img.naturalWidth * scale));
        const h = Math.max(1, Math.round(img.naturalHeight * scale));

        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d', { willReadFrequently: true });
        if (!ctx) {
          resolve(null);
          return;
        }

        ctx.drawImage(img, 0, 0, w, h);
        const imageData = ctx.getImageData(0, 0, w, h);
        const data = imageData.data;

        // Check whether corners are already transparent
        const samplePts = [
          [0, 0],
          [w - 1, 0],
          [0, h - 1],
          [w - 1, h - 1],
          [Math.floor(w / 2), 0],
          [Math.floor(w / 2), h - 1],
        ];
        let transparentBorderCount = 0;
        let bgR = 0;
        let bgG = 0;
        let bgB = 0;
        let opaqueSamples = 0;

        for (const [sx, sy] of samplePts) {
          const i = (sy * w + sx) * 4;
          if (data[i + 3] < 40) {
            transparentBorderCount += 1;
          } else {
            bgR += data[i];
            bgG += data[i + 1];
            bgB += data[i + 2];
            opaqueSamples += 1;
          }
        }

        const alreadyTransparent = transparentBorderCount >= 4;

        if (!alreadyTransparent && opaqueSamples > 0) {
          bgR /= opaqueSamples;
          bgG /= opaqueSamples;
          bgB /= opaqueSamples;

          const bgLuma = 0.299 * bgR + 0.587 * bgG + 0.114 * bgB;
          // Only strip solid light/uniform studio backgrounds (prevents eating lifestyle photos)
          const isLightBg = bgLuma >= 185;
          const strictTolSq = isLightBg ? 38 * 38 : 28 * 28;
          const softTolSq = isLightBg ? 64 * 64 : 46 * 46;

          const total = w * h;
          const visited = new Uint8Array(total);
          const removed = new Uint8Array(total);
          const queue = new Int32Array(total);
          let head = 0;
          let tail = 0;

          const trySeed = (x: number, y: number) => {
            const p = y * w + x;
            if (visited[p]) return;
            const i = p * 4;
            const a = data[i + 3];
            if (a < 25) {
              visited[p] = 1;
              removed[p] = 1;
              queue[tail++] = p;
              return;
            }
            const r = data[i];
            const g = data[i + 1];
            const b = data[i + 2];
            const dSq = colorDistSq(r, g, b, bgR, bgG, bgB);
            const luma = 0.299 * r + 0.587 * g + 0.114 * b;
            // Neutral near-white studio sweeps/shadows
            const maxC = Math.max(r, g, b);
            const minC = Math.min(r, g, b);
            const sat = maxC - minC;
            if (dSq <= strictTolSq || (isLightBg && luma >= 232 && sat <= 18)) {
              visited[p] = 1;
              removed[p] = 1;
              queue[tail++] = p;
            }
          };

          for (let x = 0; x < w; x += 1) {
            trySeed(x, 0);
            trySeed(x, h - 1);
          }
          for (let y = 0; y < h; y += 1) {
            trySeed(0, y);
            trySeed(w - 1, y);
          }

          // BFS inward from image borders
          while (head < tail) {
            const p = queue[head++];
            const x = p % w;
            const y = (p - x) / w;

            const neighbors = [
              x > 0 ? p - 1 : -1,
              x < w - 1 ? p + 1 : -1,
              y > 0 ? p - w : -1,
              y < h - 1 ? p + w : -1,
            ];

            for (const np of neighbors) {
              if (np < 0 || visited[np]) continue;
              visited[np] = 1;
              const i = np * 4;
              const a = data[i + 3];
              if (a < 25) {
                removed[np] = 1;
                queue[tail++] = np;
                continue;
              }
              const r = data[i];
              const g = data[i + 1];
              const b = data[i + 2];
              const dSq = colorDistSq(r, g, b, bgR, bgG, bgB);
              const luma = 0.299 * r + 0.587 * g + 0.114 * b;
              const sat = Math.max(r, g, b) - Math.min(r, g, b);

              if (dSq <= strictTolSq || (isLightBg && luma >= 230 && sat <= 20)) {
                removed[np] = 1;
                queue[tail++] = np;
              }
            }
          }

          // Apply transparency + subtle soft anti-halo feathering on immediate neighbors
          for (let y = 0; y < h; y += 1) {
            for (let x = 0; x < w; x += 1) {
              const p = y * w + x;
              const i = p * 4;
              if (removed[p]) {
                data[i + 3] = 0;
              } else {
                // If touching a removed pixel and close in color to the background, soften edge alpha
                const touchesBg =
                  (x > 0 && removed[p - 1]) ||
                  (x < w - 1 && removed[p + 1]) ||
                  (y > 0 && removed[p - w]) ||
                  (y < h - 1 && removed[p + w]);
                if (touchesBg) {
                  const r = data[i];
                  const g = data[i + 1];
                  const b = data[i + 2];
                  const dSq = colorDistSq(r, g, b, bgR, bgG, bgB);
                  const sat = Math.max(r, g, b) - Math.min(r, g, b);
                  if (dSq <= softTolSq || (isLightBg && sat <= 24 && r + g + b > 610)) {
                    const ratio = Math.min(1, Math.max(0, (Math.sqrt(dSq) - 24) / 48));
                    data[i + 3] = Math.round(data[i + 3] * ratio * 0.65);
                  } else {
                    data[i + 3] = Math.round(data[i + 3] * 0.9);
                  }
                }
              }
            }
          }

          ctx.putImageData(imageData, 0, 0);
        }

        // Auto-crop transparent margins around the bottle silhouette
        let minX = w;
        let minY = h;
        let maxX = 0;
        let maxY = 0;
        let foundOpaque = false;

        for (let y = 0; y < h; y += 1) {
          for (let x = 0; x < w; x += 1) {
            const a = data[(y * w + x) * 4 + 3];
            if (a > 24) {
              foundOpaque = true;
              if (x < minX) minX = x;
              if (x > maxX) maxX = x;
              if (y < minY) minY = y;
              if (y > maxY) maxY = y;
            }
          }
        }

        if (!foundOpaque) {
          resolve(null);
          return;
        }

        const pad = 4;
        minX = Math.max(0, minX - pad);
        minY = Math.max(0, minY - pad);
        maxX = Math.min(w - 1, maxX + pad);
        maxY = Math.min(h - 1, maxY + pad);

        const cw = Math.max(1, maxX - minX + 1);
        const ch = Math.max(1, maxY - minY + 1);

        const out = document.createElement('canvas');
        out.width = cw;
        out.height = ch;
        const outCtx = out.getContext('2d');
        if (!outCtx) {
          resolve(null);
          return;
        }
        outCtx.drawImage(canvas, minX, minY, cw, ch, 0, 0, cw, ch);

        const resultUrl = out.toDataURL('image/png');
        cutoutCache.set(src, resultUrl);
        resolve(resultUrl);
      } catch {
        resolve(null);
      }
    };

    img.onerror = () => resolve(null);
    img.src = src;
  });

  inflightCache.set(src, promise);
  promise.finally(() => inflightCache.delete(src));
  return promise;
}

interface CutoutBottleProps {
  src: string;
  alt: string;
  className?: string;
}

/**
 * Renders a fragrance bottle with its white studio background automatically
 * stripped out cleanly (border flood-fill + edge feathering + auto-crop) so
 * only the bottle itself appears against any scene or dark studio backdrop.
 */
export function CutoutBottle({ src, alt, className = '' }: CutoutBottleProps) {
  const [cutoutSrc, setCutoutSrc] = useState<string | null>(() => cutoutCache.get(src) ?? null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let cancelled = false;
    setFailed(false);

    if (cutoutCache.has(src)) {
      setCutoutSrc(cutoutCache.get(src)!);
      return;
    }

    setCutoutSrc(null);
    processCutout(src).then((result) => {
      if (cancelled) return;
      if (result) {
        setCutoutSrc(result);
      } else {
        setFailed(true);
      }
    });

    return () => {
      cancelled = true;
    };
  }, [src]);

  const activeSrc = cutoutSrc ?? (failed ? src : null);

  if (!activeSrc) {
    return (
      <div
        aria-hidden="true"
        className={`flex items-center justify-center opacity-0 ${className}`}
      />
    );
  }

  return (
    <img
      src={activeSrc}
      alt={alt}
      draggable={false}
      onError={() => {
        if (activeSrc !== src) setFailed(true);
      }}
      className={className}
    />
  );
}
