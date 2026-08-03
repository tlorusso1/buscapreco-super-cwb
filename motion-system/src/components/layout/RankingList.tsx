import React from 'react';
import {staggered, TimelineProps, useProgress} from '../../anim/motion';
import {useTheme} from '../../theme/theme';
import {AnimatedValue, ValueFormat} from '../animated/AnimatedValue';
import {Flag} from '../flags/Flag';

export interface RankingItem {
  label: string;
  value: number;
  country?: string;
  color?: string;
  highlight?: boolean;
}

export interface RankingListProps extends TimelineProps, ValueFormat {
  items: RankingItem[];
  /** Show only the first N entries (Top 5 / Top 10). */
  top?: number;
  showBars?: boolean;
}

/**
 * Broadcast ranking: numbered rows cascade in, position badges pop,
 * flags land, bars grow to relative scale and values count. The #1 row
 * (or any highlighted row) takes the primary color.
 */
export const RankingList: React.FC<RankingListProps> = ({
  items,
  top,
  showBars = true,
  ...rest
}) => {
  const list = (top ? items.slice(0, top) : items).slice();
  const max = Math.max(...list.map((i) => i.value)) || 1;
  return (
    <div style={{display: 'flex', flexDirection: 'column', gap: 30}}>
      {list.map((item, i) => (
        <RankingRow
          key={item.label}
          item={item}
          rank={i + 1}
          fraction={item.value / max}
          showBar={showBars}
          timeline={staggered(rest, i, 10)}
          format={rest}
        />
      ))}
    </div>
  );
};

const RankingRow: React.FC<{
  item: RankingItem;
  rank: number;
  fraction: number;
  showBar: boolean;
  timeline: TimelineProps;
  format: ValueFormat;
}> = ({item, rank, fraction, showBar, timeline, format}) => {
  const theme = useTheme();
  const p = useProgress({duration: 50, ...timeline});
  const badgeP = useProgress({duration: 40, ...timeline, delay: (timeline.delay ?? 0) + 8});
  const barP = useProgress({duration: 60, ...timeline, delay: (timeline.delay ?? 0) + 12});
  const emphasized = item.highlight || rank === 1;
  const barColor = item.color ?? (emphasized ? theme.colors.primary : theme.colors.muted);
  return (
    <div
      style={{
        fontFamily: theme.font.family,
        background: emphasized ? theme.colors.surface : 'transparent',
        border: `1px solid ${emphasized ? theme.colors.stroke : 'transparent'}`,
        borderRadius: theme.radius.md,
        padding: '26px 30px',
        opacity: p,
        transform: `translateX(${(1 - p) * 56}px)`,
      }}
    >
      <div style={{display: 'flex', alignItems: 'center', gap: 24}}>
        <div
          style={{
            width: 60,
            height: 60,
            borderRadius: 18,
            background: emphasized ? theme.colors.primary : theme.colors.surfaceRaised,
            color: theme.colors.white,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: 32,
            fontWeight: 800,
            transform: `scale(${badgeP})`,
            ...theme.font.numeric,
            flexShrink: 0,
          }}
        >
          {rank}
        </div>
        {item.country ? <Flag country={item.country} size={64} {...timeline} /> : null}
        <span
          style={{
            fontSize: 36,
            fontWeight: 700,
            color: emphasized ? theme.colors.white : theme.colors.neutral,
          }}
        >
          {item.label}
        </span>
        <span style={{marginLeft: 'auto'}}>
          <AnimatedValue
            value={item.value}
            {...format}
            {...timeline}
            style={{fontSize: 42, fontWeight: 800}}
            color={emphasized ? theme.colors.white : theme.colors.neutral}
          />
        </span>
      </div>
      {showBar ? (
        <div
          style={{
            marginTop: 20,
            height: 12,
            borderRadius: 6,
            background: theme.colors.grid,
            overflow: 'hidden',
          }}
        >
          <div
            style={{
              width: `${fraction * barP * 100}%`,
              height: '100%',
              borderRadius: 6,
              background: barColor,
            }}
          />
        </div>
      ) : null}
    </div>
  );
};
