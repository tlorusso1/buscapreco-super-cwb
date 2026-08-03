/**
 * Design tokens for the entire graphics package.
 *
 * Every component reads from this single source of truth so the whole
 * system can be re-skinned (or overridden per-video via JSON) without
 * touching a single component.
 */

export interface ThemeColors {
  background: string;
  surface: string;
  surfaceRaised: string;
  primary: string;
  primarySoft: string;
  white: string;
  positive: string;
  negative: string;
  neutral: string;
  muted: string;
  grid: string;
  stroke: string;
}

export interface Theme {
  colors: ThemeColors;
  /** Harmonious categorical palette used automatically by charts. */
  chart: string[];
  font: {
    family: string;
    /** Numbers are the hero — tabular figures keep counters rock-steady. */
    numeric: React.CSSProperties;
  };
  radius: {sm: number; md: number; lg: number; xl: number};
  space: (n: number) => number;
}

export const defaultColors: ThemeColors = {
  background: '#0B1020',
  surface: '#111730',
  surfaceRaised: '#161D3A',
  primary: '#3D64FF',
  primarySoft: 'rgba(61, 100, 255, 0.14)',
  white: '#FFFFFF',
  positive: '#30D48F',
  negative: '#FF5C64',
  neutral: '#8B93A7',
  muted: '#5A6378',
  grid: 'rgba(255, 255, 255, 0.07)',
  stroke: 'rgba(255, 255, 255, 0.10)',
};

/** Harmonious chart series colors derived from the royal-blue anchor. */
export const defaultChartPalette = [
  '#3D64FF', // royal blue
  '#6FA8FF', // sky
  '#30D48F', // green
  '#B08BFF', // violet
  '#FFC24B', // amber
  '#FF5C64', // red
  '#4BD8E5', // cyan
  '#8B93A7', // neutral
];

let resolvedFontFamily = `'Inter', 'Helvetica Neue', 'Segoe UI', Arial, sans-serif`;

export const setFontFamily = (family: string) => {
  resolvedFontFamily = `'${family}', 'Helvetica Neue', 'Segoe UI', Arial, sans-serif`;
};

export const makeTheme = (overrides?: Partial<ThemeColors>): Theme => ({
  colors: {...defaultColors, ...overrides},
  chart: defaultChartPalette,
  font: {
    family: resolvedFontFamily,
    numeric: {
      fontVariantNumeric: 'tabular-nums',
      fontFeatureSettings: `'tnum' 1, 'cv03' 1`,
      letterSpacing: '-0.02em',
    },
  },
  radius: {sm: 12, md: 20, lg: 28, xl: 40},
  space: (n: number) => n * 8,
});

import React, {createContext, useContext} from 'react';

const ThemeContext = createContext<Theme>(makeTheme());

export const ThemeProvider: React.FC<{
  theme: Theme;
  children: React.ReactNode;
}> = ({theme, children}) =>
  React.createElement(ThemeContext.Provider, {value: theme}, children);

export const useTheme = (): Theme => useContext(ThemeContext);

/** Type-scale tuned for 1080×1920 vertical. Scaled down responsively for landscape. */
export const type = {
  hero: {fontSize: 132, fontWeight: 800, letterSpacing: '-0.04em', lineHeight: 1.02},
  title: {fontSize: 88, fontWeight: 800, letterSpacing: '-0.035em', lineHeight: 1.05},
  heading: {fontSize: 56, fontWeight: 700, letterSpacing: '-0.03em', lineHeight: 1.1},
  subheading: {fontSize: 40, fontWeight: 600, letterSpacing: '-0.02em', lineHeight: 1.2},
  body: {fontSize: 32, fontWeight: 500, letterSpacing: '-0.01em', lineHeight: 1.4},
  label: {
    fontSize: 26,
    fontWeight: 600,
    letterSpacing: '0.14em',
    textTransform: 'uppercase' as const,
  },
  caption: {fontSize: 24, fontWeight: 500, letterSpacing: '0em', lineHeight: 1.35},
  numberHero: {fontSize: 220, fontWeight: 800, letterSpacing: '-0.05em', lineHeight: 1},
  numberLarge: {fontSize: 120, fontWeight: 800, letterSpacing: '-0.04em', lineHeight: 1},
  numberMedium: {fontSize: 64, fontWeight: 700, letterSpacing: '-0.03em', lineHeight: 1},
};
