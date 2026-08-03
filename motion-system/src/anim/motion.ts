import {Easing, interpolate, spring, useCurrentFrame, useVideoConfig} from 'remotion';

/**
 * Motion language of the whole package.
 *
 * One spring, one easing family, used everywhere — that consistency is what
 * makes broadcast packages feel engineered rather than assembled.
 * Damping 200 gives the classic Apple-keynote settle: fast attack, zero
 * overshoot, long elegant tail.
 */
export const SPRING_SMOOTH = {damping: 200, stiffness: 100, mass: 1};

/** Slightly quicker variant for small UI elements (ticks, labels, dots). */
export const SPRING_SNAPPY = {damping: 200, stiffness: 180, mass: 0.8};

/** Expo-out — used for masks, sweeps and chart draws. */
export const easeOutExpo = Easing.bezier(0.16, 1, 0.3, 1);
export const easeInOutQuint = Easing.bezier(0.83, 0, 0.17, 1);

export type TransitionType =
  | 'fade'
  | 'slide-up'
  | 'slide-down'
  | 'slide-left'
  | 'slide-right'
  | 'zoom'
  | 'blur'
  | 'mask'
  | 'none';

/**
 * Universal timeline contract. Every component in the system accepts this,
 * so any element's entrance can be re-choreographed straight from JSON.
 */
export interface TimelineProps {
  startFrame?: number;
  duration?: number;
  delay?: number;
  transition?: TransitionType;
  opacity?: number;
  scale?: number;
  rotation?: number;
}

/**
 * Spring-based progress (0 → 1) for a timeline entry.
 * `durationInFrames` rescales the spring so timing stays predictable.
 */
export const useProgress = (t: TimelineProps = {}): number => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const start = (t.startFrame ?? 0) + (t.delay ?? 0);
  return spring({
    frame: frame - start,
    fps,
    config: SPRING_SMOOTH,
    durationInFrames: t.duration ?? 45,
  });
};

/** Linear 0→1 progress with expo-out ease — for draws / masks / counters. */
export const useEased = (t: TimelineProps = {}, easing = easeOutExpo): number => {
  const frame = useCurrentFrame();
  const start = (t.startFrame ?? 0) + (t.delay ?? 0);
  const dur = t.duration ?? 60;
  return interpolate(frame - start, [0, dur], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing,
  });
};

/** CSS style for an entrance driven by a TimelineProps config. */
export const revealStyle = (
  progress: number,
  t: TimelineProps = {},
): React.CSSProperties => {
  const kind = t.transition ?? 'slide-up';
  const opacity = interpolate(progress, [0, 1], [0, t.opacity ?? 1]);
  const baseScale = t.scale ?? 1;
  const rotation = t.rotation ?? 0;
  const transforms: string[] = [];

  switch (kind) {
    case 'slide-up':
      transforms.push(`translateY(${interpolate(progress, [0, 1], [48, 0])}px)`);
      break;
    case 'slide-down':
      transforms.push(`translateY(${interpolate(progress, [0, 1], [-48, 0])}px)`);
      break;
    case 'slide-left':
      transforms.push(`translateX(${interpolate(progress, [0, 1], [64, 0])}px)`);
      break;
    case 'slide-right':
      transforms.push(`translateX(${interpolate(progress, [0, 1], [-64, 0])}px)`);
      break;
    case 'zoom':
      transforms.push(`scale(${interpolate(progress, [0, 1], [0.92, 1]) * baseScale})`);
      break;
    case 'none':
      return {opacity: t.opacity ?? 1};
    default:
      break;
  }

  if (kind !== 'zoom' && baseScale !== 1) transforms.push(`scale(${baseScale})`);
  if (rotation) {
    transforms.push(`rotate(${interpolate(progress, [0, 1], [rotation, 0])}deg)`);
  }

  const style: React.CSSProperties = {
    opacity,
    transform: transforms.length ? transforms.join(' ') : undefined,
  };
  if (kind === 'blur') {
    style.filter = `blur(${interpolate(progress, [0, 1], [16, 0])}px)`;
  }
  if (kind === 'mask') {
    const p = Math.round(progress * 120);
    style.clipPath = `inset(0 ${100 - Math.min(p, 100)}% 0 0)`;
  }
  return style;
};

/** Convenience hook: entrance style straight from a timeline config. */
export const useReveal = (t: TimelineProps = {}): React.CSSProperties => {
  const p = useProgress(t);
  return revealStyle(p, t);
};

/** Stagger helper — returns a TimelineProps offset for item `i`. */
export const staggered = (
  base: TimelineProps = {},
  i: number,
  step = 6,
): TimelineProps => ({...base, delay: (base.delay ?? 0) + i * step});
