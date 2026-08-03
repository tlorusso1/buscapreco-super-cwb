import React from 'react';
import {TimelineProps, useEased, useProgress, easeInOutQuint} from '../../anim/motion';
import {useTheme} from '../../theme/theme';

/**
 * Animated pictograms — large stroke-drawn illustrations used as scene
 * accents. Each draws itself in with a pathLength dash sweep, then a
 * secondary element lands with the house spring (coin drops into the
 * wallet, items into the cart…). Calm, elegant, no bounce.
 */

interface PictogramProps extends TimelineProps {
  size?: number;
  color?: string;
  accent?: string;
}

const useDraw = (t: TimelineProps) => useEased({duration: 70, ...t}, easeInOutQuint);

const Stroke: React.FC<
  React.SVGProps<SVGPathElement> & {progress: number; d: string}
> = ({progress, ...props}) => (
  <path
    fill="none"
    strokeLinecap="round"
    strokeLinejoin="round"
    pathLength={1}
    strokeDasharray={1}
    strokeDashoffset={1 - progress}
    {...props}
  />
);

export const WalletAnimation: React.FC<PictogramProps> = ({
  size = 360,
  color,
  accent,
  ...timeline
}) => {
  const theme = useTheme();
  const draw = useDraw(timeline);
  const coin = useProgress({duration: 50, ...timeline, delay: (timeline.delay ?? 0) + 45});
  const c = color ?? theme.colors.white;
  const a = accent ?? theme.colors.primary;
  return (
    <svg width={size} height={size} viewBox="0 0 120 120">
      {/* coin dropping in */}
      <g
        style={{
          transform: `translateY(${(1 - coin) * -34}px)`,
          opacity: coin,
        }}
      >
        <circle cx="60" cy="34" r="13" fill="none" stroke={a} strokeWidth={4} />
        <text
          x="60"
          y="41"
          textAnchor="middle"
          fontSize="20"
          fontWeight="700"
          fill={a}
          fontFamily={theme.font.family}
        >
          $
        </text>
      </g>
      <Stroke
        progress={draw}
        d="M104 52H28a8 8 0 0 1 0-16h68v10"
        stroke={c}
        strokeWidth={4}
      />
      <Stroke
        progress={draw}
        d="M20 44v52a8 8 0 0 0 8 8h76V52"
        stroke={c}
        strokeWidth={4}
      />
      <circle cx="86" cy="78" r="4" fill={a} opacity={draw} />
    </svg>
  );
};

export const ShoppingCartAnimation: React.FC<PictogramProps> = ({
  size = 360,
  color,
  accent,
  ...timeline
}) => {
  const theme = useTheme();
  const draw = useDraw(timeline);
  const c = color ?? theme.colors.white;
  const a = accent ?? theme.colors.primary;
  return (
    <svg width={size} height={size} viewBox="0 0 120 120">
      {[0, 1, 2].map((i) => {
        const p = useProgress({
          duration: 45,
          ...timeline,
          delay: (timeline.delay ?? 0) + 40 + i * 10,
        });
        return (
          <rect
            key={i}
            x={40 + i * 16}
            y={40}
            width={12}
            height={14}
            rx={3}
            fill={a}
            style={{
              opacity: p,
              transform: `translateY(${(1 - p) * -28}px)`,
            }}
          />
        );
      })}
      <Stroke
        progress={draw}
        d="M14 18h12l13 52a8 8 0 0 0 8 6h40a8 8 0 0 0 8-6l9-40H32"
        stroke={c}
        strokeWidth={4}
      />
      <circle cx="50" cy="98" r="7" fill="none" stroke={c} strokeWidth={4} opacity={draw} />
      <circle cx="86" cy="98" r="7" fill="none" stroke={c} strokeWidth={4} opacity={draw} />
    </svg>
  );
};

export const HouseAnimation: React.FC<PictogramProps> = ({
  size = 360,
  color,
  accent,
  ...timeline
}) => {
  const theme = useTheme();
  const draw = useDraw(timeline);
  const glow = useProgress({duration: 50, ...timeline, delay: (timeline.delay ?? 0) + 50});
  const c = color ?? theme.colors.white;
  const a = accent ?? theme.colors.primary;
  return (
    <svg width={size} height={size} viewBox="0 0 120 120">
      <Stroke
        progress={draw}
        d="M16 58 60 20l44 38"
        stroke={c}
        strokeWidth={4}
      />
      <Stroke
        progress={draw}
        d="M28 54v44a6 6 0 0 0 6 6h52a6 6 0 0 0 6-6V54"
        stroke={c}
        strokeWidth={4}
      />
      {/* window lighting up */}
      <rect
        x="50"
        y="70"
        width="20"
        height="34"
        rx="3"
        fill={a}
        opacity={glow * 0.9}
      />
    </svg>
  );
};

export const RestaurantAnimation: React.FC<PictogramProps> = ({
  size = 360,
  color,
  accent,
  ...timeline
}) => {
  const theme = useTheme();
  const draw = useDraw(timeline);
  const plate = useProgress({duration: 55, ...timeline, delay: (timeline.delay ?? 0) + 40});
  const c = color ?? theme.colors.white;
  const a = accent ?? theme.colors.primary;
  return (
    <svg width={size} height={size} viewBox="0 0 120 120">
      {/* plate scaling in */}
      <g style={{transform: `scale(${plate})`, transformOrigin: '60px 64px'}}>
        <circle cx="60" cy="64" r="26" fill="none" stroke={a} strokeWidth={4} />
        <circle cx="60" cy="64" r="14" fill="none" stroke={a} strokeWidth={3} opacity={0.6} />
      </g>
      {/* fork */}
      <Stroke progress={draw} d="M20 24v20a6 6 0 0 0 6 6v46" stroke={c} strokeWidth={4} />
      <Stroke progress={draw} d="M32 24v20M20 32h12" stroke={c} strokeWidth={4} />
      {/* knife */}
      <Stroke
        progress={draw}
        d="M100 24c-5 0-9 7-9 15s4 15 9 15v42"
        stroke={c}
        strokeWidth={4}
      />
    </svg>
  );
};
