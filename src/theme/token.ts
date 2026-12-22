// Design tokens: the shared sizes every screen and component draws from.
// Colors live in palettes.ts; everything else (spacing, corners, text) lives here.
// Prefer these over raw numbers so screens stay consistent:
//   padding: spacing.lg, borderRadius: radius.md, ...typography.body

import type { TextStyle } from 'react-native';

// Spacing scale for padding, margin and gap.
export const spacing = {
    xxs: 2,
    xs: 4,
    sm: 8,
    md: 12,
    lg: 16,
    xl: 20,
    xxl: 24,
    xxxl: 32,
} as const;

// Corner radii. Use `pill` for fully rounded chips and for circles
// (any square view with radius.pill renders as a circle).
export const radius = {
    sm: 8,
    md: 12,
    lg: 16,
    xl: 20,
    pill: 999,
} as const;

export const weights = {
    regular: '400',
    semibold: '600',
    bold: '700',
    heavy: '800',
} as const satisfies Record<string, TextStyle['fontWeight']>;

// Raw font sizes. Reach for a typography preset first; use these only for
// one-offs (like the tiny team badge) that don't fit a preset.
export const fontSizes = {
    xxs: 11,
    xs: 12,
    sm: 13,
    md: 14,
    lg: 16,
    xl: 18,
    xxl: 20,
    xxxl: 24,
} as const;

// Text presets: size plus weight. Spread one into a style, then add a color:
//   title: { ...typography.title, color: colors.text }
// Override the weight when needed: { ...typography.body, fontWeight: weights.semibold }
export const typography = {
    title: { fontSize: fontSizes.xxxl, fontWeight: weights.bold }, // screen titles
    heading: { fontSize: fontSizes.xxl, fontWeight: weights.bold }, // modal and sheet titles
    subheading: { fontSize: fontSizes.xl, fontWeight: weights.bold }, // card titles, big numbers
    body: { fontSize: fontSizes.lg, fontWeight: weights.regular }, // main reading text, buttons
    bodySmall: { fontSize: fontSizes.md, fontWeight: weights.regular }, // secondary text
    label: { fontSize: fontSizes.sm, fontWeight: weights.semibold }, // tabs, chips, links
    caption: { fontSize: fontSizes.xs, fontWeight: weights.regular }, // notes, stat labels
} as const satisfies Record<string, TextStyle>;
