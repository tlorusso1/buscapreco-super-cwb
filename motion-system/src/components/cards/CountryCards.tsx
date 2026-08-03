import React from 'react';
import {staggered, TimelineProps, useProgress} from '../../anim/motion';
import {type, useTheme} from '../../theme/theme';
import {AnimatedBar} from '../animated/AnimatedBar';
import {AnimatedCurrency, AnimatedValue} from '../animated/AnimatedValue';
import {CardShell} from './Cards';
import {Flag} from '../flags/Flag';
import {Icon} from '../icons/Icon';

/**
 * The country data contract used across the whole comparison family.
 * This mirrors the JSON schema — a CountryCard renders one of these
 * objects with zero extra configuration.
 */
export interface CountryData {
  name: string;
  /** ISO alpha-2 for the flag + maps. */
  code: string;
  /** Monthly salary in the local-comparable currency. */
  salary?: number;
  currency?: string;
  /** Qualitative cost of living. */
  cost?: 'Low' | 'Medium' | 'High' | string;
  /** What the salary is worth back home. */
  equivalentBrazil?: number;
  /** Purchasing-power index 0–100. */
  purchasingPower?: number;
  highlight?: boolean;
}

const costColor = (cost: string | undefined, colors: any): string => {
  switch ((cost ?? '').toLowerCase()) {
    case 'low':
      return colors.positive;
    case 'high':
      return colors.negative;
    default:
      return colors.primary;
  }
};

export interface CountryCardProps extends TimelineProps {
  country: CountryData;
  style?: React.CSSProperties;
}

/** Full country profile card: flag, salary, cost, purchasing power. */
export const CountryCard: React.FC<CountryCardProps> = ({country, style, ...timeline}) => {
  const theme = useTheme();
  return (
    <CardShell
      {...timeline}
      style={style}
      accent={country.highlight ? theme.colors.primary : undefined}
    >
      <div style={{display: 'flex', alignItems: 'center', gap: 26, marginBottom: 36}}>
        <Flag country={country.code} size={88} {...timeline} />
        <div style={{fontSize: 46, fontWeight: 800, color: theme.colors.white}}>
          {country.name}
        </div>
      </div>
      {country.salary !== undefined ? (
        <Metric
          label="Monthly salary"
          timeline={staggered(timeline, 1, 8)}
          value={
            <AnimatedCurrency
              value={country.salary}
              currency={country.currency ?? '€'}
              {...staggered(timeline, 1, 8)}
              style={{fontSize: 58, fontWeight: 800}}
            />
          }
        />
      ) : null}
      {country.cost ? (
        <Metric
          label="Cost of living"
          timeline={staggered(timeline, 2, 8)}
          value={
            <span
              style={{
                fontSize: 40,
                fontWeight: 700,
                color: costColor(country.cost, theme.colors),
              }}
            >
              {country.cost}
            </span>
          }
        />
      ) : null}
      {country.purchasingPower !== undefined ? (
        <div style={{marginTop: 30}}>
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'baseline',
              marginBottom: 14,
            }}
          >
            <span style={{...type.label, fontSize: 22, color: theme.colors.neutral}}>
              Purchasing power
            </span>
            <AnimatedValue
              value={country.purchasingPower}
              {...staggered(timeline, 3, 8)}
              style={{fontSize: 40, fontWeight: 800}}
              color={theme.colors.primary}
            />
          </div>
          <AnimatedBar
            fraction={country.purchasingPower / 100}
            height={16}
            {...staggered(timeline, 3, 8)}
          />
        </div>
      ) : null}
    </CardShell>
  );
};

const Metric: React.FC<{
  label: string;
  value: React.ReactNode;
  timeline: TimelineProps;
}> = ({label, value, timeline}) => {
  const theme = useTheme();
  const p = useProgress({duration: 45, ...timeline});
  return (
    <div
      style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'baseline',
        padding: '22px 0',
        borderBottom: `1px solid ${theme.colors.grid}`,
        opacity: p,
        transform: `translateY(${(1 - p) * 16}px)`,
      }}
    >
      <span style={{...type.label, fontSize: 22, color: theme.colors.neutral}}>{label}</span>
      {value}
    </div>
  );
};

/** Focused single-metric cards, all sharing the same anatomy. */

export const SalaryCard: React.FC<CountryCardProps> = ({country, style, ...timeline}) => {
  const theme = useTheme();
  return (
    <CardShell {...timeline} style={style}>
      <div style={{display: 'flex', alignItems: 'center', gap: 22, marginBottom: 30}}>
        <Icon name="banknote" size={46} color={theme.colors.primary} {...timeline} />
        <span style={{...type.label, color: theme.colors.neutral}}>Monthly salary</span>
      </div>
      <div style={{display: 'flex', alignItems: 'center', gap: 24}}>
        <Flag country={country.code} size={72} {...timeline} />
        <AnimatedCurrency
          value={country.salary ?? 0}
          currency={country.currency ?? '€'}
          {...timeline}
          style={{fontSize: 84, fontWeight: 800}}
        />
      </div>
      {country.equivalentBrazil !== undefined ? (
        <div style={{marginTop: 26, fontSize: 28, color: theme.colors.neutral}}>
          Worth{' '}
          <AnimatedCurrency
            value={country.equivalentBrazil}
            currency="R$ "
            {...timeline}
            delay={(timeline.delay ?? 0) + 20}
            style={{fontSize: 34, fontWeight: 700}}
            color={theme.colors.positive}
          />{' '}
          in Brazil
        </div>
      ) : null}
    </CardShell>
  );
};

export const CostOfLivingCard: React.FC<CountryCardProps> = ({
  country,
  style,
  ...timeline
}) => {
  const theme = useTheme();
  const color = costColor(country.cost, theme.colors);
  return (
    <CardShell {...timeline} style={style} accent={color}>
      <div style={{display: 'flex', alignItems: 'center', gap: 22, marginBottom: 30}}>
        <Icon name="cart" size={46} color={color} {...timeline} />
        <span style={{...type.label, color: theme.colors.neutral}}>Cost of living</span>
      </div>
      <div style={{display: 'flex', alignItems: 'center', gap: 24}}>
        <Flag country={country.code} size={72} {...timeline} />
        <span style={{fontSize: 72, fontWeight: 800, color}}>{country.cost}</span>
      </div>
    </CardShell>
  );
};

export const PurchasingPowerCard: React.FC<CountryCardProps> = ({
  country,
  style,
  ...timeline
}) => {
  const theme = useTheme();
  const pp = country.purchasingPower ?? 0;
  return (
    <CardShell {...timeline} style={style}>
      <div style={{display: 'flex', alignItems: 'center', gap: 22, marginBottom: 30}}>
        <Icon name="wallet" size={46} color={theme.colors.primary} {...timeline} />
        <span style={{...type.label, color: theme.colors.neutral}}>Purchasing power</span>
      </div>
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 26,
          marginBottom: 26,
        }}
      >
        <Flag country={country.code} size={72} {...timeline} />
        <AnimatedValue
          value={pp}
          suffix=" / 100"
          {...timeline}
          style={{fontSize: 76, fontWeight: 800}}
        />
      </div>
      <AnimatedBar fraction={pp / 100} height={18} {...timeline} />
    </CardShell>
  );
};

export interface CountryComparisonProps extends TimelineProps {
  countries: CountryData[];
  /** Which metric drives the comparison bars. */
  metric?: 'salary' | 'purchasingPower' | 'equivalentBrazil';
}

/**
 * Side-by-side country duel. Flags, salaries, cost of living, purchasing
 * power and Brazil-equivalent, with proportional bars that animate and
 * numbers that count — the signature scene of the package.
 */
export const CountryComparison: React.FC<CountryComparisonProps> = ({
  countries,
  metric = 'salary',
  ...timeline
}) => {
  const theme = useTheme();
  const max = Math.max(...countries.map((c) => Number(c[metric] ?? 0))) || 1;
  return (
    <div style={{display: 'flex', flexDirection: 'column', gap: 36}}>
      {countries.map((c, i) => {
        const t = staggered(timeline, i, 12);
        const value = Number(c[metric] ?? 0);
        return (
          <CardShell key={c.code} {...t} accent={c.highlight ? theme.colors.primary : undefined}>
            <div style={{display: 'flex', alignItems: 'center', gap: 24, marginBottom: 26}}>
              <Flag country={c.code} size={76} {...t} />
              <span style={{fontSize: 42, fontWeight: 800, color: theme.colors.white}}>
                {c.name}
              </span>
              <span style={{marginLeft: 'auto'}}>
                {metric === 'purchasingPower' ? (
                  <AnimatedValue value={value} {...t} style={{fontSize: 54, fontWeight: 800}} />
                ) : (
                  <AnimatedCurrency
                    value={value}
                    currency={metric === 'equivalentBrazil' ? 'R$ ' : (c.currency ?? '€')}
                    {...t}
                    style={{fontSize: 54, fontWeight: 800}}
                  />
                )}
              </span>
            </div>
            <AnimatedBar
              fraction={value / max}
              height={18}
              color={c.highlight ? theme.colors.primary : theme.colors.muted}
              {...t}
            />
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                marginTop: 24,
                fontSize: 25,
                color: theme.colors.neutral,
              }}
            >
              {c.cost ? <span>Cost of living: {c.cost}</span> : <span />}
              {c.purchasingPower !== undefined && metric !== 'purchasingPower' ? (
                <span>Purchasing power {c.purchasingPower}/100</span>
              ) : null}
            </div>
          </CardShell>
        );
      })}
    </div>
  );
};
