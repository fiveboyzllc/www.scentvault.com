import type { CSSProperties } from 'react';
import type { FragranceItem } from '../data/catalog';
import type { ClimateMood, TempBand } from '../data/climateLab';
import { CutoutBottle } from './CutoutBottle';

interface ClimateSceneProps {
  item: FragranceItem;
  band: TempBand;
  mood: ClimateMood;
  tempDisplay: string;
  locationLabel: string;
  generating: boolean;
}

const SNOWFLAKES = Array.from({ length: 24 }, (_, i) => ({
  left: `${(i * 19 + 7) % 100}%`,
  size: 3 + (i % 4) * 1.6,
  dur: `${4.6 + (i % 5) * 0.9}s`,
  delay: `-${(i * 0.45) % 5}s`,
  drift: `${(i % 2 === 0 ? 1 : -1) * (14 + (i % 4) * 10)}px`,
}));

const LEAVES = Array.from({ length: 12 }, (_, i) => ({
  left: `${(i * 17 + 4) % 92}%`,
  dur: `${6 + (i % 4) * 1.1}s`,
  delay: `-${(i * 0.7) % 6}s`,
  color: i % 3 === 0 ? '#D98E4E' : i % 3 === 1 ? '#B8643B' : '#E2BA64',
}));

function FaceOverlay({
  mood,
  band,
}: {
  mood: ClimateMood;
  band: TempBand;
}) {
  const isCold = band === 'winter' || band === 'cool';
  return (
    <div className="pointer-events-none relative flex h-12 w-14 flex-col items-center justify-center rounded-full border border-black/15 bg-[#FFF9F0]/90 shadow-md">
      <svg viewBox="0 0 60 44" className="h-10 w-12" aria-hidden="true">
        {mood === 'happy' && (
          <>
            {/* Happy eyes */}
            <circle cx="19" cy="17" r="3" fill="#231B15" />
            <circle cx="41" cy="17" r="3" fill="#231B15" />
            <circle cx="20" cy="15.8" r="1" fill="#FFF" />
            <circle cx="42" cy="15.8" r="1" fill="#FFF" />
            {/* Rosy cheeks */}
            <ellipse cx="13" cy="24" rx="4" ry="2.2" fill="#E8927C" opacity="0.55" />
            <ellipse cx="47" cy="24" rx="4" ry="2.2" fill="#E8927C" opacity="0.55" />
            {/* Big smile */}
            <path
              d="M19 25 Q30 37 41 25"
              stroke="#231B15"
              strokeWidth="2.8"
              strokeLinecap="round"
              fill="none"
            />
          </>
        )}

        {mood === 'neutral' && (
          <>
            <circle cx="19" cy="18" r="2.8" fill="#231B15" />
            <circle cx="41" cy="18" r="2.8" fill="#231B15" />
            <line
              x1="21"
              y1="28"
              x2="39"
              y2="28"
              stroke="#231B15"
              strokeWidth="2.6"
              strokeLinecap="round"
            />
          </>
        )}

        {mood === 'sad' && (
          <>
            {/* Droopy sad eyebrows */}
            <line x1="12" y1="13" x2="22" y2="9.5" stroke="#231B15" strokeWidth="2.2" strokeLinecap="round" />
            <line x1="48" y1="13" x2="38" y2="9.5" stroke="#231B15" strokeWidth="2.2" strokeLinecap="round" />
            {/* Sad eyes */}
            <circle cx="19" cy="19" r="2.8" fill="#231B15" />
            <circle cx="41" cy="19" r="2.8" fill="#231B15" />
            {/* Sad frown */}
            <path
              d="M19 33 Q30 23 41 33"
              stroke="#231B15"
              strokeWidth="2.8"
              strokeLinecap="round"
              fill="none"
            />
          </>
        )}
      </svg>

      {/* Animated tear (in cold) or sweat drop (in heat) when mood is sad */}
      {mood === 'sad' && (
        <span
          aria-hidden="true"
          className="climate-tear absolute top-3 right-0.5 h-3 w-2 rounded-full"
          style={{
            backgroundColor: isCold ? '#7EC8F2' : '#58B4E8',
          }}
        />
      )}
    </div>
  );
}

/**
 * SVG outfit overlays tailored specifically for men's vs women's bottles across all 4 weather bands.
 */
function BottleOutfit({
  band,
  gender,
}: {
  band: TempBand;
  gender: 'men' | 'women';
}) {
  const isWomen = gender === 'women';

  if (band === 'winter') {
    return (
      <>
        {/* Cozy knit beanie sitting on cap */}
        <svg
          viewBox="0 0 120 56"
          className="pointer-events-none absolute -top-9 left-1/2 z-30 w-[108px] -translate-x-1/2 drop-shadow-md"
          aria-hidden="true"
        >
          <circle cx="60" cy="9" r="8" fill={isWomen ? '#F7EDE2' : '#D9C5A8'} />
          <path
            d="M22 44 Q24 12 60 12 Q96 12 98 44 Z"
            fill={isWomen ? '#A83A52' : '#2C4A5E'}
          />
          <rect
            x="17"
            y="38"
            width="86"
            height="14"
            rx="6"
            fill={isWomen ? '#F2E5D5' : '#C9AB7A'}
          />
          <line x1="34" y1="38" x2="34" y2="52" stroke="#000" strokeOpacity="0.16" strokeWidth="1.5" />
          <line x1="60" y1="38" x2="60" y2="52" stroke="#000" strokeOpacity="0.16" strokeWidth="1.5" />
          <line x1="86" y1="38" x2="86" y2="52" stroke="#000" strokeOpacity="0.16" strokeWidth="1.5" />
        </svg>

        {/* Chunky scarf & mittens */}
        <svg
          viewBox="0 0 150 96"
          className="pointer-events-none absolute bottom-10 left-1/2 z-30 w-[140px] -translate-x-1/2 drop-shadow-md"
          aria-hidden="true"
        >
          {/* Scarf collar */}
          <rect
            x="28"
            y="6"
            width="94"
            height="20"
            rx="8"
            fill={isWomen ? '#F4E7DA' : '#B93E38'}
          />
          {/* Scarf hanging tail */}
          <rect
            x="84"
            y="22"
            width="22"
            height="42"
            rx="5"
            fill={isWomen ? '#E9D6C2' : '#A0322D'}
          />
          <line x1="84" y1="54" x2="106" y2="54" stroke="#FFF" strokeOpacity="0.4" strokeWidth="2.5" />
          {/* Left mitten reaching out */}
          <rect x="4" y="34" width="26" height="10" rx="5" fill={isWomen ? '#A83A52' : '#2C4A5E'} transform="rotate(-14 14 39)" />
          <circle cx="8" cy="36" r="10" fill={isWomen ? '#F2E5D5' : '#C9AB7A'} />
          {/* Right mitten reaching toward snowman */}
          <rect x="118" y="28" width="28" height="10" rx="5" fill={isWomen ? '#A83A52' : '#2C4A5E'} transform="rotate(14 132 33)" />
          <circle cx="142" cy="35" r="10" fill={isWomen ? '#F2E5D5' : '#C9AB7A'} />
        </svg>
      </>
    );
  }

  if (band === 'cool') {
    return (
      <>
        {/* Men: wool beanie | Women: chic beret */}
        {isWomen ? (
          <svg
            viewBox="0 0 120 48"
            className="pointer-events-none absolute -top-7 left-1/2 z-30 w-[110px] -translate-x-1/2 drop-shadow-md"
            aria-hidden="true"
          >
            <ellipse cx="60" cy="28" rx="44" ry="15" fill="#7D293A" transform="rotate(-8 60 28)" />
            <circle cx="52" cy="11" r="4" fill="#5A1C29" />
            <rect x="26" y="33" width="68" height="7" rx="3" fill="#5A1C29" />
          </svg>
        ) : (
          <svg
            viewBox="0 0 120 48"
            className="pointer-events-none absolute -top-7 left-1/2 z-30 w-[100px] -translate-x-1/2 drop-shadow-md"
            aria-hidden="true"
          >
            <path d="M22 40 Q24 10 60 10 Q96 10 98 40 Z" fill="#3B4237" />
            <rect x="18" y="33" width="84" height="11" rx="5" fill="#2A3027" />
          </svg>
        )}

        {/* Men: puffer parka jacket + scarf | Women: tailored trench coat + cream scarf */}
        <svg
          viewBox="0 0 160 110"
          className="pointer-events-none absolute -bottom-2 left-1/2 z-20 w-[150px] -translate-x-1/2 drop-shadow-xl"
          aria-hidden="true"
        >
          {/* Sleeves */}
          <rect
            x="4"
            y="18"
            width="28"
            height="68"
            rx="10"
            fill={isWomen ? '#B8946D' : '#4E5B45'}
          />
          <rect
            x="128"
            y="18"
            width="28"
            height="68"
            rx="10"
            fill={isWomen ? '#B8946D' : '#4E5B45'}
          />
          {/* Jacket / coat torso */}
          <path
            d={
              isWomen
                ? 'M26 14 H134 L142 104 H18 Z'
                : 'M24 14 H136 V96 Q136 104 128 104 H32 Q24 104 24 96 Z'
            }
            fill={isWomen ? '#C8A47C' : '#5E6E52'}
            stroke={isWomen ? '#8B6D4B' : '#35402E'}
            strokeWidth="2"
          />
          {/* Center open V so the real bottle label peeks out nicely */}
          <path d="M58 14 H102 L96 104 H64 Z" fill="#181410" fillOpacity="0.16" />
          {/* Zipper or coat buttons/belt */}
          {isWomen ? (
            <>
              <rect x="20" y="64" width="120" height="10" rx="2" fill="#8C6B48" />
              <rect x="72" y="62" width="16" height="14" rx="2" fill="#E3C796" />
              <circle cx="52" cy="40" r="3.5" fill="#4A3826" />
              <circle cx="108" cy="40" r="3.5" fill="#4A3826" />
            </>
          ) : (
            <>
              <line x1="25" y1="36" x2="135" y2="36" stroke="#35402E" strokeWidth="1.5" strokeOpacity="0.45" />
              <line x1="25" y1="58" x2="135" y2="58" stroke="#35402E" strokeWidth="1.5" strokeOpacity="0.45" />
              <line x1="25" y1="80" x2="135" y2="80" stroke="#35402E" strokeWidth="1.5" strokeOpacity="0.45" />
              <line x1="80" y1="14" x2="80" y2="104" stroke="#E0D6C5" strokeWidth="2.5" strokeDasharray="4 3" />
            </>
          )}
          {/* Cozy scarf wrapped around collar */}
          <rect
            x="28"
            y="2"
            width="104"
            height="18"
            rx="7"
            fill={isWomen ? '#F2E5D5' : '#A94238'}
          />
          <rect
            x="92"
            y="14"
            width="20"
            height="36"
            rx="4"
            fill={isWomen ? '#E5D3BD' : '#8E3229'}
          />
        </svg>
      </>
    );
  }

  if (band === 'warm') {
    return (
      <>
        {/* Sunglasses */}
        <svg
          viewBox="0 0 116 32"
          className="pointer-events-none absolute top-[22%] left-1/2 z-30 w-[94px] -translate-x-1/2 drop-shadow-md"
          aria-hidden="true"
        >
          <path
            d={
              isWomen
                ? 'M8 10 Q16 2 44 10 L40 24 Q20 29 10 20 Z'
                : 'M10 8 H46 L42 25 Q26 29 12 22 Z'
            }
            fill="#141110"
            stroke="#C9AB7A"
            strokeWidth="2"
          />
          <path
            d={
              isWomen
                ? 'M108 10 Q100 2 72 10 L76 24 Q96 29 106 20 Z'
                : 'M106 8 H70 L74 25 Q90 29 104 22 Z'
            }
            fill="#141110"
            stroke="#C9AB7A"
            strokeWidth="2"
          />
          <line x1="46" y1="12" x2="70" y2="12" stroke="#C9AB7A" strokeWidth="2.4" />
          <line x1="18" y1="12" x2="30" y2="12" stroke="#FFF" strokeOpacity="0.35" strokeWidth="2" strokeLinecap="round" />
        </svg>

        {/* Men: Tank Top + Shorts | Women: Sleeveless Top + Breezy Skirt */}
        <svg
          viewBox="0 0 144 106"
          className="pointer-events-none absolute -bottom-2 left-1/2 z-20 w-[134px] -translate-x-1/2 drop-shadow-lg"
          aria-hidden="true"
        >
          {/* Straps */}
          <rect x="34" y="0" width="12" height="22" fill={isWomen ? '#E87E6B' : '#F4EFE6'} />
          <rect x="98" y="0" width="12" height="22" fill={isWomen ? '#E87E6B' : '#F4EFE6'} />

          {/* Tank top / sleeveless crop top */}
          <path
            d="M28 16 H116 L112 58 H32 Z"
            fill={isWomen ? '#EB8572' : '#F5F1E9'}
            stroke={isWomen ? '#BA5848' : '#C9C0B0'}
            strokeWidth="1.5"
          />
          <path d="M52 16 Q72 30 92 16" fill="none" stroke={isWomen ? '#BA5848' : '#C9C0B0'} strokeWidth="1.5" />

          {/* Shorts (men) vs Flared Skirt (women) */}
          {isWomen ? (
            <path
              d="M32 58 H112 L134 102 H10 Z"
              fill="#F3E5D0"
              stroke="#C9B290"
              strokeWidth="1.5"
            />
          ) : (
            <>
              <path
                d="M28 58 H116 L122 102 H78 L72 78 L66 102 H22 Z"
                fill="#35576D"
                stroke="#233B4B"
                strokeWidth="1.5"
              />
              {/* Drawstring */}
              <line x1="68" y1="62" x2="65" y2="74" stroke="#F5EFE6" strokeWidth="1.8" strokeLinecap="round" />
              <line x1="76" y1="62" x2="79" y2="74" stroke="#F5EFE6" strokeWidth="1.8" strokeLinecap="round" />
            </>
          )}
        </svg>
      </>
    );
  }

  // Hot Beach outfit (sitting in striped beach chair)
  return (
    <>
      {/* Women: wide straw sunhat | Men: aviator shades */}
      {isWomen ? (
        <svg
          viewBox="0 0 156 54"
          className="pointer-events-none absolute -top-9 left-1/2 z-30 w-[144px] -translate-x-1/2 drop-shadow-md"
          aria-hidden="true"
        >
          <ellipse cx="78" cy="36" rx="72" ry="12" fill="#E8CA8C" stroke="#B89352" strokeWidth="1.5" />
          <path d="M40 35 Q42 8 78 8 Q114 8 116 35 Z" fill="#E8CA8C" />
          <rect x="40" y="27" width="76" height="7" fill="#C9594D" />
        </svg>
      ) : null}

      <svg
        viewBox="0 0 116 30"
        className="pointer-events-none absolute top-[20%] left-1/2 z-30 w-[86px] -translate-x-1/2 drop-shadow-md"
        aria-hidden="true"
      >
        <path d="M12 7 H46 L42 23 Q26 27 14 20 Z" fill="#0F1B24" stroke="#D9B675" strokeWidth="2" />
        <path d="M104 7 H70 L74 23 Q90 27 102 20 Z" fill="#0F1B24" stroke="#D9B675" strokeWidth="2" />
        <line x1="46" y1="10" x2="70" y2="10" stroke="#D9B675" strokeWidth="2.4" />
      </svg>

      {/* Swim shorts (men) vs Breezy beach cover-up / sundress (women) */}
      <svg
        viewBox="0 0 132 54"
        className="pointer-events-none absolute bottom-1 left-1/2 z-20 w-[114px] -translate-x-1/2 drop-shadow-md"
        aria-hidden="true"
      >
        {isWomen ? (
          <path d="M22 4 H110 L126 50 H6 Z" fill="#F28A78" stroke="#C45C4C" strokeWidth="1.5" />
        ) : (
          <path d="M18 6 H114 L120 48 H72 L66 28 L60 48 H12 Z" fill="#1F8A9C" stroke="#135A67" strokeWidth="1.5" />
        )}
      </svg>
    </>
  );
}

export function ClimateScene({
  item,
  band,
  mood,
  tempDisplay,
  locationLabel,
  generating,
}: ClimateSceneProps) {
  const isCold = band === 'winter' || band === 'cool';
  const bottleAnimClass =
    mood === 'sad' && isCold
      ? 'climate-shiver'
      : mood === 'happy'
        ? 'climate-bob'
        : '';

  const skyBg =
    band === 'winter'
      ? 'linear-gradient(180deg, #102038 0%, #274368 58%, #799BBF 100%)'
      : band === 'cool'
        ? 'linear-gradient(180deg, #2C3440 0%, #586575 56%, #B09878 100%)'
        : band === 'warm'
          ? 'linear-gradient(180deg, #2C679E 0%, #6FAAD8 60%, #E7D2A8 100%)'
          : 'linear-gradient(180deg, #1384B8 0%, #48C0E6 56%, #F7DF9C 100%)';

  return (
    <div
      className="relative min-h-[390px] overflow-hidden border border-[#2C241D] shadow-2xl sm:min-h-[430px]"
      style={{ background: skyBg }}
    >
      {/* Top location + temp HUD */}
      <div className="relative z-40 flex items-center justify-between gap-3 bg-gradient-to-b from-black/45 to-transparent px-5 py-3.5 text-xs">
        <div className="min-w-0">
          <p className="truncate font-medium text-white drop-shadow">{locationLabel}</p>
          <p className="text-[11px] text-white/80 drop-shadow">
            {item.gender === 'women' ? "Women's styling" : "Men's styling"} · {item.name}
          </p>
        </div>
        <span className="shrink-0 bg-black/45 px-3 py-1 text-base font-semibold text-white tabular-nums backdrop-blur-sm">
          {tempDisplay}
        </span>
      </div>

      {/* Weather Backdrop Elements */}
      {band === 'winter' && (
        <>
          {/* Falling snow */}
          {SNOWFLAKES.map((sf, i) => (
            <span
              key={i}
              aria-hidden="true"
              className="climate-snow pointer-events-none absolute top-0 z-30 rounded-full bg-white"
              style={
                {
                  left: sf.left,
                  width: `${sf.size}px`,
                  height: `${sf.size}px`,
                  '--dur': sf.dur,
                  '--drift': sf.drift,
                  animationDelay: sf.delay,
                } as CSSProperties
              }
            />
          ))}
          {/* Snowy rolling ground */}
          <div
            aria-hidden="true"
            className="absolute right-[-10%] bottom-0 left-[-10%] z-10 h-28 rounded-t-[100%] bg-gradient-to-b from-[#F4F8FC] to-[#CFE0EE]"
          />
          {/* Cute Snowman next to the bottle */}
          <svg
            viewBox="0 0 130 175"
            className="pointer-events-none absolute right-[10%] bottom-10 z-20 h-[150px] w-auto drop-shadow-xl sm:right-[16%]"
            aria-hidden="true"
          >
            {/* Twig arms */}
            <line x1="28" y1="88" x2="6" y2="70" stroke="#5A3F2B" strokeWidth="4" strokeLinecap="round" />
            <line x1="102" y1="88" x2="124" y2="72" stroke="#5A3F2B" strokeWidth="4" strokeLinecap="round" />
            {/* Snowman 3 stacked balls */}
            <circle cx="65" cy="134" r="34" fill="#F8FBFE" stroke="#C6D6E5" strokeWidth="1.5" />
            <circle cx="65" cy="86" r="24" fill="#F8FBFE" stroke="#C6D6E5" strokeWidth="1.5" />
            <circle cx="65" cy="48" r="18" fill="#F8FBFE" stroke="#C6D6E5" strokeWidth="1.5" />
            {/* Buttons */}
            <circle cx="65" cy="80" r="2.8" fill="#1C1B1A" />
            <circle cx="65" cy="92" r="2.8" fill="#1C1B1A" />
            {/* Scarf */}
            <rect x="46" y="61" width="38" height="8" rx="3" fill="#B93832" />
            <rect x="70" y="66" width="9" height="22" rx="2" fill="#9E2D28" />
            {/* Eyes & Carrot nose */}
            <circle cx="59" cy="44" r="2.3" fill="#1C1B1A" />
            <circle cx="71" cy="44" r="2.3" fill="#1C1B1A" />
            <polygon points="65,48 85,51 65,54" fill="#EA7B2E" />
            {/* Top hat */}
            <rect x="43" y="30" width="44" height="5" rx="2" fill="#1E1C1A" />
            <rect x="51" y="10" width="28" height="21" rx="2" fill="#1E1C1A" />
            <rect x="51" y="25" width="28" height="4" fill="#C9AB7A" />
          </svg>
        </>
      )}

      {band === 'cool' && (
        <>
          {/* Drifting autumn leaves */}
          {LEAVES.map((lf, i) => (
            <span
              key={i}
              aria-hidden="true"
              className="climate-leaf pointer-events-none absolute top-0 z-30 h-3 w-4 rounded-tl-full rounded-br-full"
              style={
                {
                  left: lf.left,
                  backgroundColor: lf.color,
                  '--dur': lf.dur,
                  animationDelay: lf.delay,
                } as CSSProperties
              }
            />
          ))}
          {/* Autumn park pavement / hills */}
          <div
            aria-hidden="true"
            className="absolute right-[-10%] bottom-10 left-[-10%] z-10 h-20 rounded-t-[100%] bg-[#5B523F]"
          />
          <div
            aria-hidden="true"
            className="absolute right-0 bottom-0 left-0 z-10 h-16 bg-gradient-to-b from-[#3E372F] to-[#26211C]"
          />
        </>
      )}

      {band === 'warm' && (
        <>
          {/* Gentle glowing sun */}
          <div
            aria-hidden="true"
            className="climate-sun pointer-events-none absolute top-14 right-12 z-10 h-20 w-20 rounded-full bg-gradient-to-br from-[#FFF3C4] to-[#F5B951] shadow-[0_0_56px_rgba(255,214,120,0.8)]"
          />
          {/* Green sunny terrace hill */}
          <div
            aria-hidden="true"
            className="absolute right-[-12%] bottom-0 left-[-12%] z-10 h-24 rounded-t-[100%] bg-gradient-to-b from-[#72A85C] to-[#4A7839]"
          />
        </>
      )}

      {band === 'hot' && (
        <>
          {/* Blazing pulsing beach sun */}
          <div
            aria-hidden="true"
            className="climate-sun pointer-events-none absolute top-12 right-10 z-10 h-24 w-24 rounded-full bg-gradient-to-br from-[#FFF9D6] to-[#FFA726] shadow-[0_0_72px_rgba(255,193,74,0.95)]"
          />
          {/* Animated ocean waves */}
          <div
            aria-hidden="true"
            className="climate-wave absolute right-[-24px] bottom-[84px] left-[-24px] z-10 h-16 bg-gradient-to-b from-[#178AB8] to-[#0D678F]"
          />
          <div
            aria-hidden="true"
            className="climate-wave absolute right-[-24px] bottom-[72px] left-[-24px] z-10 h-5 rounded-t-[50%] bg-[#9BE7F8]/60"
            style={{ animationDelay: '-2s' }}
          />
          {/* Golden beach sand */}
          <div
            aria-hidden="true"
            className="absolute right-[-8%] bottom-0 left-[-8%] z-10 h-24 rounded-t-[40%] bg-gradient-to-b from-[#F4D99B] to-[#D4A95E]"
          />
          {/* Swaying palm frond from right corner */}
          <svg
            viewBox="0 0 180 180"
            className="climate-palm pointer-events-none absolute right-[-20px] bottom-14 z-20 h-[170px] w-auto"
            aria-hidden="true"
          >
            <path d="M168 180 Q158 100 132 42" stroke="#6E4B2A" strokeWidth="10" fill="none" strokeLinecap="round" />
            <path d="M132 42 Q80 18 32 48 Q84 44 132 42 Z" fill="#2E7D3F" />
            <path d="M132 42 Q92 -6 42 12 Q88 22 132 42 Z" fill="#3C964E" />
            <path d="M132 42 Q122 8 170 2 Q146 28 132 42 Z" fill="#2B723A" />
            <path d="M132 42 Q165 44 180 86 Q150 62 132 42 Z" fill="#246331" />
          </svg>
          {/* Beach umbrella next to the chair */}
          <svg
            viewBox="0 0 170 190"
            className="pointer-events-none absolute left-[8%] bottom-10 z-20 h-[175px] w-auto drop-shadow-lg sm:left-[14%]"
            aria-hidden="true"
          >
            <line x1="76" y1="36" x2="96" y2="188" stroke="#7A5B3A" strokeWidth="6" strokeLinecap="round" />
            <path d="M14 66 Q68 6 142 46 Z" fill="#E85A4F" />
            <path d="M48 56 Q72 18 104 48 Z" fill="#FAF4E8" />
            <path d="M14 66 Q30 34 48 56 Z" fill="#E85A4F" />
            <path d="M104 48 Q128 32 142 46 Z" fill="#2E8FA6" />
          </svg>
          {/* Sad heat shimmer lines when overheating */}
          {mood === 'sad' && (
            <div
              aria-hidden="true"
              className="climate-shimmer pointer-events-none absolute inset-x-0 top-24 z-30 flex justify-center gap-12 text-xl text-white/60"
            >
              <span>~</span>
              <span>~</span>
              <span>~</span>
            </div>
          )}
        </>
      )}

      {/* Main Dressed Real Bottle Character */}
      <div
        className={`relative z-30 flex min-h-[300px] items-end justify-center pb-12 sm:min-h-[340px] ${
          band === 'winter' ? 'pr-16 sm:pr-24' : ''
        }`}
      >
        <div className="relative flex flex-col items-center">
          {/* Striped wooden beach chair behind the bottle when HOT */}
          {band === 'hot' && (
            <svg
              viewBox="0 0 210 130"
              className="pointer-events-none absolute -bottom-5 left-1/2 z-0 w-[205px] -translate-x-1/2 drop-shadow-xl"
              aria-hidden="true"
            >
              {/* Wooden legs */}
              <line x1="36" y1="54" x2="18" y2="122" stroke="#8C6239" strokeWidth="7" strokeLinecap="round" />
              <line x1="170" y1="68" x2="186" y2="122" stroke="#8C6239" strokeWidth="7" strokeLinecap="round" />
              {/* Reclined striped canvas sling */}
              <path d="M24 20 L130 62 L182 92 L166 106 L112 78 L16 36 Z" fill="#FFF8EB" stroke="#8C6239" strokeWidth="3" />
              <line x1="42" y1="27" x2="32" y2="44" stroke="#E05348" strokeWidth="10" />
              <line x1="72" y1="39" x2="62" y2="56" stroke="#1E8BA8" strokeWidth="10" />
              <line x1="102" y1="51" x2="92" y2="68" stroke="#E05348" strokeWidth="10" />
              <line x1="138" y1="70" x2="128" y2="87" stroke="#1E8BA8" strokeWidth="10" />
              {/* Little tropical drink on side */}
              <rect x="178" y="88" width="16" height="22" rx="2" fill="#F9B84D" stroke="#FFF" strokeWidth="1.5" />
              <line x1="186" y1="88" x2="194" y2="74" stroke="#E85A4F" strokeWidth="2.5" strokeLinecap="round" />
            </svg>
          )}

          <div
            className={`relative z-10 flex flex-col items-center ${bottleAnimClass}`}
            style={{
              transform: band === 'hot' ? 'rotate(-10deg) translateY(4px)' : undefined,
            }}
          >
            {/* Real bottle cleanly cut out with zero white background */}
            <div className="relative flex h-[196px] w-[142px] items-end justify-center sm:h-[224px] sm:w-[162px]">
              <CutoutBottle
                src={item.imageUrl}
                alt={item.fullName}
                className="h-full w-full object-contain object-bottom drop-shadow-[0_18px_28px_rgba(0,0,0,0.48)]"
              />
            </div>

            {/* Expressive animated face sitting cleanly on front */}
            <div className="absolute top-[43%] left-1/2 z-30 -translate-x-1/2 -translate-y-1/2">
              <FaceOverlay mood={mood} band={band} />
            </div>

            {/* Weather & gender-specific SVG outfit */}
            <BottleOutfit band={band} gender={item.gender} />
          </div>
        </div>
      </div>

      {/* Generation sweep overlay */}
      {generating && (
        <div className="absolute inset-0 z-50 flex flex-col items-center justify-center bg-[#0E0C0A]/78 backdrop-blur-sm">
          <p className="font-serif text-2xl text-[#F5EFE6]">
            Dressing {item.name} for {locationLabel}…
          </p>
          <p className="mt-1.5 text-xs text-[#C9AB7A]">
            Checking weather at {tempDisplay}
          </p>
          <div className="mt-5 h-1 w-52 overflow-hidden bg-[#2C241D]">
            <div className="blend-progress-bar h-full w-full bg-[#C9AB7A]" style={{ animationDuration: '1.15s' }} />
          </div>
        </div>
      )}
    </div>
  );
}
