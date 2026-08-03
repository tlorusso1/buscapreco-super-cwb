import React, {useMemo} from 'react';
import {TimelineProps, useEased, easeInOutQuint} from '../../anim/motion';
import {useTheme} from '../../theme/theme';
import {formatValue, ValueFormat} from '../animated/AnimatedValue';

export interface SeriesPoint {
  label: string;
  value: number;
}

export interface LineSeries {
  name?: string;
  color?: string;
  points: SeriesPoint[];
}

export interface LineChartProps extends TimelineProps, ValueFormat {
  series: LineSeries[];
  width?: number;
  height?: number;
  /** Fill the area under each line. */
  area?: boolean;
  showGrid?: boolean;
  showEndValue?: boolean;
}

const PAD = {top: 60, right: 150, bottom: 90, left: 30};

/**
 * Editorial line chart: axes fade in, gridlines are hairline, the line
 * draws itself with an ease-in-out sweep, and the terminal value counts
 * in a pill at the line's end — the Bloomberg terminal look.
 */
export const LineChart: React.FC<LineChartProps> = ({
  series,
  width = 960,
  height = 700,
  area = false,
  showGrid = true,
  showEndValue = true,
  ...rest
}) => {
  const theme = useTheme();
  const draw = useEased({duration: 90, ...rest}, easeInOutQuint);
  const axisP = useEased({duration: 40, ...rest});

  const all = series.flatMap((s) => s.points.map((p) => p.value));
  const min = Math.min(...all);
  const max = Math.max(...all);
  const span = max - min || 1;
  const yMin = min - span * 0.12;
  const yMax = max + span * 0.12;

  const plotW = width - PAD.left - PAD.right;
  const plotH = height - PAD.top - PAD.bottom;

  const scaleX = (i: number, n: number) => PAD.left + (i / Math.max(n - 1, 1)) * plotW;
  const scaleY = (v: number) => PAD.top + (1 - (v - yMin) / (yMax - yMin)) * plotH;

  const paths = useMemo(
    () =>
      series.map((s) => {
        const pts = s.points.map((p, i) => ({
          x: scaleX(i, s.points.length),
          y: scaleY(p.value),
        }));
        const d = pts
          .map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x.toFixed(2)} ${p.y.toFixed(2)}`)
          .join(' ');
        return {pts, d};
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [series, width, height],
  );

  const gridLines = 4;
  const labels = series[0]?.points ?? [];
  const labelEvery = Math.ceil(labels.length / 6);

  return (
    <div style={{fontFamily: theme.font.family}}>
      <svg width={width} height={height}>
        {showGrid &&
          Array.from({length: gridLines + 1}, (_, i) => {
            const y = PAD.top + (i / gridLines) * plotH;
            const v = yMax - (i / gridLines) * (yMax - yMin);
            return (
              <g key={i} opacity={axisP}>
                <line
                  x1={PAD.left}
                  x2={PAD.left + plotW}
                  y1={y}
                  y2={y}
                  stroke={theme.colors.grid}
                  strokeWidth={1.5}
                />
                <text
                  x={PAD.left + plotW + 16}
                  y={y + 8}
                  fill={theme.colors.muted}
                  fontSize={22}
                  fontWeight={500}
                  style={theme.font.numeric as React.CSSProperties}
                >
                  {formatValue(v, rest)}
                </text>
              </g>
            );
          })}

        {labels.map((p, i) =>
          i % labelEvery === 0 ? (
            <text
              key={p.label}
              x={scaleX(i, labels.length)}
              y={height - PAD.bottom + 44}
              fill={theme.colors.muted}
              fontSize={22}
              fontWeight={500}
              textAnchor="middle"
              opacity={axisP}
            >
              {p.label}
            </text>
          ) : null,
        )}

        {paths.map((path, si) => {
          const color = series[si].color ?? theme.chart[si % theme.chart.length];
          const endIdx = Math.min(
            Math.floor(draw * (path.pts.length - 1)),
            path.pts.length - 1,
          );
          const head = path.pts[endIdx];
          return (
            <g key={si}>
              {area && (
                <path
                  d={`${path.d} L ${path.pts[path.pts.length - 1].x} ${
                    height - PAD.bottom
                  } L ${path.pts[0].x} ${height - PAD.bottom} Z`}
                  fill={color}
                  opacity={0.1 * draw}
                />
              )}
              <path
                d={path.d}
                fill="none"
                stroke={color}
                strokeWidth={5}
                strokeLinecap="round"
                strokeLinejoin="round"
                pathLength={1}
                strokeDasharray={1}
                strokeDashoffset={1 - draw}
              />
              {draw > 0.02 && (
                <circle cx={head.x} cy={head.y} r={10} fill={color} />
              )}
              {showEndValue && draw > 0.02 && (
                <g>
                  <rect
                    x={head.x + 20}
                    y={head.y - 26}
                    width={formatValue(
                      series[si].points[endIdx].value, rest,
                    ).length * 15 + 32}
                    height={52}
                    rx={26}
                    fill={color}
                  />
                  <text
                    x={head.x + 36}
                    y={head.y + 9}
                    fill={theme.colors.background}
                    fontSize={26}
                    fontWeight={700}
                    style={theme.font.numeric as React.CSSProperties}
                  >
                    {formatValue(series[si].points[endIdx].value, rest)}
                  </text>
                </g>
              )}
            </g>
          );
        })}
      </svg>
      {series.length > 1 && series.some((s) => s.name) ? (
        <div style={{display: 'flex', gap: 40, marginTop: 8, opacity: axisP}}>
          {series.map((s, i) => (
            <div key={i} style={{display: 'flex', alignItems: 'center', gap: 14}}>
              <span
                style={{
                  width: 28,
                  height: 6,
                  borderRadius: 3,
                  background: s.color ?? theme.chart[i % theme.chart.length],
                }}
              />
              <span style={{fontSize: 26, color: theme.colors.neutral, fontWeight: 500}}>
                {s.name}
              </span>
            </div>
          ))}
        </div>
      ) : null}
    </div>
  );
};

/** Area chart — the line chart with its soft editorial fill enabled. */
export const AreaChart: React.FC<LineChartProps> = (props) => (
  <LineChart area {...props} />
);
