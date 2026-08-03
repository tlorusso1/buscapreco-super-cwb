import React from 'react';
import {TimelineProps, useEased, useProgress} from '../../anim/motion';
import {type, useTheme} from '../../theme/theme';

export interface SceneTitleProps extends TimelineProps {
  children: React.ReactNode;
  align?: 'left' | 'center';
  size?: number;
  accentRule?: boolean;
  style?: React.CSSProperties;
}

/**
 * Primary scene title. Each word rises independently behind a baseline
 * mask — the Apple-keynote entrance. An optional royal-blue rule
 * underlines the lockup.
 */
export const SceneTitle: React.FC<SceneTitleProps> = ({
  children,
  align = 'left',
  size,
  accentRule = true,
  style,
  ...timeline
}) => {
  const theme = useTheme();
  const ruleP = useEased({duration: 50, ...timeline, delay: (timeline.delay ?? 0) + 20});
  const words = typeof children === 'string' ? children.split(' ') : null;
  return (
    <div
      style={{
        fontFamily: theme.font.family,
        textAlign: align,
        ...style,
      }}
    >
      <h1
        style={{
          ...type.title,
          ...(size ? {fontSize: size} : null),
          color: theme.colors.white,
          margin: 0,
        }}
      >
        {words
          ? words.map((w, i) => (
              <Word key={i} timeline={{...timeline, delay: (timeline.delay ?? 0) + i * 5}}>
                {w}
              </Word>
            ))
          : children}
      </h1>
      {accentRule ? (
        <div
          style={{
            width: 120,
            height: 8,
            borderRadius: 4,
            background: theme.colors.primary,
            marginTop: 36,
            marginLeft: align === 'center' ? 'auto' : 0,
            marginRight: align === 'center' ? 'auto' : 0,
            transform: `scaleX(${ruleP})`,
            transformOrigin: align === 'center' ? 'center' : 'left',
          }}
        />
      ) : null}
    </div>
  );
};

const Word: React.FC<{children: string; timeline: TimelineProps}> = ({
  children,
  timeline,
}) => {
  const p = useProgress({duration: 45, ...timeline});
  return (
    <span
      style={{
        display: 'inline-block',
        overflow: 'hidden',
        verticalAlign: 'bottom',
        // Trailing spaces are trimmed inside inline-blocks, so word
        // separation is restored with an em-based margin instead.
        marginRight: '0.24em',
      }}
    >
      <span
        style={{
          display: 'inline-block',
          transform: `translateY(${(1 - p) * 105}%)`,
          opacity: p,
        }}
      >
        {children}
      </span>
    </span>
  );
};

export interface SceneSubtitleProps extends TimelineProps {
  children: React.ReactNode;
  align?: 'left' | 'center';
  color?: string;
  style?: React.CSSProperties;
}

/** Supporting subtitle — fades up after the title has landed. */
export const SceneSubtitle: React.FC<SceneSubtitleProps> = ({
  children,
  align = 'left',
  color,
  style,
  ...timeline
}) => {
  const theme = useTheme();
  const p = useProgress({duration: 45, delay: 15, ...timeline});
  return (
    <p
      style={{
        ...type.body,
        fontSize: 36,
        color: color ?? theme.colors.neutral,
        textAlign: align,
        margin: 0,
        fontFamily: theme.font.family,
        opacity: p,
        transform: `translateY(${(1 - p) * 28}px)`,
        ...style,
      }}
    >
      {children}
    </p>
  );
};

export interface EyebrowProps extends TimelineProps {
  children: React.ReactNode;
  align?: 'left' | 'center';
  color?: string;
}

/** Small uppercase kicker above titles. */
export const Eyebrow: React.FC<EyebrowProps> = ({children, align = 'left', color, ...t}) => {
  const theme = useTheme();
  const p = useProgress({duration: 40, ...t});
  return (
    <div
      style={{
        ...type.label,
        color: color ?? theme.colors.primary,
        textAlign: align,
        fontFamily: theme.font.family,
        opacity: p,
        transform: `translateY(${(1 - p) * 16}px)`,
      }}
    >
      {children}
    </div>
  );
};

export interface LowerThirdProps extends TimelineProps {
  title: string;
  subtitle?: string;
  accent?: string;
}

/**
 * Broadcast lower third: accent bar wipes in, then the text block slides
 * out of it. Sits in the safe area of the frame.
 */
export const LowerThird: React.FC<LowerThirdProps> = ({
  title,
  subtitle,
  accent,
  ...timeline
}) => {
  const theme = useTheme();
  const barP = useProgress({duration: 40, ...timeline});
  const textP = useProgress({duration: 45, ...timeline, delay: (timeline.delay ?? 0) + 12});
  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'stretch',
        fontFamily: theme.font.family,
      }}
    >
      <div
        style={{
          width: 10,
          borderRadius: 5,
          background: accent ?? theme.colors.primary,
          transform: `scaleY(${barP})`,
          transformOrigin: 'bottom',
        }}
      />
      <div
        style={{
          paddingLeft: 28,
          overflow: 'hidden',
        }}
      >
        <div
          style={{
            fontSize: 42,
            fontWeight: 800,
            color: theme.colors.white,
            transform: `translateX(${(1 - textP) * -40}px)`,
            opacity: textP,
          }}
        >
          {title}
        </div>
        {subtitle ? (
          <div
            style={{
              fontSize: 27,
              fontWeight: 500,
              color: theme.colors.neutral,
              marginTop: 8,
              transform: `translateX(${(1 - textP) * -60}px)`,
              opacity: textP,
            }}
          >
            {subtitle}
          </div>
        ) : null}
      </div>
    </div>
  );
};

export interface CalloutProps extends TimelineProps {
  children: React.ReactNode;
  accent?: string;
  align?: 'left' | 'center';
}

/** Emphasized editorial pull-quote / annotation. */
export const Callout: React.FC<CalloutProps> = ({
  children,
  accent,
  align = 'left',
  ...timeline
}) => {
  const theme = useTheme();
  const p = useProgress({duration: 50, ...timeline});
  return (
    <div
      style={{
        fontFamily: theme.font.family,
        borderLeft: align === 'left' ? `8px solid ${accent ?? theme.colors.primary}` : undefined,
        paddingLeft: align === 'left' ? 36 : 0,
        textAlign: align,
        fontSize: 44,
        fontWeight: 700,
        lineHeight: 1.3,
        letterSpacing: '-0.02em',
        color: theme.colors.white,
        opacity: p,
        transform: `translateY(${(1 - p) * 32}px)`,
      }}
    >
      {children}
    </div>
  );
};
