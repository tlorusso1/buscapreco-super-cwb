import React from 'react';
import {AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig} from 'remotion';
import {staggered, TimelineProps, useEased, useProgress} from '../../anim/motion';
import {type, useTheme} from '../../theme/theme';
import {StatCard, StatCardProps} from '../cards/Cards';
import {Eyebrow, SceneSubtitle, SceneTitle} from './Titles';

/**
 * Frame-level layout primitives: page scaffold, split screens,
 * dashboards, hero and outro sections.
 */

/** Standard content frame with editorial margins + ambient backdrop. */
export const Page: React.FC<{
  children: React.ReactNode;
  align?: 'top' | 'center';
  padding?: number;
}> = ({children, align = 'center', padding}) => {
  const theme = useTheme();
  const {width, height} = useVideoConfig();
  const landscape = width > height;
  const pad = padding ?? Math.round(Math.min(width, height) * 0.074);
  // The type scale is tuned for the 1080-wide portrait canvas; in
  // landscape the same content is centered in a column and gently
  // scaled to the shorter axis so nothing overflows.
  const scale = landscape ? height / 1700 : 1;
  return (
    <AbsoluteFill style={{background: theme.colors.background}}>
      <Backdrop />
      <AbsoluteFill
        style={{
          padding: pad,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: align === 'center' ? 'center' : 'flex-start',
        }}
      >
        <div
          style={{
            width: '100%',
            maxWidth: landscape ? width * 0.72 : undefined,
            transform: landscape ? `scale(${scale})` : undefined,
            transformOrigin: align === 'center' ? 'center' : 'top center',
          }}
        >
          {children}
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/**
 * Extremely subtle ambient depth: a barely-there radial lift behind the
 * content and a hairline dot grid. Reads as texture, not decoration.
 */
export const Backdrop: React.FC = () => {
  const theme = useTheme();
  const frame = useCurrentFrame();
  const drift = Math.sin(frame / 240) * 30;
  return (
    <AbsoluteFill style={{overflow: 'hidden'}}>
      <div
        style={{
          position: 'absolute',
          top: `${-25 + drift / 10}%`,
          left: '-25%',
          width: '150%',
          height: '90%',
          background: `radial-gradient(ellipse at center, ${theme.colors.primary}0E 0%, transparent 65%)`,
        }}
      />
      <div
        style={{
          position: 'absolute',
          inset: 0,
          backgroundImage: `radial-gradient(${theme.colors.white}07 1.5px, transparent 1.5px)`,
          backgroundSize: '56px 56px',
          backgroundPosition: `0px ${drift}px`,
        }}
      />
    </AbsoluteFill>
  );
};

export interface SplitScreenProps extends TimelineProps {
  left: React.ReactNode;
  right: React.ReactNode;
  /** Vertical stacking for portrait, side-by-side for landscape. */
  direction?: 'auto' | 'row' | 'column';
  ratio?: number;
  gap?: number;
  divider?: boolean;
}

/** Two-panel layout with an animated hairline divider. */
export const SplitScreen: React.FC<SplitScreenProps> = ({
  left,
  right,
  direction = 'auto',
  ratio = 0.5,
  gap = 56,
  divider = true,
  ...timeline
}) => {
  const theme = useTheme();
  const {width, height} = useVideoConfig();
  const dividerP = useEased({duration: 50, ...timeline});
  const dir =
    direction === 'auto' ? (height > width ? 'column' : 'row') : direction;
  const isRow = dir === 'row';
  return (
    <div
      style={{
        display: 'flex',
        flexDirection: dir,
        gap,
        width: '100%',
        height: '100%',
        alignItems: 'stretch',
      }}
    >
      <div style={{flex: ratio, display: 'flex', flexDirection: 'column', justifyContent: 'center'}}>
        {left}
      </div>
      {divider ? (
        <div
          style={{
            alignSelf: 'stretch',
            width: isRow ? 2 : undefined,
            height: isRow ? undefined : 2,
            background: theme.colors.stroke,
            transform: isRow ? `scaleY(${dividerP})` : `scaleX(${dividerP})`,
          }}
        />
      ) : null}
      <div style={{flex: 1 - ratio, display: 'flex', flexDirection: 'column', justifyContent: 'center'}}>
        {right}
      </div>
    </div>
  );
};

export interface DashboardProps extends TimelineProps {
  title?: string;
  eyebrow?: string;
  stats: StatCardProps[];
  columns?: number;
}

/** Grid of KPI stat cards with a cascading entrance. */
export const Dashboard: React.FC<DashboardProps> = ({
  title,
  eyebrow,
  stats,
  columns = 2,
  ...timeline
}) => {
  return (
    <div style={{display: 'flex', flexDirection: 'column', gap: 48}}>
      {eyebrow ? <Eyebrow {...timeline}>{eyebrow}</Eyebrow> : null}
      {title ? (
        <SceneTitle {...timeline} accentRule={false} size={72}>
          {title}
        </SceneTitle>
      ) : null}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: `repeat(${columns}, 1fr)`,
          gap: 36,
        }}
      >
        {stats.map((s, i) => (
          <StatCard key={s.label} {...s} {...staggered(timeline, i, 8)} />
        ))}
      </div>
    </div>
  );
};

export interface HeroSectionProps extends TimelineProps {
  eyebrow?: string;
  title: string;
  subtitle?: string;
}

/**
 * Opening title sequence: kicker → cascading title words → subtitle,
 * with a slow ambient push-in on the whole lockup.
 */
export const HeroSection: React.FC<HeroSectionProps> = ({
  eyebrow,
  title,
  subtitle,
  ...timeline
}) => {
  const frame = useCurrentFrame();
  const {durationInFrames} = useVideoConfig();
  const drift = interpolate(frame, [0, durationInFrames], [1, 1.045]);
  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: 52,
        transform: `scale(${drift})`,
      }}
    >
      {eyebrow ? (
        <Eyebrow align="center" {...timeline}>
          {eyebrow}
        </Eyebrow>
      ) : null}
      <SceneTitle
        align="center"
        size={116}
        {...timeline}
        delay={(timeline.delay ?? 0) + 10}
      >
        {title}
      </SceneTitle>
      {subtitle ? (
        <SceneSubtitle align="center" {...timeline} delay={(timeline.delay ?? 0) + 45}>
          {subtitle}
        </SceneSubtitle>
      ) : null}
    </div>
  );
};

export interface OutroSectionProps extends TimelineProps {
  title: string;
  subtitle?: string;
  credit?: string;
}

/** Closing card: message, hairline rule, production credit. */
export const OutroSection: React.FC<OutroSectionProps> = ({
  title,
  subtitle,
  credit,
  ...timeline
}) => {
  const theme = useTheme();
  const ruleP = useEased({duration: 60, ...timeline, delay: (timeline.delay ?? 0) + 35});
  const creditP = useProgress({duration: 45, ...timeline, delay: (timeline.delay ?? 0) + 55});
  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: 44,
        fontFamily: theme.font.family,
      }}
    >
      <SceneTitle align="center" size={92} accentRule={false} {...timeline}>
        {title}
      </SceneTitle>
      {subtitle ? (
        <SceneSubtitle align="center" {...timeline} delay={(timeline.delay ?? 0) + 30}>
          {subtitle}
        </SceneSubtitle>
      ) : null}
      <div
        style={{
          width: 220,
          height: 2,
          background: theme.colors.stroke,
          transform: `scaleX(${ruleP})`,
        }}
      />
      {credit ? (
        <div
          style={{
            ...type.label,
            color: theme.colors.muted,
            opacity: creditP,
          }}
        >
          {credit}
        </div>
      ) : null}
    </div>
  );
};
