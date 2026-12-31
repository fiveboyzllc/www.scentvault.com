import type { FragranceItem } from './catalog';
import { getAtomizerProfile } from './atomizers';
import { getBlendColors } from './fragranceBuilder';

export interface LayerEntry {
  uid: string;
  item: FragranceItem;
  sprays: number;
}

export interface MergedNote {
  name: string;
  weight: number;
  sharePct: number; // 0–100 relative to strongest note in that tier
  sources: string[]; // short bottle names contributing this note
}

export interface LayerResult {
  blendName: string;
  summary: string;
  applicationTip: string;
  harmonyScore: number; // 50–99
  harmonyLabel: 'Signature Match' | 'Rich Harmony' | 'Bold Contrast' | 'Experimental Clash';
  totalSprays: number;
  totalMl: number;
  estimatedLongevityHrs: string;
  longevityScore: number; // 1–5
  estimatedProjectionLabel: string;
  projectionScore: number; // 1–5
  topNotes: MergedNote[];
  heartNotes: MergedNote[];
  baseNotes: MergedNote[];
  layerColors: Array<{
    uid: string;
    name: string;
    house: string;
    color: string;
    sprays: number;
    ml: number;
    pct: number;
    order: number;
    role: 'Base Anchor' | 'Mid Bridge' | 'Top Halo';
  }>;
  warnings: string[];
  bundlePrice: number;
}

export interface LayerPreset {
  id: string;
  label: string;
  description: string;
  picks: Array<{ id: string; sprays: number }>;
}

export const LAYER_PRESETS: LayerPreset[] = [
  {
    id: 'night-beast',
    label: 'Dark Vanilla Beast',
    description: 'Sweet spiced amber base topped with crisp dark woods.',
    picks: [
      { id: 'lattafa-khamrah', sprays: 2 },
      { id: 'dior-sauvage-elixir', sprays: 1 },
    ],
  },
  {
    id: 'fresh-compliment',
    label: 'Fresh Compliment King',
    description: 'Aquatic fruity lift over sparkling citrus & musky woods.',
    picks: [
      { id: 'rasasi-hawas', sprays: 2 },
      { id: 'armaf-cdnim', sprays: 2 },
    ],
  },
  {
    id: 'gourmand-smoke',
    label: 'Smoky Gourmand Stack',
    description: 'Three-layer caramel, leather, and warm vanilla trail.',
    picks: [
      { id: 'lattafa-asad', sprays: 2 },
      { id: 'liquid-brun', sprays: 2 },
      { id: 'jpg-le-male-elixir', sprays: 1 },
    ],
  },
  {
    id: 'signature-trio',
    label: 'Clean Luxe Trio',
    description: 'Airy citrus, iris elegance, and smooth woody drydown.',
    picks: [
      { id: 'versace-dylan-blue', sprays: 2 },
      { id: 'valentino-uomo-bir-intense', sprays: 2 },
      { id: 'dior-sauvage-edp', sprays: 1 },
    ],
  },
];

// Complementary scent family synergy pairs
const SYNERGY_PAIRS: Array<[string, string]> = [
  ['amber', 'woody'],
  ['sweet', 'woody'],
  ['vanilla', 'spice'],
  ['citrus', 'woody'],
  ['fresh', 'aquatic'],
  ['fresh', 'woody'],
  ['gourmand', 'spicy'],
  ['gourmand', 'leather'],
  ['oriental', 'amber'],
  ['aromatic', 'woody'],
  ['fruity', 'woody'],
  ['fruity', 'amber'],
  ['floral', 'musk'],
  ['floral', 'amber'],
];

function getRole(index: number, total: number): 'Base Anchor' | 'Mid Bridge' | 'Top Halo' {
  if (total === 1) return 'Base Anchor';
  if (index === 0) return 'Base Anchor';
  if (index === total - 1) return 'Top Halo';
  return 'Mid Bridge';
}

function getBlendAdjective(topNote: string, baseNote: string): string {
  const joined = `${topNote} ${baseNote}`.toLowerCase();
  if (/oud|agarwood/.test(joined)) return 'Velvet Oud';
  if (/vanilla|tonka|praline|caramel/.test(joined)) return 'Noir Vanilla';
  if (/cinnamon|cardamom|saffron|pepper|spice/.test(joined)) return 'Spiced Amber';
  if (/bergamot|lemon|grapefruit|mandarin|lime/.test(joined)) return 'Golden Citrus';
  if (/leather|suede|smoke|incense|tobacco/.test(joined)) return 'Smoked Reserve';
  if (/iris|lavender|rose|jasmine|neroli/.test(joined)) return 'Silk Atelier';
  if (/marine|sea|aquatic|water/.test(joined)) return 'Midnight Coastal';
  return 'Private Reserve';
}

export function getBottleLayerColor(item: FragranceItem): string {
  const colors = getBlendColors(item.featuredNotes, []);
  return colors[0] ?? '#C9AB7A';
}

export function computeLayerResult(layers: LayerEntry[]): LayerResult | null {
  if (layers.length < 2) return null;

  const totalLayers = layers.length;
  const totalSprays = layers.reduce((sum, l) => sum + l.sprays, 0);

  const enriched = layers.map((entry, idx) => {
    const profile = getAtomizerProfile(entry.item);
    const ml = entry.sprays * profile.mlPerSpray;
    const color = getBottleLayerColor(entry.item);
    const posRatio = totalLayers > 1 ? idx / (totalLayers - 1) : 0; // 0 = applied first, 1 = applied last
    return {
      ...entry,
      order: idx,
      ml,
      color,
      role: getRole(idx, totalLayers),
      // First bottle anchors base & heart; last bottle shines brightest in top opening
      topMult: 0.88 + posRatio * 0.42,
      heartMult: 1.05 + (0.5 - Math.abs(posRatio - 0.5)) * 0.25,
      baseMult: 1.3 - posRatio * 0.4,
    };
  });

  const totalMl = enriched.reduce((sum, e) => sum + e.ml, 0);

  // Merge notes weighted by real liquid volume * layer position multiplier
  const mergeTier = (
    tier: 'top' | 'heart' | 'base',
    maxCount: number,
  ): MergedNote[] => {
    const map = new Map<string, { displayName: string; weight: number; sources: Set<string> }>();

    for (const layer of enriched) {
      const notes = layer.item.notes[tier];
      const mult =
        tier === 'top' ? layer.topMult : tier === 'heart' ? layer.heartMult : layer.baseMult;
      const tierPower = layer.ml * mult;

      notes.forEach((rawNote, noteIdx) => {
        const key = rawNote.trim().toLowerCase();
        // Slightly favor primary/first-listed notes in each tier
        const noteRankBoost = 1 - Math.min(0.28, noteIdx * 0.06);
        const added = tierPower * noteRankBoost;
        const existing = map.get(key);
        if (existing) {
          existing.weight += added;
          existing.sources.add(layer.item.name);
        } else {
          map.set(key, {
            displayName: rawNote.trim(),
            weight: added,
            sources: new Set([layer.item.name]),
          });
        }
      });
    }

    const sorted = Array.from(map.values()).sort((a, b) => b.weight - a.weight);
    const topWeight = sorted[0]?.weight || 1;
    return sorted.slice(0, maxCount).map((entry) => ({
      name: entry.displayName,
      weight: entry.weight,
      sharePct: Math.max(20, Math.round((entry.weight / topWeight) * 100)),
      sources: Array.from(entry.sources),
    }));
  };

  const topNotes = mergeTier('top', 7);
  const heartNotes = mergeTier('heart', 7);
  const baseNotes = mergeTier('base', 8);

  // Harmony scoring: shared notes + family synergy + balanced spray ratio
  const allNoteSets = enriched.map(
    (l) =>
      new Set(
        [...l.item.notes.top, ...l.item.notes.heart, ...l.item.notes.base].map((n) =>
          n.toLowerCase(),
        ),
      ),
  );
  let sharedNotesCount = 0;
  for (let i = 0; i < allNoteSets.length; i += 1) {
    for (let j = i + 1; j < allNoteSets.length; j += 1) {
      for (const note of allNoteSets[i]) {
        if (allNoteSets[j].has(note)) sharedNotesCount += 1;
      }
    }
  }

  let familySynergy = 0;
  const famStrings = enriched.map((l) => l.item.family.toLowerCase());
  for (const [a, b] of SYNERGY_PAIRS) {
    const hasA = famStrings.some((f) => f.includes(a));
    const hasB = famStrings.some((f) => f.includes(b));
    if (hasA && hasB) familySynergy += 1;
  }

  const maxLongevity = Math.max(...enriched.map((l) => l.item.longevity));
  const avgLongevity =
    enriched.reduce((sum, l) => sum + l.item.longevity * l.ml, 0) / Math.max(0.01, totalMl);
  const baseAnchoredBonus = enriched[0].item.longevity >= enriched[enriched.length - 1].item.longevity ? 5 : 0;

  let harmonyScore = 68 + Math.min(18, sharedNotesCount * 3.5) + Math.min(10, familySynergy * 3) + baseAnchoredBonus;
  const warnings: string[] = [];

  if (totalSprays > 10) {
    harmonyScore -= Math.min(14, (totalSprays - 10) * 2);
    warnings.push(
      `${totalSprays} total sprays is very heavy — consider trimming each bottle down so the scent stays smooth up close.`,
    );
  }
  if (enriched[0].item.longevity < enriched[enriched.length - 1].item.longevity - 1) {
    warnings.push(
      `Swap order tip: ${enriched[enriched.length - 1].item.name} lasts longer than ${enriched[0].item.name}, so spraying it first helps anchor the whole stack.`,
    );
  }
  const uniqueNuclear = enriched.filter((l) => l.item.sillage >= 5 && l.sprays >= 2).length;
  if (uniqueNuclear >= 2) {
    harmonyScore -= 6;
    warnings.push(
      'You are stacking multiple room-filling scents at 2+ sprays each — great for outdoors or clubs, heavy for indoors.',
    );
  }
  if (layers.length >= 5) {
    warnings.push(
      'With 5+ bottles layered together, individual nuances blend into a single bold signature cloud — give it 15 minutes to settle.',
    );
  }

  harmonyScore = Math.max(54, Math.min(98, Math.round(harmonyScore)));
  const harmonyLabel: LayerResult['harmonyLabel'] =
    harmonyScore >= 89
      ? 'Signature Match'
      : harmonyScore >= 78
        ? 'Rich Harmony'
        : harmonyScore >= 66
          ? 'Bold Contrast'
          : 'Experimental Clash';

  // Longevity & projection boosted modestly by real layering density
  const longevityScore = Math.min(
    5,
    Math.max(1, Math.round(Math.max(maxLongevity, avgLongevity + 0.45))),
  );
  const longevityRangeMap: Record<number, string> = {
    1: '4–5 hrs',
    2: '5–7 hrs',
    3: '7–9 hrs',
    4: '9–11 hrs',
    5: '11–14+ hrs',
  };

  const weightedSillage =
    enriched.reduce((sum, l) => sum + l.item.sillage * l.ml, 0) / Math.max(0.01, totalMl);
  const sprayBoost = totalSprays >= 6 ? 0.65 : totalSprays >= 4 ? 0.35 : 0;
  const projectionScore = Math.min(5, Math.max(1, Math.round(weightedSillage + sprayBoost)));
  const projectionLabelMap: Record<number, string> = {
    1: 'Skin Scent',
    2: 'Soft Aura',
    3: 'Moderate Trail',
    4: 'Strong Projection',
    5: 'Room-Filling',
  };

  const first = enriched[0];
  const last = enriched[enriched.length - 1];
  const blendName = `${getBlendAdjective(topNotes[0]?.name ?? '', baseNotes[0]?.name ?? '')} No. ${
    totalLayers * 10 + (totalSprays % 10)
  }`;

  const summary = `Combines ${totalLayers} bottles (${totalSprays} sprays · ${totalMl.toFixed(
    2,
  )} ml total), opening with ${topNotes
    .slice(0, 2)
    .map((n) => n.name)
    .join(' & ')} over ${heartNotes
    .slice(0, 2)
    .map((n) => n.name)
    .join(' & ')} and drying down into ${baseNotes
    .slice(0, 2)
    .map((n) => n.name)
    .join(' & ')}.`;

  const applicationTip = `Spray ${first.sprays}× ${first.item.name} directly onto skin first as your base anchor${
    enriched.length > 2
      ? `, follow with ${enriched
          .slice(1, -1)
          .map((e) => `${e.sprays}× ${e.item.name}`)
          .join(', ')},`
      : ','
  } and finish with ${last.sprays}× ${last.item.name} lightly misted over the top halo.`;

  const bundlePrice = enriched.reduce((sum, e) => sum + e.item.price, 0);

  return {
    blendName,
    summary,
    applicationTip,
    harmonyScore,
    harmonyLabel,
    totalSprays,
    totalMl,
    estimatedLongevityHrs: longevityRangeMap[longevityScore] ?? '8–10 hrs',
    longevityScore,
    estimatedProjectionLabel: projectionLabelMap[projectionScore] ?? 'Moderate Trail',
    projectionScore,
    topNotes,
    heartNotes,
    baseNotes,
    layerColors: enriched.map((e) => ({
      uid: e.uid,
      name: e.item.name,
      house: e.item.house,
      color: e.color,
      sprays: e.sprays,
      ml: e.ml,
      pct: totalMl > 0 ? Math.max(5, Math.round((e.ml / totalMl) * 100)) : Math.round(100 / totalLayers),
      order: e.order,
      role: e.role,
    })),
    warnings,
    bundlePrice,
  };
}
