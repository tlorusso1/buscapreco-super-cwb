import React from 'react';
import {staggered, TimelineProps, useEased, useProgress} from '../../anim/motion';
import {type, useTheme} from '../../theme/theme';

export interface TimelineEvent {
  date: string;
  title: string;
  description?: string;
}

export interface TimelineComponentProps extends TimelineProps {
  events: TimelineEvent[];
}

/**
 * Vertical editorial timeline: the spine draws downward, nodes pop as
 * the line reaches them, entries slide in from the right.
 */
export const Timeline: React.FC<TimelineComponentProps> = ({events, ...timeline}) => {
  const theme = useTheme();
  const lineP = useEased({duration: events.length * 18, ...timeline});
  return (
    <div style={{position: 'relative', fontFamily: theme.font.family, paddingLeft: 64}}>
      <div
        style={{
          position: 'absolute',
          left: 14,
          top: 12,
          bottom: 12,
          width: 4,
          borderRadius: 2,
          background: theme.colors.grid,
        }}
      />
      <div
        style={{
          position: 'absolute',
          left: 14,
          top: 12,
          height: `calc(${lineP * 100}% - 24px)`,
          width: 4,
          borderRadius: 2,
          background: theme.colors.primary,
        }}
      />
      <div style={{display: 'flex', flexDirection: 'column', gap: 56}}>
        {events.map((e, i) => (
          <TimelineEntry key={i} event={e} timeline={staggered(timeline, i, 16)} />
        ))}
      </div>
    </div>
  );
};

const TimelineEntry: React.FC<{event: TimelineEvent; timeline: TimelineProps}> = ({
  event,
  timeline,
}) => {
  const theme = useTheme();
  const p = useProgress({duration: 45, ...timeline});
  return (
    <div style={{position: 'relative'}}>
      <div
        style={{
          position: 'absolute',
          left: -64 + 4,
          top: 8,
          width: 24,
          height: 24,
          borderRadius: 12,
          background: theme.colors.background,
          border: `5px solid ${theme.colors.primary}`,
          transform: `scale(${p})`,
        }}
      />
      <div style={{opacity: p, transform: `translateX(${(1 - p) * 48}px)`}}>
        <div style={{...type.label, fontSize: 23, color: theme.colors.primary, marginBottom: 10}}>
          {event.date}
        </div>
        <div style={{fontSize: 40, fontWeight: 700, color: theme.colors.white}}>
          {event.title}
        </div>
        {event.description ? (
          <div style={{fontSize: 28, color: theme.colors.neutral, marginTop: 10, lineHeight: 1.4}}>
            {event.description}
          </div>
        ) : null}
      </div>
    </div>
  );
};
