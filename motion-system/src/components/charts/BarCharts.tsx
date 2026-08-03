import React from 'react';
import {TimelineProps, useEased, useProgress} from '../../anim/motion';
import {useTheme} from '../../theme/theme';
import {AnimatedValue, ValueFormat} from '../animated/AnimatedValue';
import {Flag} from '../flags/Flag';

export interface BarDatum {
  label: string;
  value: number;
  color?: string;
  /** Optional ISO alpha-2 code to show a flag next to the label. */
  country?: string;
  highlight?: boolean;
}

export interface BarChartProps extends TimelineProps, ValueFormat {
  data: BarDatum[];
  /** Max of the value axis. Defaults to the data max. */
  max?: number;
  showValues?: boolean;
  barThickness?: number;
  gap?: number;
  height?: number;
}

/**
 * Editorial horizontal bar chart. Bars grow left→right with a stagger,
 * values count up in tabular figures, highlighted rows take the primary
 * color while the rest recede to neutral — the classic FT treatment.
 */
export const HorizontalBarChart: React.FC<BarChartProps> = ({
  data,
  max,
  showValues = true,
  barThickness = 44,
  gap = 40,
  ...rest
}) => {
  const theme = useTheme();
  const top = max ?? Math.max(...data.map((d) => d.value));
  const anyHighlight = data.some((d) => d.highlight);
  return (
    <div style={{display: 'flex', flexDirection: 'column', gap, fontFamily: theme.font.family}}>
      {data.map((d, i) => {
        const t: TimelineProps = {...rest, delay: (rest.delay ?? 0) + i * 8};
        const color =
          d.color ??
          (anyHighlight
            ? d.highlight
              ? theme.colors.primary
              : theme.colors.muted
            : theme.chart[i % theme.chart.length]);
        return (
          <HBarRow
            key={d.label}
            datum={d}
            color={color}
            fraction={d.value / top}
            thickness={barThickness}
            showValue={showValues}
            timeline={t}
            format={rest}
          />
        );
      })}
    </div>
  );
};

const HBarRow: React.FC<{
  datum: BarDatum;
  color: string;
  fraction: number;
  thickness: number;
  showValue: boolean;
  timeline: TimelineProps;
  format: ValueFormat;
}> = ({datum, color, fraction, thickness, showValue, timeline, format}) => {
  const theme = useTheme();
  const p = useProgress({duration: 60, ...timeline});
  const labelP = useProgress({duration: 40, ...timeline});
  return (
    <div style={{opacity: labelP, transform: `translateY(${(1 - labelP) * 20}px)`}}>
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 18,
          marginBottom: 14,
        }}
      >
        {datum.country ? (
          <Flag country={datum.country} size={52} {...timeline} />
        ) : null}
        <span
          style={{
            fontSize: 30,
            fontWeight: 600,
            color: datum.highlight ? theme.colors.white : theme.colors.neutral,
          }}
        >
          {datum.label}
        </span>
        {showValue ? (
          <span style={{marginLeft: 'auto'}}>
            <AnimatedValue
              value={datum.value}
              {...format}
              {...timeline}
              style={{fontSize: 34, fontWeight: 700}}
              color={datum.highlight ? theme.colors.white : theme.colors.neutral}
            />
          </span>
        ) : null}
      </div>
      <div
        style={{
          height: thickness,
          background: theme.colors.grid,
          borderRadius: thickness / 2,
          overflow: 'hidden',
        }}
      >
        <div
          style={{
            width: `${fraction * p * 100}%`,
            height: '100%',
            background: color,
            borderRadius: thickness / 2,
          }}
        />
      </div>
    </div>
  );
};

/**
 * Vertical bar chart with an animated baseline axis, growing columns
 * and per-column values that count up above each bar.
 */
export const VerticalBarChart: React.FC<BarChartProps> = ({
  data,
  max,
  showValues = true,
  gap = 28,
  height = 640,
  ...rest
}) => {
  const theme = useTheme();
  const top = max ?? Math.max(...data.map((d) => d.value));
  const axisP = useEased({duration: 40, ...rest});
  const anyHighlight = data.some((d) => d.highlight);
  return (
    <div style={{fontFamily: theme.font.family}}>
      <div
        style={{
          display: 'flex',
          alignItems: 'flex-end',
          gap,
          height,
          borderBottom: `2px solid ${theme.colors.stroke}`,
          // Baseline draws in from the left before the columns rise.
          clipPath: `inset(0 ${(1 - axisP) * 100}% 0 0)`,
        }}
      >
        {data.map((d, i) => {
          const t: TimelineProps = {...rest, delay: (rest.delay ?? 0) + 10 + i * 7};
          const color =
            d.color ??
            (anyHighlight
              ? d.highlight
                ? theme.colors.primary
                : theme.colors.muted
              : theme.chart[i % theme.chart.length]);
          return (
            <VBarColumn
              key={d.label}
              datum={d}
              color={color}
              fraction={d.value / top}
              height={height}
              showValue={showValues}
              timeline={t}
              format={rest}
            />
          );
        })}
      </div>
      <div style={{display: 'flex', gap, marginTop: 20}}>
        {data.map((d, i) => (
          <div
            key={d.label}
            style={{
              flex: 1,
              textAlign: 'center',
              fontSize: 26,
              fontWeight: 600,
              color: d.highlight ? theme.colors.white : theme.colors.neutral,
              opacity: axisP,
            }}
          >
            {d.country ? (
              <div style={{display: 'flex', justifyContent: 'center', marginBottom: 10}}>
                <Flag country={d.country} size={48} {...rest} delay={(rest.delay ?? 0) + 10 + i * 7} />
              </div>
            ) : null}
            {d.label}
          </div>
        ))}
      </div>
    </div>
  );
};

const VBarColumn: React.FC<{
  datum: BarDatum;
  color: string;
  fraction: number;
  height: number;
  showValue: boolean;
  timeline: TimelineProps;
  format: ValueFormat;
}> = ({datum, color, fraction, height, showValue, timeline, format}) => {
  const theme = useTheme();
  const p = useProgress({duration: 60, ...timeline});
  const barH = fraction * p * (height - 90);
  return (
    <div
      style={{
        flex: 1,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'flex-end',
        height: '100%',
      }}
    >
      {showValue ? (
        <div style={{marginBottom: 16, opacity: p}}>
          <AnimatedValue
            value={datum.value}
            {...format}
            {...timeline}
            style={{fontSize: 32, fontWeight: 700}}
          />
        </div>
      ) : null}
      <div
        style={{
          width: '100%',
          maxWidth: 120,
          height: Math.max(barH, 4),
          background: color,
          borderRadius: 14,
        }}
      />
    </div>
  );
};
