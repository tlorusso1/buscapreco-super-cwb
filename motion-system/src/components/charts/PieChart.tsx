import React from 'react';
import {TimelineProps, useEased, easeInOutQuint} from '../../anim/motion';
import {useTheme} from '../../theme/theme';
import {AnimatedPercentage} from '../animated/AnimatedValue';

export interface PieDatum {
  label: string;
  value: number;
  color?: string;
}

export interface PieChartProps extends TimelineProps {
  data: PieDatum[];
  size?: number;
  /** 0–1: how much of the radius the hole takes. Donut by default. */
  innerRatio?: number;
  showLegend?: boolean;
}

const polar = (cx: number, cy: number, r: number, angle: number) => ({
  x: cx + r * Math.cos(angle - Math.PI / 2),
  y: cy + r * Math.sin(angle - Math.PI / 2),
});

const arcPath = (
  cx: number,
  cy: number,
  rOuter: number,
  rInner: number,
  a0: number,
  a1: number,
): string => {
  const large = a1 - a0 > Math.PI ? 1 : 0;
  const p0 = polar(cx, cy, rOuter, a0);
  const p1 = polar(cx, cy, rOuter, a1);
  const p2 = polar(cx, cy, rInner, a1);
  const p3 = polar(cx, cy, rInner, a0);
  return [
    `M ${p0.x} ${p0.y}`,
    `A ${rOuter} ${rOuter} 0 ${large} 1 ${p1.x} ${p1.y}`,
    `L ${p2.x} ${p2.y}`,
    `A ${rInner} ${rInner} 0 ${large} 0 ${p3.x} ${p3.y}`,
    'Z',
  ].join(' ');
};

/**
 * Minimal donut chart. A single sweep animation reveals all segments in
 * sequence (broadcast style), with hairline gaps between slices and a
 * counting legend.
 */
export const PieChart: React.FC<PieChartProps> = ({
  data,
  size = 620,
  innerRatio = 0.62,
  showLegend = true,
  ...timeline
}) => {
  const theme = useTheme();
  const sweep = useEased({duration: 80, ...timeline}, easeInOutQuint);
  const total = data.reduce((a, d) => a + d.value, 0);
  const cx = size / 2;
  const cy = size / 2;
  const rOuter = size / 2 - 6;
  const rInner = rOuter * innerRatio;
  const gapAngle = 0.02;

  let cursor = 0;
  const segments = data.map((d, i) => {
    const frac = d.value / total;
    const a0 = cursor * Math.PI * 2;
    const a1 = (cursor + frac) * Math.PI * 2;
    cursor += frac;
    return {
      ...d,
      frac,
      a0,
      a1,
      color: d.color ?? theme.chart[i % theme.chart.length],
    };
  });

  const sweepAngle = sweep * Math.PI * 2;

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: 56,
        fontFamily: theme.font.family,
      }}
    >
      <svg width={size} height={size}>
        {segments.map((s) => {
          const end = Math.min(s.a1 - gapAngle, sweepAngle);
          if (end <= s.a0 + 0.001) return null;
          return (
            <path
              key={s.label}
              d={arcPath(cx, cy, rOuter, rInner, s.a0 + gapAngle / 2, end)}
              fill={s.color}
            />
          );
        })}
      </svg>
      {showLegend ? (
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            justifyContent: 'center',
            gap: '28px 48px',
            maxWidth: size * 1.4,
          }}
        >
          {segments.map((s, i) => (
            <div
              key={s.label}
              style={{display: 'flex', alignItems: 'center', gap: 16}}
            >
              <span
                style={{
                  width: 20,
                  height: 20,
                  borderRadius: 6,
                  background: s.color,
                  display: 'inline-block',
                }}
              />
              <span style={{fontSize: 28, fontWeight: 500, color: theme.colors.neutral}}>
                {s.label}
              </span>
              <AnimatedPercentage
                value={s.frac * 100}
                decimals={0}
                {...timeline}
                delay={(timeline.delay ?? 0) + 20 + i * 6}
                style={{fontSize: 30, fontWeight: 700}}
              />
            </div>
          ))}
        </div>
      ) : null}
    </div>
  );
};
