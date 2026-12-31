import type { FragranceItem } from './catalog';

export type TempBand = 'winter' | 'cool' | 'warm' | 'hot';
export type ClimateMood = 'happy' | 'neutral' | 'sad';

export interface CityEntry {
  name: string;
  typicalTempF: number;
}

export interface StateEntry {
  name: string;
  cities: CityEntry[];
}

export interface CountryEntry {
  name: string;
  states: StateEntry[];
}

export const CLIMATE_LOCATIONS: CountryEntry[] = [
  {
    name: 'United States',
    states: [
      {
        name: 'California',
        cities: [
          { name: 'Los Angeles', typicalTempF: 75 },
          { name: 'San Francisco', typicalTempF: 58 },
          { name: 'San Diego', typicalTempF: 72 },
          { name: 'Palm Springs', typicalTempF: 94 },
        ],
      },
      {
        name: 'Florida',
        cities: [
          { name: 'Miami', typicalTempF: 88 },
          { name: 'Orlando', typicalTempF: 86 },
          { name: 'Tampa', typicalTempF: 84 },
        ],
      },
      {
        name: 'New York',
        cities: [
          { name: 'New York City', typicalTempF: 52 },
          { name: 'Buffalo', typicalTempF: 29 },
          { name: 'Albany', typicalTempF: 34 },
        ],
      },
      {
        name: 'Texas',
        cities: [
          { name: 'Houston', typicalTempF: 90 },
          { name: 'Austin', typicalTempF: 85 },
          { name: 'Dallas', typicalTempF: 82 },
        ],
      },
      {
        name: 'Illinois',
        cities: [
          { name: 'Chicago', typicalTempF: 31 },
          { name: 'Springfield', typicalTempF: 44 },
        ],
      },
      {
        name: 'Colorado',
        cities: [
          { name: 'Denver', typicalTempF: 33 },
          { name: 'Aspen', typicalTempF: 20 },
          { name: 'Boulder', typicalTempF: 40 },
        ],
      },
      {
        name: 'Arizona',
        cities: [
          { name: 'Phoenix', typicalTempF: 98 },
          { name: 'Scottsdale', typicalTempF: 95 },
          { name: 'Flagstaff', typicalTempF: 35 },
        ],
      },
      {
        name: 'Washington',
        cities: [
          { name: 'Seattle', typicalTempF: 50 },
          { name: 'Spokane', typicalTempF: 34 },
        ],
      },
      {
        name: 'Georgia',
        cities: [
          { name: 'Atlanta', typicalTempF: 70 },
          { name: 'Savannah', typicalTempF: 79 },
        ],
      },
      {
        name: 'Michigan',
        cities: [
          { name: 'Detroit', typicalTempF: 30 },
          { name: 'Grand Rapids', typicalTempF: 28 },
        ],
      },
      {
        name: 'Nevada',
        cities: [
          { name: 'Las Vegas', typicalTempF: 92 },
          { name: 'Reno', typicalTempF: 42 },
        ],
      },
    ],
  },
  {
    name: 'Canada',
    states: [
      {
        name: 'Ontario',
        cities: [
          { name: 'Toronto', typicalTempF: 28 },
          { name: 'Ottawa', typicalTempF: 22 },
        ],
      },
      {
        name: 'British Columbia',
        cities: [
          { name: 'Vancouver', typicalTempF: 48 },
          { name: 'Whistler', typicalTempF: 24 },
        ],
      },
      {
        name: 'Quebec',
        cities: [
          { name: 'Montreal', typicalTempF: 25 },
          { name: 'Quebec City', typicalTempF: 19 },
        ],
      },
      {
        name: 'Alberta',
        cities: [
          { name: 'Calgary', typicalTempF: 21 },
          { name: 'Banff', typicalTempF: 16 },
        ],
      },
    ],
  },
  {
    name: 'United Kingdom',
    states: [
      {
        name: 'England',
        cities: [
          { name: 'London', typicalTempF: 51 },
          { name: 'Manchester', typicalTempF: 47 },
          { name: 'Brighton', typicalTempF: 56 },
        ],
      },
      {
        name: 'Scotland',
        cities: [
          { name: 'Edinburgh', typicalTempF: 43 },
          { name: 'Glasgow', typicalTempF: 44 },
        ],
      },
    ],
  },
  {
    name: 'United Arab Emirates',
    states: [
      {
        name: 'Dubai',
        cities: [
          { name: 'Dubai', typicalTempF: 99 },
          { name: 'Palm Jumeirah', typicalTempF: 96 },
        ],
      },
      {
        name: 'Abu Dhabi',
        cities: [{ name: 'Abu Dhabi', typicalTempF: 97 }],
      },
    ],
  },
  {
    name: 'France',
    states: [
      {
        name: 'Île-de-France',
        cities: [{ name: 'Paris', typicalTempF: 53 }],
      },
      {
        name: "Provence-Alpes-Côte d'Azur",
        cities: [
          { name: 'Nice', typicalTempF: 76 },
          { name: 'Grasse', typicalTempF: 72 },
        ],
      },
    ],
  },
  {
    name: 'Australia',
    states: [
      {
        name: 'New South Wales',
        cities: [{ name: 'Sydney', typicalTempF: 78 }],
      },
      {
        name: 'Victoria',
        cities: [{ name: 'Melbourne', typicalTempF: 61 }],
      },
      {
        name: 'Queensland',
        cities: [{ name: 'Brisbane', typicalTempF: 85 }],
      },
    ],
  },
  {
    name: 'Mexico',
    states: [
      {
        name: 'Quintana Roo',
        cities: [
          { name: 'Cancún', typicalTempF: 89 },
          { name: 'Tulum', typicalTempF: 87 },
        ],
      },
      {
        name: 'CDMX',
        cities: [{ name: 'Mexico City', typicalTempF: 68 }],
      },
    ],
  },
  {
    name: 'Japan',
    states: [
      {
        name: 'Tokyo',
        cities: [{ name: 'Tokyo', typicalTempF: 57 }],
      },
      {
        name: 'Hokkaido',
        cities: [{ name: 'Sapporo', typicalTempF: 26 }],
      },
      {
        name: 'Osaka',
        cities: [{ name: 'Osaka', typicalTempF: 64 }],
      },
    ],
  },
  {
    name: 'Germany',
    states: [
      {
        name: 'Berlin',
        cities: [{ name: 'Berlin', typicalTempF: 43 }],
      },
      {
        name: 'Bavaria',
        cities: [{ name: 'Munich', typicalTempF: 36 }],
      },
    ],
  },
  {
    name: 'Brazil',
    states: [
      {
        name: 'Rio de Janeiro',
        cities: [{ name: 'Rio de Janeiro', typicalTempF: 88 }],
      },
      {
        name: 'São Paulo',
        cities: [{ name: 'São Paulo', typicalTempF: 74 }],
      },
    ],
  },
];

export function getTempBand(tempF: number): TempBand {
  if (tempF <= 36) return 'winter';
  if (tempF <= 60) return 'cool';
  if (tempF <= 81) return 'warm';
  return 'hot';
}

export function getTempBandMeta(band: TempBand) {
  switch (band) {
    case 'winter':
      return {
        label: 'Freezing / Snow',
        outfitMen: 'Beanie, scarf & mittens building a snowman',
        outfitWomen: 'Cozy winter beanie, scarf & mittens building a snowman',
        rangeF: '0–36°F',
      };
    case 'cool':
      return {
        label: 'Mild Cold',
        outfitMen: 'Jacket, wool beanie & scarf',
        outfitWomen: 'Tailored wool coat, beret & scarf',
        rangeF: '37–60°F',
      };
    case 'warm':
      return {
        label: 'Warm & Sunny',
        outfitMen: 'Tank top, shorts & shades',
        outfitWomen: 'Sleeveless top, skirt & shades',
        rangeF: '61–81°F',
      };
    case 'hot':
      return {
        label: 'Hot Beach Heat',
        outfitMen: 'Beach chair, swim shorts & sunglasses',
        outfitWomen: 'Beach chair, sundress, sunhat & sunglasses',
        rangeF: '82°F+',
      };
  }
}

export function fToC(f: number): number {
  return Math.round(((f - 32) * 5) / 9);
}

export interface ScentClimateProfile {
  isFruity: boolean;
  isFreshAquatic: boolean;
  isCitrus: boolean;
  isHeavyWarm: boolean;
  isSweetGourmand: boolean;
  isOudLeatherSmoke: boolean;
  isFloralVersatile: boolean;
  warmScore: number; // -2 (very cold weather suited) to +2 (very hot weather suited)
  bestSeasonText: string;
  idealTempRangeF: string;
}

export function analyzeScentClimate(item: FragranceItem): ScentClimateProfile {
  const family = item.family.toLowerCase();
  const season = item.season.toLowerCase();
  const notes = [
    ...item.featuredNotes,
    ...item.notes.top,
    ...item.notes.heart,
    ...item.notes.base,
  ]
    .join(' ')
    .toLowerCase();

  const isFruity =
    /fruit|pineapple|apple|mango|peach|pear|berry|blackberry|raspberry|plum|watermelon|melon|cherry|coconut|lychee|blackcurrant|passion/.test(
      `${family} ${notes}`,
    );
  const isFreshAquatic =
    /aquatic|marine|sea|water|ozonic|mint|blue|fresh|cucumber|rain|calone/.test(
      `${family} ${notes}`,
    );
  const isCitrus =
    /citrus|bergamot|lemon|lime|grapefruit|orange|mandarin|yuzu|neroli|verbena|citron/.test(
      `${family} ${notes}`,
    );
  const isOudLeatherSmoke =
    /oud|agarwood|leather|suede|smoke|incense|tobacco|birch tar|myrrh|frankincense|labdanum/.test(
      `${family} ${notes}`,
    );
  const isSweetGourmand =
    /vanilla|gourmand|caramel|praline|coffee|cocoa|chocolate|honey|sugar|tonka|cinnamon|chestnut|rum|boozy|whiskey|cognac|date|marshmallows?/.test(
      `${family} ${notes}`,
    );
  const isHeavyWarm =
    /amber|oriental|spicy|spice|oud|leather|tobacco|gourmand|sweet/.test(family) ||
    isOudLeatherSmoke ||
    (isSweetGourmand && item.longevity >= 4);
  const isFloralVersatile =
    /floral|iris|lavender|rose|jasmine|violet/.test(`${family} ${notes}`);

  // Determine natural weather alignment score (-2 = deep winter, +2 = high summer heat)
  let warmScore = 0;
  if (season.includes('summer') || season.includes('spring')) warmScore += 1.25;
  if (season.includes('hot')) warmScore += 0.6;
  if (season.includes('winter') || season.includes('fall') || season.includes('autumn')) {
    warmScore -= 1.3;
  }
  if (season.includes('evening') || season.includes('night')) warmScore -= 0.4;
  if (isFreshAquatic) warmScore += 0.75;
  if (isCitrus && !isOudLeatherSmoke) warmScore += 0.45;
  if (isFruity && !isHeavyWarm) warmScore += 0.65;
  if (isOudLeatherSmoke) warmScore -= 0.85;
  if (isSweetGourmand && !isFreshAquatic) warmScore -= 0.65;
  if (item.concentration.toLowerCase().includes('elixir') || item.concentration.toLowerCase().includes('extrait')) {
    warmScore -= 0.35;
  }
  warmScore = Math.max(-2, Math.min(2, warmScore));

  let bestSeasonText = item.season;
  let idealTempRangeF = '55–78°F';
  if (warmScore >= 1.15) {
    bestSeasonText = 'Spring & Summer days (warm to hot)';
    idealTempRangeF = '70–95°F';
  } else if (warmScore >= 0.35) {
    bestSeasonText = 'Spring, Summer & mild early Fall';
    idealTempRangeF = '62–82°F';
  } else if (warmScore <= -1.1) {
    bestSeasonText = 'Fall & Winter (cold days and cool nights)';
    idealTempRangeF = '20–55°F';
  } else if (warmScore <= -0.35) {
    bestSeasonText = 'Cool Fall, Winter & evening wear';
    idealTempRangeF = '35–62°F';
  } else {
    bestSeasonText = 'Year-round versatility (day to night)';
    idealTempRangeF = '48–80°F';
  }

  return {
    isFruity,
    isFreshAquatic,
    isCitrus,
    isHeavyWarm,
    isSweetGourmand,
    isOudLeatherSmoke,
    isFloralVersatile,
    warmScore,
    bestSeasonText,
    idealTempRangeF,
  };
}

export interface ClimateEvaluation {
  band: TempBand;
  mood: ClimateMood;
  headline: string;
  whyText: string;
  whenToWearText: string;
  recommendedSprays: string;
  idealTempRangeF: string;
  matchScore: number; // 15–98
  alternatives: FragranceItem[];
}

export function evaluateClimateMatch(
  item: FragranceItem,
  tempF: number,
  cityLabel: string,
  catalog: FragranceItem[],
): ClimateEvaluation {
  const band = getTempBand(tempF);
  const profile = analyzeScentClimate(item);

  let mood: ClimateMood = 'happy';
  let headline = '';
  let whyText = '';
  let recommendedSprays = '3–4 sprays';
  let matchScore = 88;

  if (band === 'winter') {
    if (profile.isFruity && !profile.isHeavyWarm) {
      mood = 'sad';
      matchScore = 24;
      headline = `Poor match for snowy ${tempF}°F in ${cityLabel}`;
      whyText = `Bright fruity notes need warmth to bloom off your skin. In freezing snow, ${item.name} turns thin, sharp, and muted — the juicy opening dies out fast and barely projects through coats and scarves.`;
      recommendedSprays = 'Skip if possible (or 5+ sprays indoors only)';
    } else if (profile.isFreshAquatic || (profile.isCitrus && !profile.isHeavyWarm)) {
      mood = 'sad';
      matchScore = 28;
      headline = `Too chilly for this fresh scent at ${tempF}°F`;
      whyText = `Crisp aquatic and citrus molecules evaporate poorly in freezing weather. Instead of feeling refreshing, ${item.name} will smell cold, metallic, and faint in ${cityLabel}.`;
      recommendedSprays = 'Save it for warmer weather (or indoor office)';
    } else if (profile.isHeavyWarm || profile.warmScore <= -0.5) {
      mood = 'happy';
      matchScore = 96;
      headline = `Elite winter pick for ${tempF}°F in ${cityLabel}`;
      whyText = `Cold air slows down evaporation and keeps heavy spices, vanilla, amber, and woods rich and cozy instead of overwhelming — ${item.name} shines through winter jackets effortlessly.`;
      recommendedSprays = '3–4 sprays (1 on neck, 2 on chest/coat collar)';
    } else {
      mood = 'neutral';
      matchScore = 66;
      headline = `Workable in ${tempF}°F, better indoors`;
      whyText = `${item.name} sits in the middle — it holds up okay indoors or in heated rooms, though freezing outdoor wind will shorten its trail compared to deeper amber or oud scents.`;
      recommendedSprays = '4–5 sprays under your jacket';
    }
  } else if (band === 'cool') {
    if (profile.isFreshAquatic && !profile.isHeavyWarm) {
      mood = 'sad';
      matchScore = 44;
      headline = `A bit too crisp for mild cold ${tempF}°F`;
      whyText = `At ${tempF}°F without sun, pure aquatic/summer-fresh scents feel flat and sharp instead of cooling. You’ll get way better performance once temperatures climb past 65°F.`;
      recommendedSprays = '2–3 sprays indoors only';
    } else if (profile.isFruity && !profile.isHeavyWarm && tempF < 50) {
      mood = 'sad';
      matchScore = 48;
      headline = `Chilly air mutes fruity brightness at ${tempF}°F`;
      whyText = `Light fruity sprays need moderate skin warmth to radiate nicely. In cool ${tempF}°F weather, the sweet fruit notes stay flat and close to your sweater.`;
      recommendedSprays = '4 sprays closer to warm pulse points';
    } else if (profile.warmScore <= 0.4) {
      mood = 'happy';
      matchScore = 93;
      headline = `Perfect mild-cold weather match at ${tempF}°F`;
      whyText = `Crisp jacket weather is prime time for ${item.name} — cool air softens the richness so spices, woods, iris, or amber leave an addictive, effortless trail.`;
      recommendedSprays = '3–4 sprays';
    } else {
      mood = 'neutral';
      matchScore = 72;
      headline = `Decent daytime wear at ${tempF}°F`;
      whyText = `You can pull off ${item.name} in ${cityLabel} during sunny afternoons, though its vibrant notes will truly wake up when temperatures hit the upper 60s+.`;
      recommendedSprays = '3–4 sprays';
    }
  } else if (band === 'warm') {
    if (profile.isOudLeatherSmoke && item.longevity >= 5 && tempF >= 74) {
      mood = 'sad';
      matchScore = 42;
      headline = `Too heavy for warm ${tempF}°F daytime`;
      whyText = `Strong oud, leather, and smoky notes amplify fast in warm air. Wearing ${item.name} at ${tempF}°F in ${cityLabel} can feel suffocating up close — save it for cool nights.`;
      recommendedSprays = 'Max 1 spray (if wearing at all)';
    } else if (profile.isSweetGourmand && !profile.isFruity && tempF >= 76) {
      mood = 'neutral';
      matchScore = 62;
      headline = `Go light on sprays at ${tempF}°F`;
      whyText = `Sweet gourmand notes heat up quickly in the mid-70s+. ${item.name} can still work for evening hangouts in ${cityLabel}, just keep sprays low so it doesn’t turn syrupy.`;
      recommendedSprays = '1–2 light sprays max';
    } else {
      mood = 'happy';
      matchScore = 94;
      headline = `Great match for warm ${tempF}°F in ${cityLabel}`;
      whyText = `Warm, breezy weather lets ${item.name} unfold naturally — bright opening notes sparkle while the heart and base radiate smoothly without ever feeling heavy.`;
      recommendedSprays = '3–4 sprays';
    }
  } else {
    // Hot / beach heat (82°F+)
    if (profile.isOudLeatherSmoke || (profile.isSweetGourmand && !profile.isFreshAquatic)) {
      mood = 'sad';
      matchScore = 22;
      headline = `Way too heavy for blazing ${tempF}°F heat`;
      whyText = `High heat supercharges heavy vanilla, spice, amber, and oud molecules — making ${item.name} feel cloying, syrupy, and overpowering on sweaty skin in ${cityLabel}.`;
      recommendedSprays = 'Skip for daytime (save for AC nights)';
    } else if (profile.isFruity || profile.isFreshAquatic || profile.isCitrus) {
      mood = 'happy';
      matchScore = 97;
      headline = `Made for blazing ${tempF}°F beach heat`;
      whyText = `High summer heat lifts bright fruity, citrus, and aquatic notes straight off your skin so ${item.name} smells ultra-refreshing, juicy, and effortless all day in ${cityLabel}.`;
      recommendedSprays = '4–5 sprays (reapply after swimming)';
    } else if (profile.warmScore <= -0.4) {
      mood = 'sad';
      matchScore = 34;
      headline = `Too dense for hot ${tempF}°F weather`;
      whyText = `Designed for cooler air, ${item.name} turns heavy and fatiguing under strong sun. Switch to a crisp citrus, fruity, or aquatic pick until the temperature drops.`;
      recommendedSprays = '1 tiny spray indoors only';
    } else {
      mood = 'neutral';
      matchScore = 68;
      headline = `Playable in ${tempF}°F with lighter sprays`;
      whyText = `Go easy on the trigger at ${tempF}°F — ${item.name} works okay in air-conditioned spaces, though brighter fresh scents handle direct beach sun much better.`;
      recommendedSprays = '2 light sprays';
    }
  }

  // Pick 2 better-matched alternatives from catalog (matching gender when possible)
  const targetWarm = band === 'winter' ? -1.4 : band === 'cool' ? -0.5 : band === 'warm' ? 0.65 : 1.45;
  const alternatives = catalog
    .filter((candidate) => candidate.id !== item.id && candidate.stock > 0)
    .map((candidate) => {
      const cp = analyzeScentClimate(candidate);
      const dist = Math.abs(cp.warmScore - targetWarm);
      const genderBonus = candidate.gender === item.gender ? -0.35 : 0;
      return { candidate, score: dist + genderBonus };
    })
    .sort((a, b) => a.score - b.score)
    .slice(0, 2)
    .map((x) => x.candidate);

  return {
    band,
    mood,
    headline,
    whyText,
    whenToWearText: `Best worn in: ${profile.bestSeasonText} (ideal ${profile.idealTempRangeF}).`,
    recommendedSprays,
    idealTempRangeF: profile.idealTempRangeF,
    matchScore,
    alternatives,
  };
}
