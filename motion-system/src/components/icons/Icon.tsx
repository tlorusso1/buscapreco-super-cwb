import React from 'react';
import {TimelineProps, useEased} from '../../anim/motion';
import {useTheme} from '../../theme/theme';

/**
 * Minimal outline icon set (24×24 grid, consistent 2px stroke).
 * Geometry follows the Feather style: round caps, round joins,
 * optical centering. Icons are keyed so JSON can reference them by name.
 */
const PATHS: Record<string, React.ReactNode> = {
  wallet: (
    <>
      <path d="M21 8H5a2 2 0 0 1-2-2 2 2 0 0 1 2-2h14v4" />
      <path d="M3 6v12a2 2 0 0 0 2 2h16V8" />
      <path d="M16 13.5h.01" />
    </>
  ),
  cart: (
    <>
      <circle cx="9" cy="21" r="1.4" />
      <circle cx="19" cy="21" r="1.4" />
      <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6" />
    </>
  ),
  house: (
    <>
      <path d="M3 10.5 12 3l9 7.5V20a1.5 1.5 0 0 1-1.5 1.5h-15A1.5 1.5 0 0 1 3 20Z" />
      <path d="M9 21.5v-8h6v8" />
    </>
  ),
  restaurant: (
    <>
      <path d="M5 2v8a2 2 0 0 0 2 2v10" />
      <path d="M9 2v6M5 5h4" />
      <path d="M17 2c-1.7 0-3 2.2-3 5s1.3 5 3 5v10" />
    </>
  ),
  coin: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7v10M15 9.5c0-1.4-1.3-2-3-2s-3 .6-3 2 1.2 1.9 3 2.3 3 1 3 2.2-1.3 2-3 2-3-.6-3-2" />
    </>
  ),
  banknote: (
    <>
      <rect x="2" y="6" width="20" height="12" rx="2" />
      <circle cx="12" cy="12" r="2.6" />
      <path d="M5.5 9.5h.01M18.5 14.5h.01" />
    </>
  ),
  chart: (
    <>
      <path d="M3 3v18h18" />
      <path d="M7 15l4-5 3.5 3L19 7" />
    </>
  ),
  globe: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M3 12h18M12 3c2.5 2.4 3.8 5.6 3.8 9S14.5 18.6 12 21c-2.5-2.4-3.8-5.6-3.8-9S9.5 5.4 12 3Z" />
    </>
  ),
  pin: (
    <>
      <path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z" />
      <circle cx="12" cy="10" r="3" />
    </>
  ),
  plane: (
    <>
      <path d="M17.8 19.2 16 11l3.5-3.5a2.12 2.12 0 0 0-3-3L13 8 4.8 6.2c-.5-.1-.9.1-1.1.5l-.3.5c-.2.5-.1 1 .3 1.3L9 12l-2 3H4l-1 1 3 2 2 3 1-1v-3l3-2 3.5 5.3c.3.4.8.5 1.3.3l.5-.2c.4-.3.6-.7.5-1.2Z" />
    </>
  ),
  briefcase: (
    <>
      <rect x="2" y="7" width="20" height="14" rx="2" />
      <path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16" />
    </>
  ),
  'arrow-up': <path d="M12 19V5M5 12l7-7 7 7" />,
  'arrow-down': <path d="M12 5v14M19 12l-7 7-7-7" />,
  'arrow-right': <path d="M5 12h14M12 5l7 7-7 7" />,
  'trend-up': (
    <>
      <path d="M23 6l-9.5 9.5-5-5L1 18" />
      <path d="M17 6h6v6" />
    </>
  ),
  'trend-down': (
    <>
      <path d="M23 18l-9.5-9.5-5 5L1 6" />
      <path d="M17 18h6v-6" />
    </>
  ),
  users: (
    <>
      <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
      <circle cx="9" cy="7" r="4" />
      <path d="M23 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75" />
    </>
  ),
  heart: (
    <path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.6l-1-1a5.5 5.5 0 0 0-7.8 7.8l1 1L12 21.2l7.8-7.8 1-1a5.5 5.5 0 0 0 0-7.8Z" />
  ),
  shield: (
    <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10Z" />
  ),
  bolt: <path d="M13 2 3 14h9l-1 8 10-12h-9l1-8Z" />,
  check: <path d="M20 6 9 17l-5-5" />,
  clock: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7v5l3 3" />
    </>
  ),
  calendar: (
    <>
      <rect x="3" y="4" width="18" height="18" rx="2" />
      <path d="M16 2v4M8 2v4M3 10h18" />
    </>
  ),
  building: (
    <>
      <rect x="4" y="2" width="16" height="20" rx="1" />
      <path d="M9 22v-4h6v4M8 6h.01M12 6h.01M16 6h.01M8 10h.01M12 10h.01M16 10h.01M8 14h.01M12 14h.01M16 14h.01" />
    </>
  ),
  car: (
    <>
      <path d="M5 11l1.5-4.5A2 2 0 0 1 8.4 5h7.2a2 2 0 0 1 1.9 1.5L19 11" />
      <rect x="3" y="11" width="18" height="7" rx="2" />
      <path d="M6.5 14.5h.01M17.5 14.5h.01" />
    </>
  ),
  health: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 8v8M8 12h8" />
    </>
  ),
  education: (
    <>
      <path d="M22 9 12 4 2 9l10 5 10-5Z" />
      <path d="M6 11.5V16c0 1.5 2.7 3 6 3s6-1.5 6-3v-4.5" />
    </>
  ),
  tag: (
    <>
      <path d="M20.6 13.4 12 22 2 12V2h10l8.6 8.6a2 2 0 0 1 0 2.8Z" />
      <path d="M7 7h.01" />
    </>
  ),
  percent: (
    <>
      <path d="M19 5 5 19" />
      <circle cx="6.5" cy="6.5" r="2.5" />
      <circle cx="17.5" cy="17.5" r="2.5" />
    </>
  ),
};

export type IconName = keyof typeof PATHS | (string & {});

export interface IconProps extends TimelineProps {
  name: IconName;
  size?: number;
  color?: string;
  strokeWidth?: number;
  /** Animate the stroke drawing itself in. */
  draw?: boolean;
  style?: React.CSSProperties;
}

export const Icon: React.FC<IconProps> = ({
  name,
  size = 48,
  color,
  strokeWidth = 2,
  draw = false,
  style,
  ...timeline
}) => {
  const theme = useTheme();
  const p = useEased({duration: 50, ...timeline});
  const content = PATHS[name] ?? PATHS.tag;
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke={color ?? theme.colors.white}
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      style={{
        ...(draw
          ? undefined
          : {opacity: p, transform: `scale(${0.85 + 0.15 * p})`}),
        ...style,
      }}
    >
      {draw ? (
        <g
          style={{
            // pathLength normalization lets one dash rule animate any shape
          }}
        >
          {React.Children.map(content as React.ReactElement, (child) => child)}
        </g>
      ) : (
        content
      )}
    </svg>
  );
};

export interface IconGridProps extends TimelineProps {
  items: {icon: IconName; label: string; value?: string; color?: string}[];
  columns?: number;
  iconSize?: number;
}

/** Grid of labeled icons with a staggered entrance. */
export const IconGrid: React.FC<IconGridProps> = ({
  items,
  columns = 2,
  iconSize = 64,
  ...timeline
}) => {
  const theme = useTheme();
  return (
    <div
      style={{
        display: 'grid',
        gridTemplateColumns: `repeat(${columns}, 1fr)`,
        gap: 32,
        fontFamily: theme.font.family,
      }}
    >
      {items.map((item, i) => (
        <IconGridCell
          key={i}
          item={item}
          iconSize={iconSize}
          timeline={{...timeline, delay: (timeline.delay ?? 0) + i * 7}}
        />
      ))}
    </div>
  );
};

const IconGridCell: React.FC<{
  item: {icon: IconName; label: string; value?: string; color?: string};
  iconSize: number;
  timeline: TimelineProps;
}> = ({item, iconSize, timeline}) => {
  const theme = useTheme();
  const p = useEased({duration: 45, ...timeline});
  return (
    <div
      style={{
        background: theme.colors.surface,
        border: `1px solid ${theme.colors.stroke}`,
        borderRadius: theme.radius.md,
        padding: 36,
        display: 'flex',
        flexDirection: 'column',
        gap: 20,
        opacity: p,
        transform: `translateY(${(1 - p) * 32}px)`,
      }}
    >
      <Icon
        name={item.icon}
        size={iconSize}
        color={item.color ?? theme.colors.primary}
        {...timeline}
      />
      {item.value ? (
        <div
          style={{
            fontSize: 44,
            fontWeight: 800,
            color: theme.colors.white,
            ...theme.font.numeric,
          }}
        >
          {item.value}
        </div>
      ) : null}
      <div style={{fontSize: 26, fontWeight: 500, color: theme.colors.neutral}}>
        {item.label}
      </div>
    </div>
  );
};
