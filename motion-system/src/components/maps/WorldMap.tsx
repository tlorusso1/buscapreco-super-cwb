import {GeoProjection} from 'd3-geo';
import React, {useMemo} from 'react';
import {interpolate} from 'remotion';
import {
  easeInOutQuint,
  TimelineProps,
  useEased,
  useProgress,
} from '../../anim/motion';
import {useTheme} from '../../theme/theme';
import {
  centroidOf,
  countries,
  findCountry,
  makeEuropeProjection,
  makeWorldProjection,
  pathFor,
} from './geo';

export interface MapHighlight extends TimelineProps {
  /** ISO alpha-2 code. */
  country: string;
  color?: string;
  label?: string;
  /** Pulse a location dot at the country centroid. */
  dot?: boolean;
}

export interface MapConnection extends TimelineProps {
  from: string;
  to: string;
  color?: string;
  label?: string;
}

export interface MapFocus {
  /** Country to zoom toward. */
  country: string;
  /** Zoom multiplier, e.g. 4 = 4× in. */
  zoom?: number;
  /** Frames the zoom takes. */
  duration?: number;
  delay?: number;
}

export interface WorldMapProps extends TimelineProps {
  width?: number;
  height?: number;
  region?: 'world' | 'europe';
  highlights?: MapHighlight[];
  connections?: MapConnection[];
  focus?: MapFocus;
}

/**
 * The cartographic centerpiece. Countries fade in as a dim landmass,
 * highlighted countries fill with the primary color, connections draw as
 * arcs with traveling dots, and an optional camera zoom pushes toward a
 * country — all declared in JSON.
 */
export const WorldMap: React.FC<WorldMapProps> = ({
  width = 1000,
  height = 900,
  region = 'world',
  highlights = [],
  connections = [],
  focus,
  ...timeline
}) => {
  const theme = useTheme();
  const baseP = useEased({duration: 50, ...timeline});

  const projection: GeoProjection = useMemo(
    () =>
      region === 'europe'
        ? makeEuropeProjection(width, height)
        : makeWorldProjection(width, height),
    [region, width, height],
  );
  const path = useMemo(() => pathFor(projection), [projection]);

  const landPaths = useMemo(
    () =>
      countries
        .map((f) => ({id: String(f.id ?? f.properties.name), d: path(f as any) ?? ''}))
        .filter((p) => p.d),
    [path],
  );

  // Camera: zoom toward the focused country's projected centroid.
  const zoomP = useEased(
    {
      duration: focus?.duration ?? 70,
      delay: (timeline.delay ?? 0) + (focus?.delay ?? 25),
      startFrame: timeline.startFrame,
    },
    easeInOutQuint,
  );
  let transform = '';
  if (focus) {
    const c = centroidOf(focus.country);
    if (c) {
      const [px, py] = projection(c) ?? [width / 2, height / 2];
      const zEnd = focus.zoom ?? 3.2;
      const z = 1 + (zEnd - 1) * zoomP;
      // Blend between identity and centered-zoom so the push feels like a camera move.
      const tx = interpolate(zoomP, [0, 1], [0, width / 2 - px * zEnd]);
      const ty = interpolate(zoomP, [0, 1], [0, height / 2 - py * zEnd]);
      transform = `translate(${tx} ${ty}) scale(${z})`;
    }
  }

  return (
    <svg width={width} height={height} style={{display: 'block'}}>
      <g transform={transform}>
        <g opacity={baseP}>
          {landPaths.map((p) => (
            <path
              key={p.id}
              d={p.d}
              fill={theme.colors.surfaceRaised}
              stroke={theme.colors.background}
              strokeWidth={0.6}
            />
          ))}
        </g>
        {highlights.map((h, i) => (
          <CountryHighlight
            key={h.country}
            projection={projection}
            highlight={h}
            timeline={{...timeline, delay: (timeline.delay ?? 0) + 15 + i * 10, ...h}}
          />
        ))}
        {connections.map((c, i) => (
          <CountryConnection
            key={`${c.from}-${c.to}`}
            projection={projection}
            connection={c}
            timeline={{...timeline, delay: (timeline.delay ?? 0) + 40 + i * 12, ...c}}
          />
        ))}
      </g>
    </svg>
  );
};

/** Europe-framed variant of the map. */
export const EuropeMap: React.FC<Omit<WorldMapProps, 'region'>> = (props) => (
  <WorldMap region="europe" {...props} />
);

export const CountryHighlight: React.FC<{
  projection: GeoProjection;
  highlight: MapHighlight;
  timeline: TimelineProps;
}> = ({projection, highlight, timeline}) => {
  const theme = useTheme();
  const p = useProgress({duration: 45, ...timeline});
  const pulse = useEased({duration: 90, ...timeline});
  const f = findCountry(highlight.country);
  if (!f) return null;
  const d = pathFor(projection)(f as any);
  const centroid = centroidOf(highlight.country);
  const point = centroid ? projection(centroid) : null;
  const color = highlight.color ?? theme.colors.primary;
  return (
    <g>
      {d ? (
        <path d={d} fill={color} opacity={p * 0.92} stroke={color} strokeWidth={1} />
      ) : null}
      {highlight.dot && point ? (
        <g>
          <circle
            cx={point[0]}
            cy={point[1]}
            r={6 + pulse * 20}
            fill="none"
            stroke={theme.colors.white}
            strokeWidth={2}
            opacity={(1 - pulse) * 0.8}
          />
          <circle cx={point[0]} cy={point[1]} r={7} fill={theme.colors.white} opacity={p} />
        </g>
      ) : null}
      {highlight.label && point ? (
        <g opacity={p}>
          <text
            x={point[0]}
            y={point[1] - 26}
            textAnchor="middle"
            fill={theme.colors.white}
            fontSize={30}
            fontWeight={700}
            fontFamily={theme.font.family}
            style={{letterSpacing: '0.02em'}}
          >
            {highlight.label}
          </text>
        </g>
      ) : null}
    </g>
  );
};

export const CountryConnection: React.FC<{
  projection: GeoProjection;
  connection: MapConnection;
  timeline: TimelineProps;
}> = ({projection, connection, timeline}) => {
  const theme = useTheme();
  const draw = useEased({duration: 70, ...timeline}, easeInOutQuint);
  const a = centroidOf(connection.from);
  const b = centroidOf(connection.to);
  if (!a || !b) return null;
  const p0 = projection(a);
  const p1 = projection(b);
  if (!p0 || !p1) return null;

  const mx = (p0[0] + p1[0]) / 2;
  const my = (p0[1] + p1[1]) / 2;
  const dx = p1[0] - p0[0];
  const dy = p1[1] - p0[1];
  const dist = Math.hypot(dx, dy);
  // Lift the control point perpendicular to the chord for a clean arc.
  const cx = mx - dy * 0.25;
  const cy = my + dx * 0.25 - dist * 0.12;

  const d = `M ${p0[0]} ${p0[1]} Q ${cx} ${cy} ${p1[0]} ${p1[1]}`;
  const color = connection.color ?? theme.colors.primary;

  // Point along the quadratic at t (for the traveling dot).
  const t = draw;
  const qx = (1 - t) * (1 - t) * p0[0] + 2 * (1 - t) * t * cx + t * t * p1[0];
  const qy = (1 - t) * (1 - t) * p0[1] + 2 * (1 - t) * t * cy + t * t * p1[1];

  return (
    <g>
      <path
        d={d}
        fill="none"
        stroke={color}
        strokeWidth={3.5}
        strokeLinecap="round"
        pathLength={1}
        strokeDasharray={1}
        strokeDashoffset={1 - draw}
        opacity={0.9}
      />
      {draw > 0.01 && draw < 0.999 ? (
        <circle cx={qx} cy={qy} r={7} fill={theme.colors.white} />
      ) : null}
      {[p0, p1].map((pt, i) => (
        <circle
          key={i}
          cx={pt[0]}
          cy={pt[1]}
          r={6}
          fill={theme.colors.white}
          opacity={i === 0 ? Math.min(draw * 4, 1) : draw > 0.95 ? 1 : 0}
        />
      ))}
      {connection.label && draw > 0.5 ? (
        <text
          x={cx}
          y={cy - 14}
          textAnchor="middle"
          fill={theme.colors.neutral}
          fontSize={24}
          fontWeight={600}
          fontFamily={theme.font.family}
          opacity={(draw - 0.5) * 2}
        >
          {connection.label}
        </text>
      ) : null}
    </g>
  );
};
