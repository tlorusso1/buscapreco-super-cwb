import React from 'react';
import {TimelineProps, useProgress} from '../../anim/motion';
import {type, useTheme} from '../../theme/theme';
import {AnimatedValue, ValueFormat} from '../animated/AnimatedValue';
import {Icon, IconName} from '../icons/Icon';

export interface CardShellProps extends TimelineProps {
  children: React.ReactNode;
  padding?: number;
  accent?: string;
  style?: React.CSSProperties;
}

/**
 * Base surface every card sits on: flat panel, hairline border,
 * optional accent edge, spring entrance. No gradients, no glass.
 */
export const CardShell: React.FC<CardShellProps> = ({
  children,
  padding = 44,
  accent,
  style,
  ...timeline
}) => {
  const theme = useTheme();
  const p = useProgress({duration: 50, ...timeline});
  return (
    <div
      style={{
        background: theme.colors.surface,
        border: `1px solid ${theme.colors.stroke}`,
        borderLeft: accent ? `6px solid ${accent}` : `1px solid ${theme.colors.stroke}`,
        borderRadius: theme.radius.md,
        padding,
        fontFamily: theme.font.family,
        opacity: p,
        transform: `translateY(${(1 - p) * 40}px)`,
        ...style,
      }}
    >
      {children}
    </div>
  );
};

export interface StatCardProps extends TimelineProps, ValueFormat {
  label: string;
  value: number;
  sublabel?: string;
  icon?: IconName;
  /** 'up' | 'down' renders a trend arrow tinted green/red. */
  trend?: 'up' | 'down';
  color?: string;
  style?: React.CSSProperties;
}

/** KPI tile: eyebrow label, hero number, optional trend + caption. */
export const StatCard: React.FC<StatCardProps> = ({
  label,
  value,
  sublabel,
  icon,
  trend,
  color,
  style,
  ...rest
}) => {
  const theme = useTheme();
  const trendColor =
    trend === 'up' ? theme.colors.positive : trend === 'down' ? theme.colors.negative : undefined;
  return (
    <CardShell {...rest} style={style}>
      <div style={{display: 'flex', alignItems: 'center', gap: 16, marginBottom: 24}}>
        {icon ? (
          <Icon name={icon} size={40} color={color ?? theme.colors.primary} {...rest} />
        ) : null}
        <span style={{...type.label, fontSize: 24, color: theme.colors.neutral}}>
          {label}
        </span>
      </div>
      <div style={{display: 'flex', alignItems: 'baseline', gap: 20}}>
        <AnimatedValue
          value={value}
          {...rest}
          style={{...type.numberMedium, fontSize: 76}}
          color={color}
        />
        {trend ? (
          <Icon
            name={trend === 'up' ? 'trend-up' : 'trend-down'}
            size={44}
            color={trendColor}
            {...rest}
            delay={(rest.delay ?? 0) + 20}
          />
        ) : null}
      </div>
      {sublabel ? (
        <div style={{fontSize: 26, color: theme.colors.neutral, marginTop: 18}}>
          {sublabel}
        </div>
      ) : null}
    </CardShell>
  );
};

export interface InfoCardProps extends TimelineProps {
  title: string;
  body: string;
  icon?: IconName;
  accent?: string;
  style?: React.CSSProperties;
}

/** Editorial text card for context beats between data scenes. */
export const InfoCard: React.FC<InfoCardProps> = ({
  title,
  body,
  icon,
  accent,
  style,
  ...timeline
}) => {
  const theme = useTheme();
  return (
    <CardShell accent={accent ?? theme.colors.primary} {...timeline} style={style}>
      <div style={{display: 'flex', alignItems: 'center', gap: 20, marginBottom: 20}}>
        {icon ? (
          <Icon name={icon} size={44} color={accent ?? theme.colors.primary} {...timeline} />
        ) : null}
        <span style={{fontSize: 38, fontWeight: 700, color: theme.colors.white}}>
          {title}
        </span>
      </div>
      <p
        style={{
          ...type.body,
          color: theme.colors.neutral,
          margin: 0,
        }}
      >
        {body}
      </p>
    </CardShell>
  );
};

export interface ComparisonCardProps extends TimelineProps, ValueFormat {
  title?: string;
  left: {label: string; value: number; color?: string};
  right: {label: string; value: number; color?: string};
  style?: React.CSSProperties;
}

/**
 * Two values head-to-head with a proportional split bar — the fastest way
 * to read "A vs B" on screen.
 */
export const ComparisonCard: React.FC<ComparisonCardProps> = ({
  title,
  left,
  right,
  style,
  ...rest
}) => {
  const theme = useTheme();
  const p = useProgress({duration: 60, ...rest});
  const total = left.value + right.value || 1;
  const leftFrac = left.value / total;
  const lColor = left.color ?? theme.colors.primary;
  const rColor = right.color ?? theme.colors.neutral;
  return (
    <CardShell {...rest} style={style}>
      {title ? (
        <div style={{...type.label, color: theme.colors.neutral, marginBottom: 30}}>
          {title}
        </div>
      ) : null}
      <div style={{display: 'flex', justifyContent: 'space-between', marginBottom: 24}}>
        {[
          {side: left, color: lColor, align: 'left' as const},
          {side: right, color: rColor, align: 'right' as const},
        ].map(({side, color, align}) => (
          <div key={align} style={{textAlign: align}}>
            <AnimatedValue
              value={side.value}
              {...rest}
              style={{fontSize: 64, fontWeight: 800}}
              color={color}
            />
            <div style={{fontSize: 26, color: theme.colors.neutral, marginTop: 10}}>
              {side.label}
            </div>
          </div>
        ))}
      </div>
      <div
        style={{
          display: 'flex',
          height: 20,
          borderRadius: 10,
          overflow: 'hidden',
          gap: 4,
        }}
      >
        <div
          style={{
            width: `${leftFrac * 100 * p}%`,
            background: lColor,
            borderRadius: 10,
          }}
        />
        <div style={{flex: 1, background: rColor, opacity: 0.45, borderRadius: 10}} />
      </div>
    </CardShell>
  );
};
