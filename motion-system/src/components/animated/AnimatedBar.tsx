import React from 'react';
import {TimelineProps, useProgress} from '../../anim/motion';
import {useTheme} from '../../theme/theme';

export interface AnimatedBarProps extends TimelineProps {
  /** 0–1 fraction of the track the bar should fill. */
  fraction: number;
  color?: string;
  trackColor?: string;
  height?: number;
  width?: number | string;
  direction?: 'horizontal' | 'vertical';
  radius?: number;
  style?: React.CSSProperties;
}

/**
 * The atomic bar. Grows with the house spring from zero to `fraction`
 * of its track. Both chart families and every progress element use it.
 */
export const AnimatedBar: React.FC<AnimatedBarProps> = ({
  fraction,
  color,
  trackColor,
  height = 18,
  width = '100%',
  direction = 'horizontal',
  radius,
  style,
  ...timeline
}) => {
  const theme = useTheme();
  const p = useProgress({duration: 55, ...timeline});
  const horizontal = direction === 'horizontal';
  const r = radius ?? height / 2;
  return (
    <div
      style={{
        position: 'relative',
        width: horizontal ? width : height,
        height: horizontal ? height : width,
        background: trackColor ?? theme.colors.grid,
        borderRadius: r,
        overflow: 'hidden',
        ...style,
      }}
    >
      <div
        style={{
          position: 'absolute',
          left: 0,
          bottom: 0,
          background: color ?? theme.colors.primary,
          borderRadius: r,
          width: horizontal ? `${fraction * p * 100}%` : '100%',
          height: horizontal ? '100%' : `${fraction * p * 100}%`,
        }}
      />
    </div>
  );
};

export interface ProgressBarProps extends AnimatedBarProps {
  label?: string;
  showValue?: boolean;
  valueSuffix?: string;
}

/** Labeled progress bar with a live counting value. */
export const ProgressBar: React.FC<ProgressBarProps> = ({
  label,
  showValue = true,
  valueSuffix = '%',
  ...bar
}) => {
  const theme = useTheme();
  const p = useProgress({duration: 55, ...bar});
  return (
    <div style={{fontFamily: theme.font.family, width: bar.width ?? '100%'}}>
      {(label || showValue) && (
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'baseline',
            marginBottom: 14,
          }}
        >
          <span style={{fontSize: 28, fontWeight: 600, color: theme.colors.white}}>
            {label}
          </span>
          {showValue && (
            <span
              style={{
                fontSize: 30,
                fontWeight: 700,
                color: bar.color ?? theme.colors.primary,
                ...theme.font.numeric,
              }}
            >
              {Math.round(bar.fraction * 100 * p)}
              {valueSuffix}
            </span>
          )}
        </div>
      )}
      <AnimatedBar {...bar} width="100%" />
    </div>
  );
};
