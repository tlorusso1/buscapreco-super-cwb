import React from 'react';
import {AbsoluteFill, interpolate, useCurrentFrame} from 'remotion';
import {easeInOutQuint, easeOutExpo} from '../../anim/motion';
import {useTheme} from '../../theme/theme';

/**
 * Broadcast scene transitions.
 *
 * Each transition is a pure function of (progress, direction) → style so
 * the scene stack can drive both the outgoing and incoming scene from a
 * single overlap window. All curves use the house easing family.
 */

export type SceneTransitionType =
  | 'fade'
  | 'slide'
  | 'zoom'
  | 'mask'
  | 'scale'
  | 'blur'
  | 'sweep'
  | 'none';

export interface SceneTransitionSpec {
  type?: SceneTransitionType;
  /** Frames the handoff takes. */
  duration?: number;
  direction?: 'up' | 'down' | 'left' | 'right';
}

export const DEFAULT_TRANSITION: Required<SceneTransitionSpec> = {
  type: 'fade',
  duration: 30,
  direction: 'up',
};

const axis = (dir: 'up' | 'down' | 'left' | 'right'): ['X' | 'Y', number] => {
  switch (dir) {
    case 'up':
      return ['Y', -1];
    case 'down':
      return ['Y', 1];
    case 'left':
      return ['X', -1];
    case 'right':
      return ['X', 1];
  }
};

/**
 * Style for a scene entering (`phase: 'in'`, progress 0→1 as it appears)
 * or leaving (`phase: 'out'`, progress 0→1 as it disappears).
 */
export const transitionStyle = (
  spec: Required<SceneTransitionSpec>,
  phase: 'in' | 'out',
  raw: number,
): React.CSSProperties => {
  const p = easeInOutQuint(Math.min(Math.max(raw, 0), 1));
  const showing = phase === 'in' ? p : 1 - p;
  const [ax, sign] = axis(spec.direction);

  switch (spec.type) {
    case 'none':
      return {};
    case 'fade':
      return {opacity: showing};
    case 'slide': {
      const off =
        phase === 'in'
          ? interpolate(p, [0, 1], [sign * -100, 0])
          : interpolate(p, [0, 1], [0, sign * 100]);
      return {
        transform: `translate${ax}(${off}%)`,
      };
    }
    case 'zoom': {
      const scale =
        phase === 'in'
          ? interpolate(p, [0, 1], [1.12, 1])
          : interpolate(p, [0, 1], [1, 0.94]);
      return {opacity: showing, transform: `scale(${scale})`};
    }
    case 'scale': {
      const scale =
        phase === 'in'
          ? interpolate(p, [0, 1], [0.94, 1])
          : interpolate(p, [0, 1], [1, 1.06]);
      return {opacity: showing, transform: `scale(${scale})`};
    }
    case 'blur':
      return {
        opacity: showing,
        filter: `blur(${(1 - showing) * 22}px)`,
      };
    case 'mask': {
      // Directional wipe with a soft edge.
      const from = phase === 'in' ? 1 - p : 0;
      const to = phase === 'in' ? 0 : p;
      if (ax === 'Y') {
        return {
          clipPath:
            sign < 0
              ? `inset(${to * 100}% 0 ${from * 100}% 0)`
              : `inset(${from * 100}% 0 ${to * 100}% 0)`,
        };
      }
      return {
        clipPath:
          sign < 0
            ? `inset(0 ${to * 100}% 0 ${from * 100}%)`
            : `inset(0 ${from * 100}% 0 ${to * 100}%)`,
      };
    }
    case 'sweep':
      // Content crossfades underneath the light sweep overlay.
      return {opacity: showing};
    default:
      return {opacity: showing};
  }
};

/** Diagonal light band that crosses the frame during a 'sweep' handoff. */
export const LightSweepOverlay: React.FC<{progress: number}> = ({progress}) => {
  const theme = useTheme();
  const x = interpolate(easeInOutQuint(progress), [0, 1], [-60, 160]);
  const opacity = interpolate(progress, [0, 0.15, 0.85, 1], [0, 1, 1, 0]);
  return (
    <AbsoluteFill style={{pointerEvents: 'none', opacity}}>
      <div
        style={{
          position: 'absolute',
          top: '-20%',
          left: `${x}%`,
          width: '34%',
          height: '140%',
          transform: 'rotate(14deg)',
          background: `linear-gradient(90deg, transparent, ${theme.colors.white}18, transparent)`,
        }}
      />
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ */
/* Standalone in-scene wrappers                                        */
/* ------------------------------------------------------------------ */

interface WrapperTiming {
  startFrame?: number;
  duration?: number;
  delay?: number;
}

interface WrapperProps extends WrapperTiming {
  children: React.ReactNode;
}

const useLocalProgress = (p: WrapperTiming, easing = easeOutExpo) => {
  const frame = useCurrentFrame();
  const start = (p.startFrame ?? 0) + (p.delay ?? 0);
  return interpolate(frame - start, [0, p.duration ?? 30], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing,
  });
};

/** Fade any subtree in. */
export const TransitionFade: React.FC<WrapperProps> = ({children, ...t}) => {
  const p = useLocalProgress(t);
  return <div style={{opacity: p}}>{children}</div>;
};

/** Slide any subtree in from a direction. */
export const TransitionSlide: React.FC<
  WrapperProps & {direction?: 'up' | 'down' | 'left' | 'right'; distance?: number}
> = ({children, direction = 'up', distance = 80, ...t}) => {
  const p = useLocalProgress(t);
  const [ax, sign] = axis(direction);
  return (
    <div
      style={{
        opacity: p,
        transform: `translate${ax}(${sign * -1 * (1 - p) * distance}px)`,
      }}
    >
      {children}
    </div>
  );
};

/** Zoom any subtree in. */
export const TransitionZoom: React.FC<WrapperProps & {from?: number}> = ({
  children,
  from = 0.9,
  ...t
}) => {
  const p = useLocalProgress(t);
  return (
    <div style={{opacity: p, transform: `scale(${from + (1 - from) * p})`}}>
      {children}
    </div>
  );
};
