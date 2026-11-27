import { radius, space } from '@/shared/theme/tokens';

import type { RadiusToken, SpaceToken } from '@/shared/theme/tokens';

// Variant maps built once from tokens, at module load. Primitives only pick from them,
// so nothing is parsed or allocated per render (unlike string modifiers such as `padding-16`).

type SpaceProperty = 'gap' | 'padding' | 'paddingHorizontal' | 'paddingVertical';

function spaceVariants<Property extends SpaceProperty>(property: Property) {
  const entries = Object.entries(space).map(([token, value]) => [token, { [property]: value }]);
  // Object.fromEntries cannot keep key types; the shape is guaranteed by the map above (TS-6 boundary).
  return Object.fromEntries(entries) as Record<SpaceToken, Record<Property, number>>;
}

function radiusVariants() {
  const entries = Object.entries(radius).map(([token, value]) => [token, { borderRadius: value }]);
  return Object.fromEntries(entries) as Record<RadiusToken, { borderRadius: number }>;
}

export const gapVariants = spaceVariants('gap');
export const paddingVariants = spaceVariants('padding');
export const paddingXVariants = spaceVariants('paddingHorizontal');
export const paddingYVariants = spaceVariants('paddingVertical');
export const borderRadiusVariants = radiusVariants();

export const alignVariants = {
  start: { alignItems: 'flex-start' },
  center: { alignItems: 'center' },
  end: { alignItems: 'flex-end' },
  stretch: { alignItems: 'stretch' },
  baseline: { alignItems: 'baseline' },
} as const;

export const justifyVariants = {
  start: { justifyContent: 'flex-start' },
  center: { justifyContent: 'center' },
  end: { justifyContent: 'flex-end' },
  between: { justifyContent: 'space-between' },
  around: { justifyContent: 'space-around' },
} as const;

export type AlignToken = keyof typeof alignVariants;
export type JustifyToken = keyof typeof justifyVariants;
