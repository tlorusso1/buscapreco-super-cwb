import React from 'react';
import {TimelineProps, useProgress} from '../../anim/motion';
import {useTheme} from '../../theme/theme';

/**
 * Self-contained SVG flag set — no network assets, so renders are
 * deterministic and offline-safe. Flags are declared as simple shape
 * recipes on a 60×40 canvas. Unknown countries degrade gracefully to a
 * monogram disc, so JSON can reference any country without breaking.
 */

type Shape =
  | {t: 'h'; colors: string[]; weights?: number[]} // horizontal bands
  | {t: 'v'; colors: string[]; weights?: number[]} // vertical bands
  | {t: 'circle'; color: string; cx?: number; cy?: number; r?: number}
  | {t: 'rhombus'; color: string}
  | {t: 'canton'; color: string}
  | {t: 'cross'; color: string; w?: number; offset?: number}
  | {t: 'plus'; color: string; w?: number; len?: number}
  | {t: 'stripes'; colors: [string, string]; count: number};

const FLAGS: Record<string, Shape[]> = {
  DE: [{t: 'h', colors: ['#26282B', '#E1001F', '#F6C500']}],
  BR: [
    {t: 'h', colors: ['#159A3F']},
    {t: 'rhombus', color: '#FFCC29'},
    {t: 'circle', color: '#22409A', r: 8},
  ],
  FR: [{t: 'v', colors: ['#0B3D91', '#FFFFFF', '#D7141A']}],
  IT: [{t: 'v', colors: ['#149344', '#FFFFFF', '#D7141A']}],
  IE: [{t: 'v', colors: ['#169B62', '#FFFFFF', '#FF883E']}],
  BE: [{t: 'v', colors: ['#26282B', '#F6C500', '#D7141A']}],
  RO: [{t: 'v', colors: ['#012169', '#F6C500', '#D7141A']}],
  NL: [{t: 'h', colors: ['#AE1C28', '#FFFFFF', '#21468B']}],
  RU: [{t: 'h', colors: ['#FFFFFF', '#0039A6', '#D52B1E']}],
  HU: [{t: 'h', colors: ['#CD2A3E', '#FFFFFF', '#436F4D']}],
  BG: [{t: 'h', colors: ['#FFFFFF', '#00966E', '#D62612']}],
  AT: [{t: 'h', colors: ['#ED2939', '#FFFFFF', '#ED2939']}],
  ES: [{t: 'h', colors: ['#AA151B', '#F1BF00', '#AA151B'], weights: [1, 2, 1]}],
  PT: [
    {t: 'v', colors: ['#046A38', '#DA291C'], weights: [2, 3]},
    {t: 'circle', color: '#F6C500', cx: 24, r: 7},
  ],
  PL: [{t: 'h', colors: ['#FFFFFF', '#DC143C']}],
  CZ: [
    {t: 'h', colors: ['#FFFFFF', '#D7141A']},
    {t: 'rhombus', color: '#11457E'},
  ],
  JP: [
    {t: 'h', colors: ['#FFFFFF']},
    {t: 'circle', color: '#BC002D', r: 11},
  ],
  CH: [
    {t: 'h', colors: ['#D52B1E']},
    {t: 'plus', color: '#FFFFFF', w: 8, len: 26},
  ],
  SE: [
    {t: 'h', colors: ['#006AA7']},
    {t: 'cross', color: '#FECC02', w: 7, offset: -6},
  ],
  NO: [
    {t: 'h', colors: ['#BA0C2F']},
    {t: 'cross', color: '#FFFFFF', w: 9, offset: -6},
    {t: 'cross', color: '#00205B', w: 5, offset: -6},
  ],
  DK: [
    {t: 'h', colors: ['#C8102E']},
    {t: 'cross', color: '#FFFFFF', w: 7, offset: -6},
  ],
  FI: [
    {t: 'h', colors: ['#FFFFFF']},
    {t: 'cross', color: '#002F6C', w: 9, offset: -6},
  ],
  US: [
    {t: 'stripes', colors: ['#B22234', '#FFFFFF'], count: 13},
    {t: 'canton', color: '#3C3B6E'},
  ],
  AR: [{t: 'h', colors: ['#74ACDF', '#FFFFFF', '#74ACDF']}],
  UY: [{t: 'stripes', colors: ['#FFFFFF', '#0038A8'], count: 9}],
  CL: [
    {t: 'h', colors: ['#FFFFFF', '#D52B1E']},
    {t: 'canton', color: '#0039A6'},
  ],
  MX: [{t: 'v', colors: ['#006847', '#FFFFFF', '#CE1126']}],
  CO: [{t: 'h', colors: ['#FCD116', '#003893', '#CE1126'], weights: [2, 1, 1]}],
  GB: [
    {t: 'h', colors: ['#012169']},
    {t: 'cross', color: '#FFFFFF', w: 12},
    {t: 'cross', color: '#C8102E', w: 6},
  ],
  CN: [{t: 'h', colors: ['#DE2910']}],
  IN: [
    {t: 'h', colors: ['#FF9933', '#FFFFFF', '#138808']},
    {t: 'circle', color: '#000080', r: 5},
  ],
  KR: [
    {t: 'h', colors: ['#FFFFFF']},
    {t: 'circle', color: '#CD2E3A', r: 9},
  ],
  AU: [
    {t: 'h', colors: ['#012169']},
    {t: 'canton', color: '#012169'},
  ],
  CA: [
    {t: 'v', colors: ['#D52B1E', '#FFFFFF', '#D52B1E']},
    {t: 'circle', color: '#D52B1E', r: 6},
  ],
  GR: [{t: 'stripes', colors: ['#0D5EAF', '#FFFFFF'], count: 9}],
  TR: [
    {t: 'h', colors: ['#E30A17']},
    {t: 'circle', color: '#FFFFFF', cx: 24, r: 8},
    {t: 'circle', color: '#E30A17', cx: 27, r: 6.5},
  ],
};

const W = 60;
const H = 40;

const renderShape = (s: Shape, i: number): React.ReactNode => {
  switch (s.t) {
    case 'h': {
      const weights = s.weights ?? s.colors.map(() => 1);
      const total = weights.reduce((a, b) => a + b, 0);
      let y = 0;
      return s.colors.map((c, j) => {
        const h = (H * weights[j]) / total;
        const el = <rect key={`${i}-${j}`} x={0} y={y} width={W} height={h} fill={c} />;
        y += h;
        return el;
      });
    }
    case 'v': {
      const weights = s.weights ?? s.colors.map(() => 1);
      const total = weights.reduce((a, b) => a + b, 0);
      let x = 0;
      return s.colors.map((c, j) => {
        const w = (W * weights[j]) / total;
        const el = <rect key={`${i}-${j}`} x={x} y={0} width={w} height={H} fill={c} />;
        x += w;
        return el;
      });
    }
    case 'circle':
      return (
        <circle
          key={i}
          cx={s.cx ?? W / 2}
          cy={s.cy ?? H / 2}
          r={s.r ?? 8}
          fill={s.color}
        />
      );
    case 'rhombus':
      return (
        <polygon
          key={i}
          points={`${W / 2},5 ${W - 8},${H / 2} ${W / 2},${H - 5} 8,${H / 2}`}
          fill={s.color}
        />
      );
    case 'canton':
      return <rect key={i} x={0} y={0} width={W * 0.42} height={H * 0.54} fill={s.color} />;
    case 'cross': {
      const w = s.w ?? 8;
      const cx = W / 2 + (s.offset ?? 0);
      return (
        <g key={i}>
          <rect x={cx - w / 2} y={0} width={w} height={H} fill={s.color} />
          <rect x={0} y={H / 2 - w / 2} width={W} height={w} fill={s.color} />
        </g>
      );
    }
    case 'plus': {
      const w = s.w ?? 8;
      const len = s.len ?? 24;
      return (
        <g key={i}>
          <rect x={W / 2 - w / 2} y={H / 2 - len / 2} width={w} height={len} fill={s.color} />
          <rect x={W / 2 - len / 2} y={H / 2 - w / 2} width={len} height={w} fill={s.color} />
        </g>
      );
    }
    case 'stripes': {
      const h = H / s.count;
      return Array.from({length: s.count}, (_, j) => (
        <rect
          key={`${i}-${j}`}
          x={0}
          y={j * h}
          width={W}
          height={h + 0.5}
          fill={s.colors[j % 2]}
        />
      ));
    }
  }
};

export interface FlagProps extends TimelineProps {
  /** ISO alpha-2 code, e.g. "DE", "BR". */
  country: string;
  /** Fallback label when the flag is unknown. */
  name?: string;
  size?: number;
  rounded?: boolean;
  style?: React.CSSProperties;
}

export const Flag: React.FC<FlagProps> = ({
  country,
  name,
  size = 72,
  rounded = true,
  style,
  ...timeline
}) => {
  const theme = useTheme();
  const p = useProgress({duration: 40, ...timeline});
  const shapes = FLAGS[country.toUpperCase()];
  const height = (size * H) / W;
  return (
    <div
      style={{
        width: size,
        height,
        borderRadius: rounded ? Math.max(6, size * 0.1) : 0,
        overflow: 'hidden',
        boxShadow: '0 4px 24px rgba(0,0,0,0.35)',
        border: `1px solid ${theme.colors.stroke}`,
        opacity: p,
        transform: `scale(${0.8 + 0.2 * p})`,
        flexShrink: 0,
        ...style,
      }}
    >
      {shapes ? (
        <svg width="100%" height="100%" viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none">
          {shapes.map(renderShape)}
        </svg>
      ) : (
        <div
          style={{
            width: '100%',
            height: '100%',
            background: theme.colors.primary,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: theme.colors.white,
            fontFamily: theme.font.family,
            fontWeight: 800,
            fontSize: height * 0.5,
          }}
        >
          {(name ?? country).slice(0, 2).toUpperCase()}
        </div>
      )}
    </div>
  );
};

export interface FlagCardProps extends FlagProps {
  label: string;
  sublabel?: string;
}

/** Flag + country name lockup used in rankings and comparisons. */
export const FlagCard: React.FC<FlagCardProps> = ({label, sublabel, ...flag}) => {
  const theme = useTheme();
  const p = useProgress({duration: 45, ...flag});
  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: 24,
        fontFamily: theme.font.family,
        opacity: p,
        transform: `translateY(${(1 - p) * 24}px)`,
      }}
    >
      <Flag {...flag} />
      <div>
        <div style={{fontSize: 36, fontWeight: 700, color: theme.colors.white}}>
          {label}
        </div>
        {sublabel ? (
          <div style={{fontSize: 24, fontWeight: 500, color: theme.colors.neutral}}>
            {sublabel}
          </div>
        ) : null}
      </div>
    </div>
  );
};
