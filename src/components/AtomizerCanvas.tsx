import { forwardRef, useEffect, useImperativeHandle, useRef } from 'react';
import type { AtomizerProfile } from '../data/atomizers';

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  growRate: number;
  age: number;
  maxAge: number;
  alpha: number;
  kind: 'vapor' | 'droplet';
  phase: number;
  tint: string;
}

interface CoreJet {
  length: number;
  spread: number;
  age: number;
  maxAge: number;
  tint: string;
  doubleSpurt: boolean;
}

export interface AtomizerCanvasHandle {
  fireBurst: (profile: AtomizerProfile, originX: number, originY: number, scale?: number) => void;
  clear: () => void;
}

function hexToRgb(hex: string): [number, number, number] {
  const clean = hex.replace('#', '');
  if (clean.length !== 6) return [242, 234, 220];
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  if (Number.isNaN(r) || Number.isNaN(g) || Number.isNaN(b)) return [242, 234, 220];
  // Gently lift dark colors so mist remains luminous inside the dark studio spotlight
  return [
    Math.min(255, Math.round(r * 0.55 + 240 * 0.45)),
    Math.min(255, Math.round(g * 0.55 + 234 * 0.45)),
    Math.min(255, Math.round(b * 0.55 + 224 * 0.45)),
  ];
}

export const AtomizerCanvas = forwardRef<
  AtomizerCanvasHandle,
  {
    activeProfile: AtomizerProfile;
    originXFrac: number;
    originYFrac: number;
  }
>(function AtomizerCanvas({ activeProfile, originXFrac, originYFrac }, ref) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const particlesRef = useRef<Particle[]>([]);
  const jetsRef = useRef<CoreJet[]>([]);
  const profileRef = useRef<AtomizerProfile>(activeProfile);
  const originRef = useRef({ xFrac: originXFrac, yFrac: originYFrac });

  profileRef.current = activeProfile;
  originRef.current = { xFrac: originXFrac, yFrac: originYFrac };

  useImperativeHandle(ref, () => ({
    fireBurst(profile, originX, originY, scale = 1) {
      const p = profile.physics;
      const [rr, gg, bb] = hexToRgb(profile.mistTint);
      const tint = `${rr}, ${gg}, ${bb}`;
      const halfSpread = p.spreadRad / 2;

      const spawnBatch = (delayOffset: number, mult: number) => {
        // Core wet liquid jet streak (visible for focused squirts & splatty pumps)
        if (p.coreJetLength > 0) {
          jetsRef.current.push({
            length: p.coreJetLength * (0.9 + Math.random() * 0.25),
            spread: p.spreadRad,
            age: -delayOffset,
            maxAge: p.wetSheen ? 0.14 : 0.09,
            tint,
            doubleSpurt: p.doubleSpurt,
          });
        }

        // Volumetric soft mist clouds
        const vCount = Math.max(0, Math.round(p.vaporCount * mult * scale));
        for (let i = 0; i < vCount; i += 1) {
          const u = Math.random();
          // Bell-curve concentration near center of cone with soft outer bloom
          const angle = ((Math.random() + Math.random()) / 2 * 2 - 1) * halfSpread;
          const speed = p.speedMin + Math.pow(u, 0.72) * (p.speedMax - p.speedMin);
          const r =
            p.vaporRadiusMin +
            Math.random() * (p.vaporRadiusMax - p.vaporRadiusMin);
          particlesRef.current.push({
            x: originX + Math.random() * 6,
            y: originY + (Math.random() - 0.5) * 4,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed,
            r: r * 0.42,
            growRate: r * (profile.pressurized ? 1.55 : 1.05),
            age: -delayOffset - Math.random() * 0.06,
            maxAge: p.lifeSec * (0.68 + Math.random() * 0.48),
            alpha:
              (profile.archetype === 'cannon-blast'
                ? 0.18
                : profile.archetype === 'cloud-pressurized'
                  ? 0.16
                  : 0.12) *
              (0.7 + Math.random() * 0.6),
            kind: 'vapor',
            phase: Math.random() * Math.PI * 2,
            tint,
          });
        }

        // Crisp atomized / wet droplets
        const dCount = Math.max(0, Math.round(p.dropletCount * mult * scale));
        for (let i = 0; i < dCount; i += 1) {
          // For splatty jets, scatter a few heavy stray droplets outside the main cone
          const isStray = p.doubleSpurt && i % 7 === 0;
          const angleSpan = isStray ? halfSpread * 2.2 : halfSpread;
          const angle =
            (Math.random() * 2 - 1) * angleSpan + (isStray ? 0.08 : 0);
          const speedBase =
            p.speedMin + Math.random() * (p.speedMax - p.speedMin);
          const speed = isStray ? speedBase * 0.62 : speedBase;
          const r = isStray
            ? p.dropletRadiusMax * (1.05 + Math.random() * 0.4)
            : p.dropletRadiusMin +
              Math.random() * (p.dropletRadiusMax - p.dropletRadiusMin);
          particlesRef.current.push({
            x: originX + Math.random() * 4,
            y: originY + (Math.random() - 0.5) * 3,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed,
            r,
            growRate: 0,
            age: -delayOffset - Math.random() * 0.05,
            maxAge: p.lifeSec * (isStray ? 0.9 : 0.55 + Math.random() * 0.55),
            alpha: p.wetSheen
              ? 0.55 + Math.random() * 0.42
              : 0.28 + Math.random() * 0.42,
            kind: 'droplet',
            phase: Math.random() * Math.PI * 2,
            tint,
          });
        }
      };

      spawnBatch(0, p.doubleSpurt ? 0.65 : 1);
      if (p.doubleSpurt) {
        // Real cheap pump sputter: uneven second spurt slightly behind the first
        spawnBatch(0.085, 0.55);
      }

      // Cap total active particles to keep 60fps silky even when spamming Spacebar
      if (particlesRef.current.length > 900) {
        particlesRef.current.splice(0, particlesRef.current.length - 900);
      }
    },
    clear() {
      particlesRef.current = [];
      jetsRef.current = [];
    },
  }));

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    let rafId = 0;
    let lastTime = performance.now();

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.round(rect.width * dpr));
      canvas.height = Math.max(1, Math.round(rect.height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);

    const draw = (now: number) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;

      const rect = canvas.getBoundingClientRect();
      const width = rect.width;
      const height = rect.height;
      ctx.clearRect(0, 0, width, height);

      const p = profileRef.current.physics;
      const ox = width * originRef.current.xFrac;
      const oy = height * originRef.current.yFrac;

      // Subtle overhead commercial spotlight illuminating the mist zone
      const beam = ctx.createRadialGradient(
        ox + width * 0.25,
        oy + height * 0.02,
        12,
        ox + width * 0.28,
        oy + height * 0.05,
        width * 0.62,
      );
      beam.addColorStop(0, 'rgba(250, 240, 222, 0.055)');
      beam.addColorStop(0.55, 'rgba(201, 171, 122, 0.025)');
      beam.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = beam;
      ctx.fillRect(0, 0, width, height);

      // Draw directional wet liquid core jets (squirts & budget pumps)
      const nextJets: CoreJet[] = [];
      for (const jet of jetsRef.current) {
        jet.age += dt;
        if (jet.age >= jet.maxAge) continue;
        nextJets.push(jet);
        if (jet.age < 0) continue;

        const t = jet.age / jet.maxAge;
        const alpha = (1 - t) * (1 - t) * 0.85;
        const reach = jet.length * (0.45 + 0.55 * t);
        const halfH = Math.max(2.2, Math.tan(jet.spread / 2) * reach);

        const grad = ctx.createLinearGradient(ox, oy, ox + reach, oy);
        grad.addColorStop(0, `rgba(${jet.tint}, ${alpha})`);
        grad.addColorStop(0.55, `rgba(${jet.tint}, ${alpha * 0.45})`);
        grad.addColorStop(1, `rgba(${jet.tint}, 0)`);

        ctx.save();
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.moveTo(ox, oy - 1.5);
        ctx.lineTo(ox + reach, oy - halfH);
        ctx.lineTo(ox + reach, oy + halfH);
        ctx.lineTo(ox, oy + 1.5);
        ctx.closePath();
        ctx.fill();

        // Bright center specular streak for realistic liquid squirt
        ctx.strokeStyle = `rgba(255, 252, 246, ${alpha * 0.7})`;
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(ox, oy);
        ctx.lineTo(ox + reach * 0.82, oy + (jet.doubleSpurt ? 2.5 : 0));
        ctx.stroke();
        ctx.restore();
      }
      jetsRef.current = nextJets;

      // Update & draw vapor clouds + droplets
      const nextParticles: Particle[] = [];
      const damping = Math.exp(-p.drag * dt);

      for (const pt of particlesRef.current) {
        pt.age += dt;
        if (pt.age >= pt.maxAge) continue;
        nextParticles.push(pt);
        if (pt.age < 0) continue;

        const life = pt.age / pt.maxAge;

        if (!prefersReduced) {
          pt.vx *= damping;
          pt.vy *= damping;

          if (pt.kind === 'droplet') {
            pt.vy += p.gravity * dt;
          } else {
            pt.vy -= p.updraft * dt;
            // Gentle billowing curl on floating mist clouds
            const swirl = Math.sin(pt.age * 4.5 + pt.phase) * p.turbulence;
            pt.vy += swirl * dt;
            pt.vx += Math.cos(pt.age * 3.1 + pt.phase) * (p.turbulence * 0.35) * dt;
          }

          pt.x += pt.vx * dt;
          pt.y += pt.vy * dt;
          pt.r += pt.growRate * dt;
        }

        // Smooth fade-in then long airy fade-out
        const fadeIn = Math.min(1, life / 0.12);
        const fadeOut = Math.pow(1 - life, pt.kind === 'vapor' ? 1.55 : 1.25);
        const alpha = pt.alpha * fadeIn * fadeOut;
        if (alpha <= 0.004) continue;

        if (pt.kind === 'vapor') {
          const grad = ctx.createRadialGradient(pt.x, pt.y, 0, pt.x, pt.y, pt.r);
          grad.addColorStop(0, `rgba(${pt.tint}, ${alpha})`);
          grad.addColorStop(0.45, `rgba(${pt.tint}, ${alpha * 0.45})`);
          grad.addColorStop(1, `rgba(${pt.tint}, 0)`);
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.arc(pt.x, pt.y, pt.r, 0, Math.PI * 2);
          ctx.fill();
        } else {
          // For fast wet squirts, draw slight motion streak droplets
          const speed = Math.hypot(pt.vx, pt.vy);
          if (p.wetSheen && speed > 160) {
            const streak = Math.min(14, speed * 0.022);
            const nx = pt.vx / speed;
            const ny = pt.vy / speed;
            ctx.strokeStyle = `rgba(${pt.tint}, ${alpha})`;
            ctx.lineWidth = Math.max(1.1, pt.r * 0.9);
            ctx.lineCap = 'round';
            ctx.beginPath();
            ctx.moveTo(pt.x - nx * streak, pt.y - ny * streak);
            ctx.lineTo(pt.x, pt.y);
            ctx.stroke();
          } else {
            ctx.fillStyle = `rgba(${pt.tint}, ${alpha})`;
            ctx.beginPath();
            ctx.arc(pt.x, pt.y, pt.r, 0, Math.PI * 2);
            ctx.fill();
          }
        }
      }

      particlesRef.current = nextParticles;
      rafId = window.requestAnimationFrame(draw);
    };

    rafId = window.requestAnimationFrame(draw);
    return () => {
      window.cancelAnimationFrame(rafId);
      ro.disconnect();
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 h-full w-full"
    />
  );
});
