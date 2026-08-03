import React from 'react';
import {TimelineProps, useEased, useReveal} from '../../anim/motion';
import {type, useTheme} from '../../theme/theme';

export interface ValueFormat {
  /** Prefix, e.g. "€", "R$ " */
  prefix?: string;
  /** Suffix, e.g. "%", " pts" */
  suffix?: string;
  decimals?: number;
  /** Locale used for thousand separators. Defaults to 'en-US'. */
  locale?: string;
}

export const formatValue = (value: number, f: ValueFormat = {}): string => {
  const formatted = value.toLocaleString(f.locale ?? 'en-US', {
    minimumFractionDigits: f.decimals ?? 0,
    maximumFractionDigits: f.decimals ?? 0,
  });
  return `${f.prefix ?? ''}${formatted}${f.suffix ?? ''}`;
};

export interface AnimatedValueProps extends TimelineProps, ValueFormat {
  value: number;
  from?: number;
  style?: React.CSSProperties;
  color?: string;
}

/**
 * The core number primitive. Counts from `from` to `value` with an
 * expo-out ease and tabular figures so digits never jitter.
 * Everything else (counter / currency / percentage) is built on this.
 */
export const AnimatedValue: React.FC<AnimatedValueProps> = ({
  value,
  from = 0,
  style,
  color,
  ...rest
}) => {
  const theme = useTheme();
  const p = useEased({duration: 70, ...rest});
  const current = from + (value - from) * p;
  const reveal = useReveal({transition: 'fade', duration: 30, ...rest});
  return (
    <span
      style={{
        fontFamily: theme.font.family,
        color: color ?? theme.colors.white,
        ...theme.font.numeric,
        ...reveal,
        ...style,
      }}
    >
      {formatValue(current, rest)}
    </span>
  );
};

/** Plain integer counter. */
export const AnimatedCounter: React.FC<AnimatedValueProps> = (props) => (
  <AnimatedValue decimals={0} {...props} />
);

/** Percentage with an automatic "%" suffix. */
export const AnimatedPercentage: React.FC<AnimatedValueProps> = (props) => (
  <AnimatedValue suffix="%" {...props} />
);

export interface AnimatedCurrencyProps extends AnimatedValueProps {
  currency?: string;
}

/** Currency counter — symbol rendered slightly smaller, editorial style. */
export const AnimatedCurrency: React.FC<AnimatedCurrencyProps> = ({
  currency = '€',
  ...props
}) => <AnimatedValue prefix={`${currency}`} {...props} />;

export interface BigNumberProps extends AnimatedValueProps {
  label?: string;
  sublabel?: string;
  accent?: string;
  size?: number;
}

/**
 * Hero number lockup: eyebrow label, huge tabular number, caption.
 * The signature "numbers are the hero" element of the package.
 */
export const BigNumber: React.FC<BigNumberProps> = ({
  label,
  sublabel,
  accent,
  size,
  ...valueProps
}) => {
  const theme = useTheme();
  const labelReveal = useReveal({transition: 'fade', duration: 30, ...valueProps});
  const subReveal = useReveal({
    transition: 'slide-up',
    ...valueProps,
    delay: (valueProps.delay ?? 0) + 18,
  });
  return (
    <div style={{fontFamily: theme.font.family, textAlign: 'center'}}>
      {label ? (
        <div
          style={{
            ...type.label,
            color: accent ?? theme.colors.primary,
            marginBottom: 28,
            ...labelReveal,
          }}
        >
          {label}
        </div>
      ) : null}
      <div>
        <AnimatedValue
          {...valueProps}
          style={{
            ...type.numberHero,
            ...(size ? {fontSize: size} : null),
            ...valueProps.style,
          }}
        />
      </div>
      {sublabel ? (
        <div
          style={{
            ...type.body,
            color: theme.colors.neutral,
            marginTop: 28,
            ...subReveal,
          }}
        >
          {sublabel}
        </div>
      ) : null}
    </div>
  );
};
