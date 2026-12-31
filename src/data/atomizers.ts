import type { FragranceItem } from './catalog';
import { getBlendColors } from './fragranceBuilder';

export type AtomizerHardwareStyle =
  | 'cylinder-classic'
  | 'cylinder-wide'
  | 'integrated-trigger'
  | 'recessed-twist'
  | 'pin-trigger'
  | 'flush-square'
  | 'collar-heavy';

export type SprayArchetype =
  | 'cannon-blast'
  | 'cloud-pressurized'
  | 'micro-puff'
  | 'silky-fan'
  | 'focused-squirt'
  | 'splatty-jet';

export interface SprayPhysics {
  spreadRad: number; // full cone spread in radians
  speedMin: number; // px/sec initial velocity
  speedMax: number;
  drag: number; // per-second velocity retention decay factor (higher = stops faster & hangs)
  gravity: number; // px/sec^2 downward pull
  updraft: number; // px/sec^2 subtle warm cloud lift
  turbulence: number; // curl/wander strength
  vaporCount: number; // soft volumetric mist puffs per press
  dropletCount: number; // crisp visible droplets per press
  vaporRadiusMin: number;
  vaporRadiusMax: number;
  dropletRadiusMin: number;
  dropletRadiusMax: number;
  coreJetLength: number; // 0 for pure cloud, >0 for visible liquid squirt streak at orifice
  lifeSec: number; // how long particles stay visible in the studio spotlight
  doubleSpurt: boolean; // uneven budget pump stutter
  wetSheen: boolean; // brighter specular droplets for wet squirts
  featherRatePerSec: number; // vapor/droplet multiplier while holding pressurized valve
}

export interface AtomizerProfile {
  id: string;
  label: string;
  archetype: SprayArchetype;
  sprayPatternTag: string;
  coverageEquivalent: string;
  mechanism: 'Pressurized Fine-Mist' | 'Fine-Mist Standard' | 'Integrated Trigger' | 'Standard Pump';
  pressurized: boolean;
  canFeather: boolean; // true = hold to release continuous pressurized mist
  mlPerSpray: number; // real-world average ml dispensed per full press
  sprayAngleDeg: number; // cone width in degrees (14 = tight squirt, 62 = huge cloud)
  sprayReach: number; // 0.4 – 1.0 relative reach distance
  dropletCount: number; // kept for summary compatibility
  mistFineness:
    | 'Ultra-fine billowing cloud'
    | 'Fine velvety cloud'
    | 'Dense micro-puff'
    | 'Silky soft fan'
    | 'Tight wet squirt'
    | 'Uneven splatty jet';
  burstDurationMs: number;
  nozzleColor: string;
  nozzleAccent: string;
  collarColor: string;
  orificeColor: string;
  bodyStyle: AtomizerHardwareStyle;
  finishLabel: string;
  capStyle: string;
  rating: number; // 1–5 collector atomizer rating
  realWorldNote: string;
  mistTint: string;
  soundFreqHz: number;
  soundDurationSec: number;
  physics: SprayPhysics;
}

const ARCHETYPE_PHYSICS: Record<SprayArchetype, SprayPhysics> = {
  // Mancera, JPG Le Male, French Avenue, Rasasi Hawas, 1 Million Elixir
  'cannon-blast': {
    spreadRad: 1.12, // ~64° massive cone
    speedMin: 260,
    speedMax: 760,
    drag: 3.1,
    gravity: 6,
    updraft: 18,
    turbulence: 48,
    vaporCount: 68,
    dropletCount: 150,
    vaporRadiusMin: 22,
    vaporRadiusMax: 68,
    dropletRadiusMin: 0.7,
    dropletRadiusMax: 1.7,
    coreJetLength: 0,
    lifeSec: 2.35,
    doubleSpurt: false,
    wetSheen: false,
    featherRatePerSec: 1.65,
  },
  // Dior Sauvage EDT/EDP/Parfum, Afnan Supremacy, Lattafa Khamrah, Al Haramain
  'cloud-pressurized': {
    spreadRad: 0.96, // ~55° wide silky cloud
    speedMin: 180,
    speedMax: 600,
    drag: 3.35,
    gravity: 2,
    updraft: 22,
    turbulence: 42,
    vaporCount: 62,
    dropletCount: 125,
    vaporRadiusMin: 18,
    vaporRadiusMax: 58,
    dropletRadiusMin: 0.65,
    dropletRadiusMax: 1.5,
    coreJetLength: 0,
    lifeSec: 2.1,
    doubleSpurt: false,
    wetSheen: false,
    featherRatePerSec: 1.45,
  },
  // Dior Sauvage Elixir, Spicebomb Extreme, Tom Ford Ombre Leather/Noir Extreme
  'micro-puff': {
    spreadRad: 0.56, // ~32° compact precision puff
    speedMin: 120,
    speedMax: 350,
    drag: 4.1,
    gravity: 10,
    updraft: 14,
    turbulence: 28,
    vaporCount: 34,
    dropletCount: 72,
    vaporRadiusMin: 13,
    vaporRadiusMax: 36,
    dropletRadiusMin: 0.7,
    dropletRadiusMax: 1.6,
    coreJetLength: 10,
    lifeSec: 1.25,
    doubleSpurt: false,
    wetSheen: false,
    featherRatePerSec: 1.0,
  },
  // YSL, Valentino, Armani, Prada, Givenchy, Guerlain, Hermès, D&G The One, Burberry
  'silky-fan': {
    spreadRad: 0.68, // ~39° graceful balanced fan
    speedMin: 190,
    speedMax: 520,
    drag: 3.0,
    gravity: 28,
    updraft: 8,
    turbulence: 22,
    vaporCount: 32,
    dropletCount: 88,
    vaporRadiusMin: 12,
    vaporRadiusMax: 38,
    dropletRadiusMin: 0.85,
    dropletRadiusMax: 1.9,
    coreJetLength: 16,
    lifeSec: 1.35,
    doubleSpurt: false,
    wetSheen: false,
    featherRatePerSec: 1.0,
  },
  // Versace, Armaf CDNIM/Odyssey, Lattafa Fakhar/Asad, Montblanc, Coach, Polo, Boss
  'focused-squirt': {
    spreadRad: 0.25, // ~14° tight wet squirt beam
    speedMin: 420,
    speedMax: 840,
    drag: 1.85,
    gravity: 265,
    updraft: 0,
    turbulence: 10,
    vaporCount: 8,
    dropletCount: 68,
    vaporRadiusMin: 6,
    vaporRadiusMax: 16,
    dropletRadiusMin: 1.3,
    dropletRadiusMax: 3.2,
    coreJetLength: 62,
    lifeSec: 0.78,
    doubleSpurt: false,
    wetSheen: true,
    featherRatePerSec: 0,
  },
  // Nautica Voyage, Halloween Man X, Bentley Intense, Qaed Al Fursan, basic classic pumps
  'splatty-jet': {
    spreadRad: 0.34, // uneven narrow stream with stray heavy drops
    speedMin: 260,
    speedMax: 720,
    drag: 1.55,
    gravity: 340,
    updraft: 0,
    turbulence: 28,
    vaporCount: 5,
    dropletCount: 56,
    vaporRadiusMin: 5,
    vaporRadiusMax: 13,
    dropletRadiusMin: 1.6,
    dropletRadiusMax: 4.3,
    coreJetLength: 52,
    lifeSec: 0.72,
    doubleSpurt: true,
    wetSheen: true,
    featherRatePerSec: 0,
  },
};

function makeProfile(
  overrides: Partial<AtomizerProfile> &
    Pick<
      AtomizerProfile,
      'id' | 'label' | 'archetype' | 'mlPerSpray' | 'realWorldNote'
    >,
  physicsOverrides?: Partial<SprayPhysics>,
): AtomizerProfile {
  const archetype = overrides.archetype;
  const basePhysics = ARCHETYPE_PHYSICS[archetype];
  const physics: SprayPhysics = physicsOverrides
    ? { ...basePhysics, ...physicsOverrides }
    : { ...basePhysics };

  const defaultMeta: Record<
    SprayArchetype,
    {
      sprayPatternTag: string;
      coverageEquivalent: string;
      mistFineness: AtomizerProfile['mistFineness'];
      sprayAngleDeg: number;
      sprayReach: number;
      burstDurationMs: number;
      canFeather: boolean;
    }
  > = {
    'cannon-blast': {
      sprayPatternTag: 'Fire-Hose Blast',
      coverageEquivalent: '1 push ≈ 3 standard sprays',
      mistFineness: 'Ultra-fine billowing cloud',
      sprayAngleDeg: 62,
      sprayReach: 1.0,
      burstDurationMs: 2200,
      canFeather: true,
    },
    'cloud-pressurized': {
      sprayPatternTag: 'Wide Aerosol Cloud',
      coverageEquivalent: '1 push ≈ 2.5 standard sprays',
      mistFineness: 'Fine velvety cloud',
      sprayAngleDeg: 54,
      sprayReach: 0.94,
      burstDurationMs: 1950,
      canFeather: true,
    },
    'micro-puff': {
      sprayPatternTag: 'Dense Micro-Puff',
      coverageEquivalent: '1 push ≈ 1 controlled precision dose',
      mistFineness: 'Dense micro-puff',
      sprayAngleDeg: 32,
      sprayReach: 0.56,
      burstDurationMs: 1200,
      canFeather: false,
    },
    'silky-fan': {
      sprayPatternTag: 'Silky Fine Fan',
      coverageEquivalent: '1 push ≈ 1.5 balanced mist',
      mistFineness: 'Silky soft fan',
      sprayAngleDeg: 40,
      sprayReach: 0.82,
      burstDurationMs: 1300,
      canFeather: false,
    },
    'focused-squirt': {
      sprayPatternTag: 'Focused Wet Squirt',
      coverageEquivalent: '1 push = tight wet squirt (needs 4–5 sprays)',
      mistFineness: 'Tight wet squirt',
      sprayAngleDeg: 15,
      sprayReach: 0.78,
      burstDurationMs: 780,
      canFeather: false,
    },
    'splatty-jet': {
      sprayPatternTag: 'Uneven Jet / Spurt',
      coverageEquivalent: '1 push = narrow splatty jet (uneven drops)',
      mistFineness: 'Uneven splatty jet',
      sprayAngleDeg: 19,
      sprayReach: 0.72,
      burstDurationMs: 720,
      canFeather: false,
    },
  };

  const defaults = defaultMeta[archetype];

  return {
    mechanism:
      archetype === 'cannon-blast' || archetype === 'cloud-pressurized'
        ? 'Pressurized Fine-Mist'
        : 'Fine-Mist Standard',
    pressurized:
      archetype === 'cannon-blast' ||
      archetype === 'cloud-pressurized' ||
      archetype === 'micro-puff',
    canFeather: defaults.canFeather,
    sprayPatternTag: defaults.sprayPatternTag,
    coverageEquivalent: defaults.coverageEquivalent,
    sprayAngleDeg: defaults.sprayAngleDeg,
    sprayReach: defaults.sprayReach,
    dropletCount: physics.dropletCount,
    mistFineness: defaults.mistFineness,
    burstDurationMs: defaults.burstDurationMs,
    nozzleColor: '#1E1B18',
    nozzleAccent: '#524940',
    collarColor: '#C9AB7A',
    orificeColor: '#E5DEC9',
    bodyStyle: 'cylinder-classic',
    finishLabel: 'Matte black nozzle',
    capStyle: 'Snap-on cap',
    rating: 4,
    mistTint: '#EFE6D5',
    soundFreqHz: 2600,
    soundDurationSec: 0.24,
    ...overrides,
    physics,
  };
}

// Compute accurate, real-world atomizer behavior per house & specific flagship bottles
export function getAtomizerProfile(item: FragranceItem): AtomizerProfile {
  const house = item.house.toLowerCase();
  const id = item.id.toLowerCase();
  const name = item.name.toLowerCase();
  const blended = getBlendColors(item.featuredNotes, []);
  const mistTint = blended[0] ?? '#EFE6D5';

  // DIOR — Benchmark pressurized aerosol cloud (except Elixir which is a controlled dense micro-puff)
  if (house.includes('dior')) {
    const isElixir = name.includes('elixir');
    const isHomme = name.includes('homme');
    const isEauSauvage = name.includes('eau sauvage');
    if (isElixir) {
      return makeProfile({
        id: 'dior-elixir-puff',
        label: 'Dior Elixir Precision Valve',
        archetype: 'micro-puff',
        mechanism: 'Pressurized Fine-Mist',
        pressurized: true,
        canFeather: true,
        mlPerSpray: 0.085,
        nozzleColor: '#141313',
        nozzleAccent: '#48443F',
        collarColor: '#2B2825',
        orificeColor: '#E5E2DC',
        bodyStyle: 'cylinder-wide',
        finishLabel: 'Soft-matte black · tight micro-orifice',
        capStyle: 'Magnetic CD cap',
        rating: 5,
        realWorldNote:
          'Same silky Dior valve tuned down to a tight, dense micro-puff so the nuclear-strength Elixir oil doesn’t flood your neck.',
        mistTint,
        soundFreqHz: 3350,
        soundDurationSec: 0.24,
      });
    }
    return makeProfile({
      id: isEauSauvage ? 'dior-eau-sauvage' : 'dior-pressurized',
      label: 'Dior Pressurized Atomizer',
      archetype: isEauSauvage ? 'silky-fan' : 'cloud-pressurized',
      mechanism: isEauSauvage ? 'Fine-Mist Standard' : 'Pressurized Fine-Mist',
      pressurized: !isEauSauvage,
      mlPerSpray: isEauSauvage ? 0.10 : 0.125,
      coverageEquivalent: isEauSauvage
        ? '1 push ≈ 1.5 balanced mist'
        : '1 push ≈ 2.5–3 standard sprays (hold to feather)',
      nozzleColor: '#141313',
      nozzleAccent: '#494541',
      collarColor: isHomme ? '#1D1C1B' : '#2C2A28',
      orificeColor: '#ECE8E0',
      bodyStyle: 'cylinder-wide',
      finishLabel: 'Soft-matte black · pressurized micro-orifice',
      capStyle: isHomme ? 'Magnetic rectangular cap' : 'Magnetic CD cap',
      rating: 5,
      realWorldNote: isEauSauvage
        ? 'Classic crisp Dior fan—refined vintage atomization that lays down sharp citrus evenly.'
        : 'The gold standard of designer atomizers. Feather-soft press lets you half-press or hold for a huge, velvety aerosol cloud that hangs in the air.',
      mistTint,
      soundFreqHz: 3250,
      soundDurationSec: 0.36,
    });
  }

  // MANCERA — Legendary "fire-hose" pressurized blast
  if (house.includes('mancera')) {
    return makeProfile({
      id: 'mancera-cannon',
      label: 'Mancera Fire-Hose Sprayer',
      archetype: 'cannon-blast',
      mechanism: 'Pressurized Fine-Mist',
      pressurized: true,
      mlPerSpray: 0.145,
      coverageEquivalent: '1 push ≈ 3+ regular sprays (huge wide cloud)',
      nozzleColor: '#C2A368',
      nozzleAccent: '#F3E1B2',
      collarColor: '#C9AB7A',
      orificeColor: '#1B1712',
      bodyStyle: 'cylinder-wide',
      finishLabel: 'Brushed champagne gold pressurized head',
      capStyle: 'Screw-on / magnetic heavy cap',
      rating: 5,
      realWorldNote:
        'Famous "fire-hose" collector sprayer: a massive, wide pressurized blast filling the whole room in half a second. Hold down to feel it billow.',
      mistTint,
      soundFreqHz: 2850,
      soundDurationSec: 0.44,
    });
  }

  // JEAN PAUL GAULTIER — Huge torso blast / Scandal crown cloud
  if (house.includes('jean paul gaultier')) {
    const isScandal = name.includes('scandal');
    return makeProfile({
      id: isScandal ? 'jpg-scandal' : 'jpg-torso',
      label: isScandal ? 'JPG Scandal Wide Sprayer' : 'JPG High-Output Torso Sprayer',
      archetype: isScandal ? 'cloud-pressurized' : 'cannon-blast',
      mechanism: 'Pressurized Fine-Mist',
      pressurized: true,
      mlPerSpray: isScandal ? 0.115 : 0.135,
      coverageEquivalent: isScandal
        ? '1 push ≈ 2.5 standard sprays'
        : '1 push ≈ 3 standard sprays (hair-trigger blast)',
      nozzleColor: '#1B1A19',
      nozzleAccent: '#5C5751',
      collarColor: isScandal ? '#C9AB7A' : '#B9B5B0',
      orificeColor: '#ECE8E0',
      bodyStyle: 'cylinder-wide',
      finishLabel: isScandal ? 'Matte black · gold ring' : 'Glossy black · metallic torso ring',
      capStyle: isScandal ? 'Sculpted crown cap' : 'Signature pull-clip collar',
      rating: 5,
      realWorldNote: isScandal
        ? 'Effortless pressurized cone tucked under the crown cap—wide velvety cloud built for rich caramel-vetiver blends.'
        : 'One of the widest, loudest bursts in designer perfumery. Pop the collar clip and one quick push blankets your whole upper chest.',
      mistTint,
      soundFreqHz: 3000,
      soundDurationSec: 0.39,
    });
  }

  // FRENCH AVENUE — Famous upgraded pressurized clouds (Liquid Brun, etc.)
  if (house.includes('french avenue')) {
    return makeProfile({
      id: 'french-avenue',
      label: 'French Avenue Pressurized Sprayer',
      archetype: 'cannon-blast',
      mechanism: 'Pressurized Fine-Mist',
      pressurized: true,
      mlPerSpray: 0.125,
      coverageEquivalent: '1 push ≈ 2.5–3 standard sprays',
      nozzleColor: '#C2A264',
      nozzleAccent: '#F3E3B6',
      collarColor: '#C9AB7A',
      orificeColor: '#1F1A14',
      bodyStyle: 'collar-heavy',
      finishLabel: 'Brushed gold pressurized head',
      capStyle: 'Heavy sculpted cap',
      rating: 5,
      realWorldNote:
        'Rivals $250 niche houses: ultra-wide continuous pressurized plume with zero spit or heavy droplets.',
      mistTint,
      soundFreqHz: 3050,
      soundDurationSec: 0.38,
    });
  }

  // TOM FORD — Controlled luxury precision puff
  if (house.includes('tom ford')) {
    const isOmbre = name.includes('ombre') || name.includes('ombré');
    return makeProfile({
      id: 'tom-ford',
      label: 'Tom Ford Precision Atomizer',
      archetype: 'micro-puff',
      mechanism: 'Pressurized Fine-Mist',
      pressurized: true,
      mlPerSpray: 0.095,
      coverageEquivalent: '1 push = tight dense luxury mist',
      nozzleColor: isOmbre ? '#161515' : '#24201C',
      nozzleAccent: isOmbre ? '#4A4642' : '#C9AB7A',
      collarColor: isOmbre ? '#201F1E' : '#C9AB7A',
      orificeColor: '#E5DFD2',
      bodyStyle: 'flush-square',
      finishLabel: isOmbre ? 'Stealth matte black' : 'Black lacquer · gold trim',
      capStyle: 'Weighted architectural cap',
      rating: 4,
      realWorldNote:
        'Weighted luxury press tuned for high oil concentration—a tight, dense velvety puff with zero wet spots or wasted juice.',
      mistTint,
      soundFreqHz: 3100,
      soundDurationSec: 0.25,
    });
  }

  // VIKTOR & ROLF SPICEBOMB — Iconic grenade pull-pin compact burst
  if (house.includes('viktor')) {
    return makeProfile({
      id: 'spicebomb-pin',
      label: 'Spicebomb Grenade Trigger',
      archetype: 'micro-puff',
      mechanism: 'Integrated Trigger',
      pressurized: false,
      mlPerSpray: 0.09,
      coverageEquivalent: '1 push = punchy compact burst',
      nozzleColor: '#222120',
      nozzleAccent: '#5C5853',
      collarColor: '#3A3632',
      orificeColor: '#ECE8E0',
      bodyStyle: 'pin-trigger',
      finishLabel: 'Matte tactical black · pull pin',
      capStyle: 'Safety pull-pin lock',
      rating: 4,
      realWorldNote:
        'Pull the metal grenade pin and press straight down for a crisp, tight, compact burst built to keep intense spice from overwhelming.',
      mistTint,
      soundFreqHz: 2450,
      soundDurationSec: 0.2,
    });
  }

  // RABANNE — 1 Million integrated bar / Invictus trophy / Phantom robot head
  if (house.includes('rabanne')) {
    const isPhantom = name.includes('phantom');
    const isInvictus = name.includes('invictus');
    const isElixirOrRoyal = name.includes('elixir') || name.includes('royal');
    return makeProfile({
      id: isPhantom ? 'rabanne-phantom' : isInvictus ? 'rabanne-invictus' : 'rabanne-1m',
      label: isPhantom
        ? 'Phantom Integrated Head Trigger'
        : isInvictus
          ? 'Invictus Trophy Integrated Spray'
          : '1 Million Gold-Bar Trigger',
      archetype: isElixirOrRoyal ? 'cloud-pressurized' : isPhantom ? 'focused-squirt' : 'silky-fan',
      mechanism: 'Integrated Trigger',
      pressurized: isElixirOrRoyal,
      mlPerSpray: isInvictus ? 0.11 : 0.10,
      nozzleColor: isPhantom ? '#25262A' : isInvictus ? '#A8B0B8' : '#C7A156',
      nozzleAccent: isPhantom ? '#6D727A' : isInvictus ? '#E3E8EE' : '#F3DC9B',
      collarColor: isPhantom ? '#4C5058' : isInvictus ? '#8A939E' : '#A9823C',
      orificeColor: '#191613',
      bodyStyle: 'integrated-trigger',
      finishLabel: isPhantom
        ? 'Chrome robot cap trigger'
        : isInvictus
          ? 'Brushed metallic trophy top'
          : 'Built-in bullion top trigger',
      capStyle: 'Capless integrated button',
      rating: isElixirOrRoyal ? 5 : 4,
      realWorldNote: isPhantom
        ? 'Short, direct visor spray—aim close because the integrated robot trigger pushes a tighter, wetter stream.'
        : isElixirOrRoyal
          ? 'Upgraded Elixir/Royal valve under the bullion top—smooth pressurized cloud with generous coverage.'
          : 'Classic capless integrated trigger built straight into the bottle crown with a clean, snappy fan.',
      mistTint,
      soundFreqHz: isPhantom ? 2150 : 2750,
      soundDurationSec: isElixirOrRoyal ? 0.34 : 0.25,
    });
  }

  // AZZARO — Wanted revolver / Chrome classic wet sprayer
  if (house.includes('azzaro')) {
    const isChrome = name.includes('chrome');
    const isMostWanted = name.includes('most wanted');
    return makeProfile({
      id: isChrome ? 'azzaro-chrome' : 'azzaro-wanted',
      label: isChrome ? 'Chrome Direct Metal Pump' : 'Wanted Revolver Trigger',
      archetype: isChrome ? 'focused-squirt' : isMostWanted ? 'cloud-pressurized' : 'silky-fan',
      mechanism: isChrome ? 'Standard Pump' : 'Integrated Trigger',
      pressurized: isMostWanted,
      mlPerSpray: isMostWanted ? 0.115 : 0.095,
      nozzleColor: isChrome ? '#B8C1C9' : '#2C2A28',
      nozzleAccent: isChrome ? '#EEF3F7' : '#6A6560',
      collarColor: isChrome ? '#8D9AA6' : '#B99862',
      orificeColor: '#151312',
      bodyStyle: isChrome ? 'cylinder-classic' : 'integrated-trigger',
      finishLabel: isChrome ? 'Polished silver collar' : 'Gunmetal chamber trigger',
      capStyle: isChrome ? 'Squared silver cap' : 'Capless revolver cylinder',
      rating: isMostWanted ? 5 : 3,
      realWorldNote: isChrome
        ? 'Classic direct metal pump: narrower, wetter stream than modern pressurized atomizers—great for a quick cooling splash.'
        : isMostWanted
          ? 'Press the top chamber for a surprisingly plush, broad mist that lays down sweet toffee-cardamom effortlessly.'
          : 'Firm revolver-top push delivering a balanced medium spray.',
      mistTint,
      soundFreqHz: isChrome ? 2050 : 2750,
      soundDurationSec: isChrome ? 0.17 : 0.29,
    });
  }

  // HERMÈS — Ultra-fine whisper mist under twist collar
  if (house.includes('hermès') || house.includes('hermes')) {
    return makeProfile({
      id: 'hermes-twist',
      label: 'Hermès Matte Recessed Sprayer',
      archetype: 'cloud-pressurized',
      mechanism: 'Pressurized Fine-Mist',
      pressurized: true,
      mlPerSpray: 0.10,
      nozzleColor: '#1A1817',
      nozzleAccent: '#4C4742',
      collarColor: '#C9BFA8',
      orificeColor: '#DDD6C9',
      bodyStyle: 'recessed-twist',
      finishLabel: 'Recessed matte black capless',
      capStyle: 'Twist-to-unlock collar',
      rating: 5,
      realWorldNote:
        'Whisper-soft French aerosol mist built into the matte shoulder—super airy, dry, and evenly diffused.',
      mistTint,
      soundFreqHz: 3250,
      soundDurationSec: 0.3,
    });
  }

  // GUERLAIN — Fine velvety luxury atomizer
  if (house.includes('guerlain')) {
    return makeProfile({
      id: 'guerlain-fine',
      label: 'Guerlain Precision Fine-Mist',
      archetype: 'cloud-pressurized',
      mechanism: 'Pressurized Fine-Mist',
      pressurized: true,
      mlPerSpray: 0.105,
      nozzleColor: '#1D1A18',
      nozzleAccent: '#4D463F',
      collarColor: '#2B2520',
      orificeColor: '#EBE4D8',
      bodyStyle: 'cylinder-classic',
      finishLabel: 'Matte black textured cap collar',
      capStyle: 'Ribbed weighted cap',
      rating: 5,
      realWorldNote:
        'Silky, feathery French atomization—breaks almond, cherry, and leather into a floating velvet cloud.',
      mistTint,
      soundFreqHz: 3180,
      soundDurationSec: 0.31,
    });
  }

  // RASASI — Hawas/Ice heavy mist cannon vs classic focused pump
  if (house.includes('rasasi')) {
    const isHawas = name.includes('hawas');
    return makeProfile({
      id: isHawas ? 'rasasi-hawas' : 'rasasi-classic',
      label: isHawas ? 'Rasasi Hawas Heavy Sprayer' : 'Rasasi Classic Pump',
      archetype: isHawas ? 'cannon-blast' : 'silky-fan',
      mechanism: isHawas ? 'Pressurized Fine-Mist' : 'Fine-Mist Standard',
      pressurized: isHawas,
      mlPerSpray: isHawas ? 0.125 : 0.10,
      coverageEquivalent: isHawas
        ? '1 push ≈ 2.5–3 standard sprays'
        : '1 push ≈ 1.5 balanced mist',
      nozzleColor: '#252629',
      nozzleAccent: '#7C828C',
      collarColor: isHawas ? '#A7AEB8' : '#C9AB7A',
      orificeColor: '#ECE8E1',
      bodyStyle: 'collar-heavy',
      finishLabel: isHawas ? 'Heavy grey metallic ring' : 'Brushed gold heavy collar',
      capStyle: isHawas ? 'Iconic coiled-metal cap' : 'Weighted magnetic cap',
      rating: isHawas ? 5 : 4,
      realWorldNote: isHawas
        ? 'Massive juicy Hawas plume under the heavy coiled-metal cap—holds up like a pressurized cannon.'
        : 'Reliable Middle Eastern pump producing a smooth, balanced fan.',
      mistTint,
      soundFreqHz: isHawas ? 2900 : 2550,
      soundDurationSec: isHawas ? 0.38 : 0.24,
    });
  }

  // LATTAFA — Khamrah/Honor/Kingdom/Confession/Radio = Pressurized Cloud; Fakhar/Asad/Hayaati/Najdia = Focused Squirt; Qaed/Ramz = Splatty Jet
  if (house.includes('lattafa')) {
    const isCloud =
      name.includes('khamrah') ||
      name.includes('his confession') ||
      name.includes('vintage radio') ||
      name.includes('art of') ||
      name.includes('bade') ||
      name.includes('honor') ||
      name.includes('kingdom') ||
      name.includes('teriaq') ||
      name.includes('eternal oud');
    const isSplatty =
      name.includes('qaed') ||
      name.includes('ramz') ||
      name.includes('oud najdia') ||
      name.includes('najdia');
    return makeProfile({
      id: isCloud ? 'lattafa-pride' : isSplatty ? 'lattafa-budget' : 'lattafa-classic',
      label: isCloud
        ? 'Lattafa Premium Wide Atomizer'
        : isSplatty
          ? 'Lattafa Budget Jet Pump'
          : 'Lattafa Standard Direct Pump',
      archetype: isCloud ? 'cloud-pressurized' : isSplatty ? 'splatty-jet' : 'focused-squirt',
      mlPerSpray: isCloud ? 0.12 : 0.095,
      nozzleColor: isCloud ? '#C4A568' : '#1E1B19',
      nozzleAccent: isCloud ? '#F0DFB2' : '#585049',
      collarColor: isCloud ? '#C9AB7A' : '#A9926E',
      orificeColor: isCloud ? '#1F1B16' : '#E8E3D9',
      bodyStyle: 'collar-heavy',
      finishLabel: isCloud ? 'Gold-plated wide ring' : 'Black nozzle · metallic collar',
      capStyle: 'Heavy sculpted cap',
      rating: isCloud ? 5 : isSplatty ? 2 : 3,
      realWorldNote: isCloud
        ? 'Upgraded wide showcase atomizer—genuinely plush, broad cloud that rivals much pricier designer bottles.'
        : isSplatty
          ? 'Noticeably tighter, slightly sputtery budget pump—shoots a narrow stream with a few heavier stray drops.'
          : 'Direct, slightly narrow everyday Lattafa pump: crisp single push that hits harder in one spot than a wide mist.',
      mistTint,
      soundFreqHz: isCloud ? 3050 : isSplatty ? 1900 : 2150,
      soundDurationSec: isCloud ? 0.34 : 0.17,
    });
  }

  // AFNAN — Supremacy/Turathi/9PM Rebel = Pressurized Cloud; others = Silky Fan
  if (house.includes('afnan')) {
    const isSupremacy =
      name.includes('supremacy') ||
      name.includes('turathi') ||
      name.includes('9pm') ||
      name.includes('not only intense');
    return makeProfile({
      id: 'afnan-wide',
      label: isSupremacy ? 'Afnan Pressurized Wide Nozzle' : 'Afnan Smooth Spray Nozzle',
      archetype: isSupremacy ? 'cloud-pressurized' : 'silky-fan',
      mlPerSpray: isSupremacy ? 0.12 : 0.10,
      nozzleColor: '#222120',
      nozzleAccent: '#69645F',
      collarColor: isSupremacy ? '#C2A366' : '#A9A49E',
      orificeColor: '#EBE6DE',
      bodyStyle: 'cylinder-wide',
      finishLabel: isSupremacy ? 'Gunmetal/gold wide ring' : 'Brushed silver collar',
      capStyle: 'Heavy metal cap',
      rating: isSupremacy ? 5 : 4,
      realWorldNote: isSupremacy
        ? 'Community favorite: effortless wide pressurized cloud that spreads smooth and dry across both shoulders.'
        : 'Smooth, well-behaved daily fan with zero spitting.',
      mistTint,
      soundFreqHz: isSupremacy ? 3100 : 2650,
      soundDurationSec: isSupremacy ? 0.34 : 0.24,
    });
  }

  // ARMAF — Precieux / Limited Edition = Pressurized Cloud; standard CDNIM / Odyssey = Focused Squirt
  if (house.includes('armaf')) {
    const isUpgraded = name.includes('precieux') || name.includes('limited') || name.includes('iconic');
    const isOdyssey = name.includes('odyssey');
    return makeProfile({
      id: isUpgraded ? 'armaf-precieux' : isOdyssey ? 'armaf-odyssey' : 'armaf-standard',
      label: isUpgraded
        ? 'Armaf Upgraded Fine Atomizer'
        : isOdyssey
          ? 'Armaf Odyssey Direct Pump'
          : 'Armaf Club de Nuit Sprayer',
      archetype: isUpgraded ? 'cloud-pressurized' : isOdyssey ? 'splatty-jet' : 'focused-squirt',
      mlPerSpray: isUpgraded ? 0.115 : 0.09,
      nozzleColor: isUpgraded ? '#C4A568' : '#1E1D1C',
      nozzleAccent: isUpgraded ? '#F0DFB2' : '#4E4B47',
      collarColor: isUpgraded ? '#C9AB7A' : '#3C3936',
      orificeColor: isUpgraded ? '#1A1713' : '#EBE6DE',
      bodyStyle: 'cylinder-classic',
      finishLabel: isUpgraded ? 'Brushed gold weighted collar' : 'Matte black heavy neck',
      capStyle: 'Weighted snap cap',
      rating: isUpgraded ? 5 : isOdyssey ? 2 : 3,
      realWorldNote: isUpgraded
        ? 'Big upgrade over standard Club de Nuit: airy pressurized mist with clean zero-drip shutoff.'
        : isOdyssey
          ? 'Shorter, slightly uneven stream under the tall Odyssey cap—hits wet in a narrow line.'
          : 'Notorious snappy, narrow squirt on classic CDN bottles—fires a fast wet beam that hits hard in one spot.',
      mistTint,
      soundFreqHz: isUpgraded ? 3050 : 2050,
      soundDurationSec: isUpgraded ? 0.32 : 0.17,
    });
  }

  // AL HARAMAIN — Heavy gold pressurized mist
  if (house.includes('haramain')) {
    return makeProfile({
      id: 'haramain-gold',
      label: 'Al Haramain Weighted Atomizer',
      archetype: 'cloud-pressurized',
      mlPerSpray: 0.115,
      nozzleColor: '#C9A860',
      nozzleAccent: '#F3DFAC',
      collarColor: '#A98743',
      orificeColor: '#1B1712',
      bodyStyle: 'collar-heavy',
      finishLabel: 'Polished gold collar & tip',
      capStyle: 'Heavy block metal cap',
      rating: 5,
      realWorldNote:
        'Sturdy heavy gold hardware delivering a generous, silky pressurized cloud tuned for dense extraits.',
      mistTint,
      soundFreqHz: 3000,
      soundDurationSec: 0.33,
    });
  }

  // VERSACE — Famously tight, punchy wet squirt (Eros, Dylan Blue, Pour Homme, Eau Fraiche)
  if (house.includes('versace')) {
    const isEros = name.includes('eros');
    return makeProfile({
      id: 'versace-squirt',
      label: isEros ? 'Versace Eros Snap Sprayer' : 'Versace Classic Pump',
      archetype: 'focused-squirt',
      mechanism: 'Standard Pump',
      pressurized: false,
      mlPerSpray: 0.085,
      nozzleColor: isEros ? '#C9AB6B' : '#B8BFC6',
      nozzleAccent: isEros ? '#F2DFAB' : '#EEF2F5',
      collarColor: isEros ? '#9E7E41' : '#8D969F',
      orificeColor: '#191714',
      bodyStyle: 'cylinder-classic',
      finishLabel: isEros ? 'Bright gold Medusa-trim collar' : 'Polished chrome collar',
      capStyle: 'Heavy embossed cap',
      rating: 3,
      realWorldNote:
        'Infamously tighter, wetter squirt than Dior or JPG—shoots a crisp narrow jet with heavier droplets that drop quickly rather than hanging as a cloud.',
      mistTint,
      soundFreqHz: 2100,
      soundDurationSec: 0.16,
    });
  }

  // YVES SAINT LAURENT — Refined silky fan
  if (house.includes('yves saint laurent') || house.includes('ysl')) {
    const isLhomme = name.includes("l'homme") || name.includes('la nuit');
    return makeProfile({
      id: 'ysl-standard',
      label: 'YSL Micro-Mist Sprayer',
      archetype: 'silky-fan',
      mlPerSpray: 0.095,
      nozzleColor: isLhomme ? '#191817' : '#212020',
      nozzleAccent: isLhomme ? '#6A655E' : '#58585B',
      collarColor: isLhomme ? '#C2BCB3' : '#18181A',
      orificeColor: '#EAE6DF',
      bodyStyle: 'cylinder-classic',
      finishLabel: isLhomme ? 'Brushed hex collar · black nozzle' : 'Sleek stealth black cylinder',
      capStyle: isLhomme ? 'Oversized hex cap' : 'Weighted snap cap',
      rating: 4,
      realWorldNote:
        'Tight, refined, symmetrical fan—gives clean controlled sprays without soaking your collar or flooding the air.',
      mistTint,
      soundFreqHz: 2700,
      soundDurationSec: 0.23,
    });
  }

  // ARMANI — ADG = wide silky cloud, SWY = smooth balanced fan
  if (house.includes('armani')) {
    const isSwy = name.includes('stronger with you');
    return makeProfile({
      id: isSwy ? 'armani-swy' : 'armani-adg',
      label: isSwy ? 'Armani SWY Smooth Fine-Mist' : 'Armani ADG Wide Mist',
      archetype: isSwy ? 'silky-fan' : 'cloud-pressurized',
      mlPerSpray: isSwy ? 0.10 : 0.115,
      nozzleColor: isSwy ? '#221F1C' : '#1A1B1C',
      nozzleAccent: isSwy ? '#5E554B' : '#4C5055',
      collarColor: isSwy ? '#6C6259' : '#B5BAC0',
      orificeColor: '#EAE5DC',
      bodyStyle: 'cylinder-classic',
      finishLabel: isSwy ? 'Gunmetal ring · engraved cap' : 'Brushed steel ring · black tip',
      capStyle: isSwy ? 'Signature gunmetal ring cap' : 'Magnetic Armani cap',
      rating: isSwy ? 4 : 5,
      realWorldNote: isSwy
        ? 'Smooth, polite fan under the gunmetal band—balanced output for sweet vanilla-chestnut.'
        : 'Broad, airy aquatic mist that spreads Acqua di Giò’s citrus cleanly with zero harsh jet.',
      mistTint,
      soundFreqHz: isSwy ? 2750 : 3050,
      soundDurationSec: isSwy ? 0.25 : 0.32,
    });
  }

  // VALENTINO — Studded collar silky fan
  if (house.includes('valentino')) {
    return makeProfile({
      id: 'valentino-stud',
      label: 'Valentino Stud-Collar Atomizer',
      archetype: 'silky-fan',
      mlPerSpray: 0.10,
      nozzleColor: '#1B1919',
      nozzleAccent: '#4C4646',
      collarColor: '#2B2626',
      orificeColor: '#E5DFD7',
      bodyStyle: 'cylinder-classic',
      finishLabel: 'Matte black Rockstud collar',
      capStyle: 'Open collar clip / capless',
      rating: 4,
      realWorldNote:
        'Capless Rockstud-ring neck with a crisp balanced fan—smooth coverage and zero leakage.',
      mistTint,
      soundFreqHz: 2780,
      soundDurationSec: 0.24,
    });
  }

  // PRADA — Crisp European silky fan
  if (house.includes('prada')) {
    const isOcean =
      name.includes('ocean') ||
      name.includes('carbon') ||
      name.includes('black') ||
      name.includes('sport');
    return makeProfile({
      id: 'prada-sleek',
      label: isOcean ? 'Prada Luna Rossa Trigger' : "Prada L'Homme Fine Sprayer",
      archetype: 'silky-fan',
      mechanism: isOcean ? 'Integrated Trigger' : 'Fine-Mist Standard',
      mlPerSpray: 0.095,
      nozzleColor: '#1C1D1F',
      nozzleAccent: '#52555A',
      collarColor: isOcean ? '#8B2623' : '#C8CCD0',
      orificeColor: '#EFECE6',
      bodyStyle: isOcean ? 'integrated-trigger' : 'cylinder-classic',
      finishLabel: isOcean ? 'Signature red-stripe collar' : 'Polished silver ring',
      capStyle: isOcean ? 'Capless integrated button' : 'Flat architectural cap',
      rating: 4,
      realWorldNote:
        'Refined European precision—clean feathery fan that never pools or spatters on dress shirts.',
      mistTint,
      soundFreqHz: 2750,
      soundDurationSec: 0.22,
    });
  }

  // CAROLINA HERRERA
  if (house.includes('carolina herrera')) {
    return makeProfile({
      id: 'ch-integrated',
      label: 'Carolina Herrera Integrated Trigger',
      archetype: 'silky-fan',
      mechanism: 'Integrated Trigger',
      mlPerSpray: 0.095,
      nozzleColor: '#171718',
      nozzleAccent: '#48484E',
      collarColor: '#C9AB7A',
      orificeColor: '#F0EBE3',
      bodyStyle: 'integrated-trigger',
      finishLabel: 'Sculpted top integrated nozzle',
      capStyle: 'Capless built-in trigger',
      rating: 4,
      realWorldNote:
        'Hidden cleanly inside the sculptural silhouette—firm click releasing a steady forward fan.',
      mistTint,
      soundFreqHz: 2650,
      soundDurationSec: 0.23,
    });
  }

  // NAUTICA / HALLOWEEN / BENTLEY / DAVIDOFF / classic budget wet jets
  if (
    house.includes('nautica') ||
    house.includes('halloween') ||
    house.includes('bentley') ||
    house.includes('davidoff')
  ) {
    return makeProfile({
      id: `${id}-budget-jet`,
      label: `${item.house} Basic Direct Pump`,
      archetype: 'splatty-jet',
      mechanism: 'Standard Pump',
      pressurized: false,
      mlPerSpray: 0.09,
      nozzleColor: '#252423',
      nozzleAccent: '#585552',
      collarColor: '#B5BAC0',
      orificeColor: '#EBE6DF',
      bodyStyle: 'cylinder-classic',
      finishLabel: 'Simple molded tip · metal collar',
      capStyle: 'Lightweight snap cap',
      rating: 2,
      realWorldNote:
        'Textbook budget sprayer: fires a narrow, wet, slightly splatty squirt with heavier droplets that fall quickly instead of floating as mist.',
      mistTint,
      soundFreqHz: 1850,
      soundDurationSec: 0.16,
    });
  }

  // GIVENCHY
  if (house.includes('givenchy')) {
    return makeProfile({
      id: 'givenchy-gentleman',
      label: 'Givenchy Tailored Atomizer',
      archetype: 'cloud-pressurized',
      mlPerSpray: 0.105,
      nozzleColor: '#191818',
      nozzleAccent: '#4C4845',
      collarColor: '#2B2825',
      orificeColor: '#E8E3DB',
      bodyStyle: 'cylinder-classic',
      finishLabel: 'Matte black tailored collar',
      capStyle: 'Weighted lacquer cap',
      rating: 5,
      realWorldNote:
        'Silky, whisper-smooth release tailored to iris and reserve woods—very even floating diffusion.',
      mistTint,
      soundFreqHz: 3000,
      soundDurationSec: 0.29,
    });
  }

  // DOLCE & GABBANA — K / The One / Light Blue
  if (house.includes('dolce')) {
    const isLightBlue = name.includes('light blue');
    return makeProfile({
      id: isLightBlue ? 'dg-light-blue' : 'dg-classic',
      label: isLightBlue ? 'D&G Light Blue Direct Pump' : 'D&G Classic Fine Atomizer',
      archetype: isLightBlue ? 'focused-squirt' : 'silky-fan',
      mlPerSpray: 0.09,
      nozzleColor: name.includes('k ') ? '#B9985A' : '#1E1B18',
      nozzleAccent: '#585049',
      collarColor: '#C2A366',
      orificeColor: '#EAE4DA',
      bodyStyle: 'cylinder-classic',
      finishLabel: name.includes('k ') ? 'Gold crown-collar nozzle' : 'Minimalist gold/black collar',
      capStyle: 'Heavy sculpted cap',
      rating: isLightBlue ? 3 : 4,
      realWorldNote: isLightBlue
        ? 'Brisk narrow spray that puts a cool wet burst of grapefruit-marine right where you aim.'
        : 'Crisp Italian pump with comfortable travel and a refined medium mist fan.',
      mistTint,
      soundFreqHz: isLightBlue ? 2150 : 2650,
      soundDurationSec: isLightBlue ? 0.18 : 0.23,
    });
  }

  // BURBERRY
  if (house.includes('burberry')) {
    return makeProfile({
      id: 'burberry-classic',
      label: 'Burberry Architectural Sprayer',
      archetype: 'silky-fan',
      mlPerSpray: 0.095,
      nozzleColor: '#1D1A18',
      nozzleAccent: '#585049',
      collarColor: '#B89B63',
      orificeColor: '#ECE7DF',
      bodyStyle: 'cylinder-classic',
      finishLabel: 'Brushed black · embossed cap',
      capStyle: 'Heavy snap cap',
      rating: 4,
      realWorldNote:
        'Clean, well-engineered fan delivering balanced daily coverage with smooth trigger resistance.',
      mistTint,
      soundFreqHz: 2680,
      soundDurationSec: 0.24,
    });
  }

  // MONTBLANC / HUGO BOSS / COACH / POLO / ISSEY MIYAKE — direct crisp everyday squirts
  if (
    house.includes('montblanc') ||
    house.includes('hugo boss') ||
    house.includes('coach') ||
    house.includes('ralph lauren') ||
    house.includes('issey')
  ) {
    const isCoach = house.includes('coach');
    return makeProfile({
      id: isCoach ? 'coach-twist' : 'designer-daily',
      label: isCoach ? 'Coach Twist-Lock Sprayer' : `${item.house} Direct Pump`,
      archetype: 'focused-squirt',
      mechanism: isCoach ? 'Integrated Trigger' : 'Standard Pump',
      mlPerSpray: 0.09,
      nozzleColor: '#1F1E1E',
      nozzleAccent: '#565555',
      collarColor: '#B8BEC4',
      orificeColor: '#EAE6DF',
      bodyStyle: isCoach ? 'recessed-twist' : 'cylinder-classic',
      finishLabel: isCoach ? 'Turn-lock gunmetal top' : 'Polished metal collar',
      capStyle: isCoach ? 'Capless turn-lock nozzle' : 'Snap-fit cap',
      rating: 3,
      realWorldNote: isCoach
        ? 'Twist the top nozzle 90° to unlock—snappy, narrow everyday squirt ideal for quick gym-bag use.'
        : 'Direct, punchy daily-driver squirt with quick shutoff and tighter cone than pressurized luxury bottles.',
      mistTint,
      soundFreqHz: 2150,
      soundDurationSec: 0.18,
    });
  }

  // KHADLAJ / DUMONT — punchy wide clouds
  if (house.includes('khadlaj') || house.includes('dumont')) {
    return makeProfile({
      id: `${id}-me-cloud`,
      label: `${item.house} Wide Mist Sprayer`,
      archetype: 'cloud-pressurized',
      mlPerSpray: 0.12,
      nozzleColor: '#C2A368',
      nozzleAccent: '#EFE0B2',
      collarColor: '#C9AB7A',
      orificeColor: '#1E1A15',
      bodyStyle: 'collar-heavy',
      finishLabel: 'Gold wide pressurized collar',
      capStyle: 'Heavy sculpted cap',
      rating: 5,
      realWorldNote:
        'Surprisingly plush wide pressurized cloud—generous coverage with smooth feathering.',
      mistTint,
      soundFreqHz: 3000,
      soundDurationSec: 0.34,
    });
  }

  // Remaining houses fallback (varied realistically between silky fan & focused squirt)
  const isME = house.includes('maison alhambra') || house.includes('paris corner') || house.includes('zimaya');
  return makeProfile({
    id: `${id}-default`,
    label: `${item.house} Atomizer`,
    archetype: isME ? 'focused-squirt' : 'silky-fan',
    mlPerSpray: isME ? 0.095 : 0.10,
    nozzleColor: '#1E1B18',
    nozzleAccent: '#564E46',
    collarColor: isME ? '#C9AB7A' : '#B5BAC0',
    orificeColor: '#EAE5DC',
    bodyStyle: 'cylinder-classic',
    finishLabel: isME ? 'Black nozzle · gold collar' : 'Black nozzle · silver collar',
    capStyle: 'Weighted snap cap',
    rating: isME ? 3 : 4,
    realWorldNote: isME
      ? 'Crisp, narrower direct pump common on middle-eastern clones—aim 6–8 inches back so it spreads evenly.'
      : 'Reliable balanced everyday sprayer with smooth travel and even dispersion.',
    mistTint,
    soundFreqHz: isME ? 2150 : 2650,
    soundDurationSec: isME ? 0.18 : 0.24,
  });
}

// Reference comparison presets so users can immediately see the difference in spray physics
export function getComparisonPreset(mode: 'dior-cloud' | 'nautica-squirt'): AtomizerProfile {
  if (mode === 'dior-cloud') {
    return makeProfile({
      id: 'compare-dior',
      label: 'Reference: Dior Sauvage Cloud',
      archetype: 'cloud-pressurized',
      mlPerSpray: 0.125,
      coverageEquivalent: 'Reference pressurized aerosol cloud',
      nozzleColor: '#141313',
      nozzleAccent: '#4A4540',
      collarColor: '#2B2825',
      orificeColor: '#EAE6DE',
      bodyStyle: 'cylinder-wide',
      finishLabel: 'Soft-matte black pressurized',
      capStyle: 'Magnetic CD cap',
      rating: 5,
      realWorldNote: 'Benchmark pressurized cloud: hangs in the air like velvety hairspray and feathers continuously when held.',
      mistTint: '#DCE8F5',
      soundFreqHz: 3250,
      soundDurationSec: 0.36,
    });
  }
  return makeProfile({
    id: 'compare-nautica',
    label: 'Reference: Nautica Voyage Squirt',
    archetype: 'splatty-jet',
    mechanism: 'Standard Pump',
    pressurized: false,
    mlPerSpray: 0.09,
    coverageEquivalent: 'Reference basic wet jet',
    nozzleColor: '#252423',
    nozzleAccent: '#585552',
    collarColor: '#B5BAC0',
    orificeColor: '#EBE6DF',
    bodyStyle: 'cylinder-classic',
    finishLabel: 'Simple molded tip · metal collar',
    capStyle: 'Lightweight snap cap',
    rating: 2,
    realWorldNote: 'Reference budget squirt: narrow wet stream with heavy arcing droplets that drop straight down fast.',
    mistTint: '#CFE6F2',
    soundFreqHz: 1850,
    soundDurationSec: 0.16,
  });
}

// Synthesize distinct real-world spray audio per archetype using Web Audio API
export function playSpraySound(profile: AtomizerProfile): void {
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;

    const ctx = new AudioCtx();
    const now = ctx.currentTime;

    const fireNoise = (startOffset: number, dur: number, freqStart: number, freqEnd: number, q: number, peak: number) => {
      const bufferSize = Math.max(256, Math.floor(ctx.sampleRate * dur));
      const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i += 1) {
        data[i] = Math.random() * 2 - 1;
      }

      const noise = ctx.createBufferSource();
      noise.buffer = buffer;

      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(freqStart, now + startOffset);
      filter.frequency.exponentialRampToValueAtTime(freqEnd, now + startOffset + dur);
      filter.Q.setValueAtTime(q, now + startOffset);

      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.001, now + startOffset);
      gain.gain.linearRampToValueAtTime(peak, now + startOffset + Math.min(0.025, dur * 0.15));
      gain.gain.exponentialRampToValueAtTime(0.001, now + startOffset + dur);

      noise.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);

      noise.start(now + startOffset);
      noise.stop(now + startOffset + dur);
    };

    const a = profile.archetype;
    if (a === 'cannon-blast') {
      // Deep roaring pressurized blast + high silky hiss
      fireNoise(0, 0.44, 1400, 900, 0.65, 0.16);
      fireNoise(0.01, 0.46, 3600, 5200, 0.85, 0.12);
    } else if (a === 'cloud-pressurized') {
      // Smooth airy hairspray-fine continuous cloud
      fireNoise(0, 0.36, 3200, 4600, 0.75, 0.13);
    } else if (a === 'micro-puff') {
      // Crisp short precision tshh
      fireNoise(0, 0.21, 3100, 4200, 1.1, 0.11);
    } else if (a === 'silky-fan') {
      // Balanced soft swoosh
      fireNoise(0, 0.25, 2500, 3400, 1.0, 0.11);
    } else if (a === 'focused-squirt') {
      // Punchy wet short squirt
      fireNoise(0, 0.14, 1900, 1300, 1.8, 0.15);
      fireNoise(0, 0.08, 4200, 2200, 2.2, 0.07);
    } else {
      // Splatty uneven double-spurt
      fireNoise(0, 0.09, 1700, 1100, 1.9, 0.14);
      fireNoise(0.085, 0.11, 1950, 1050, 1.7, 0.11);
    }

    window.setTimeout(() => {
      ctx.close().catch(() => {});
    }, 620);
  } catch {
    // Ignore autoplay/Web Audio restrictions
  }
}
