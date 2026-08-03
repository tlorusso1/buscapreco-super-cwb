import React from 'react';
import {AbsoluteFill, Sequence, useCurrentFrame} from 'remotion';
import {
  DEFAULT_TRANSITION,
  LightSweepOverlay,
  SceneTransitionSpec,
  transitionStyle,
} from '../components/transitions/Transitions';
import {LowerThird} from '../components/layout/Titles';
import {Page} from '../components/layout/Sections';
import {SceneData} from '../data/schema';
import {renderScene} from './registry';

interface SceneEntry {
  scene: SceneData;
  start: number;
  spec: Required<SceneTransitionSpec>;
  /** Frames this scene overlaps the previous one (its incoming handoff). */
  inOverlap: number;
  /** Frames the NEXT scene overlaps this one (its outgoing handoff). */
  outOverlap: number;
  outSpec: Required<SceneTransitionSpec>;
}

const mergeSpec = (t?: SceneTransitionSpec): Required<SceneTransitionSpec> => ({
  ...DEFAULT_TRANSITION,
  ...t,
});

/**
 * Resolves the absolute timeline: consecutive scenes overlap by the
 * incoming scene's transition duration so handoffs crossfade instead of
 * hard-cutting.
 */
export const computeSceneTiming = (scenes: SceneData[]): SceneEntry[] => {
  const entries: SceneEntry[] = [];
  let cursor = 0;
  scenes.forEach((scene, i) => {
    const spec = mergeSpec(scene.transition);
    const inOverlap =
      i === 0
        ? 0
        : Math.min(spec.duration, scene.duration, scenes[i - 1].duration);
    const start = i === 0 ? 0 : cursor - inOverlap;
    entries.push({
      scene,
      start,
      spec,
      inOverlap,
      outOverlap: 0,
      outSpec: DEFAULT_TRANSITION,
    });
    cursor = start + scene.duration;
  });
  // Back-fill each scene's outgoing handoff from its successor.
  for (let i = 0; i < entries.length - 1; i++) {
    entries[i].outOverlap = entries[i + 1].inOverlap;
    entries[i].outSpec = entries[i + 1].spec;
  }
  return entries;
};

export const totalDuration = (scenes: SceneData[]): number => {
  const entries = computeSceneTiming(scenes);
  const last = entries[entries.length - 1];
  return last ? last.start + last.scene.duration : 1;
};

/** Renders every scene of the JSON document with overlapping handoffs. */
export const SceneStack: React.FC<{scenes: SceneData[]}> = ({scenes}) => {
  const entries = computeSceneTiming(scenes);
  return (
    <AbsoluteFill>
      {entries.map((entry, i) => (
        <Sequence
          key={entry.scene.id ?? i}
          from={entry.start}
          durationInFrames={entry.scene.duration}
          name={entry.scene.id ?? `${i}-${entry.scene.type}`}
        >
          <SceneShell entry={entry} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};

const combine = (
  a: React.CSSProperties,
  b: React.CSSProperties,
): React.CSSProperties => ({
  ...a,
  ...b,
  opacity: Number(a.opacity ?? 1) * Number(b.opacity ?? 1),
  transform:
    [a.transform, b.transform].filter(Boolean).join(' ') || undefined,
  filter: [a.filter, b.filter].filter(Boolean).join(' ') || undefined,
});

const SceneShell: React.FC<{entry: SceneEntry}> = ({entry}) => {
  const frame = useCurrentFrame();
  const {scene, spec, inOverlap, outOverlap, outSpec} = entry;

  const inRaw = inOverlap > 0 ? frame / inOverlap : 1;
  const outRaw =
    outOverlap > 0 ? (frame - (scene.duration - outOverlap)) / outOverlap : 0;

  const style = combine(
    transitionStyle(spec, 'in', inRaw),
    transitionStyle(outSpec, 'out', outRaw),
  );

  const lowerThirdAt = scene.lowerThird?.at ?? 30;

  return (
    <AbsoluteFill style={style}>
      <Page align={sceneAlignment(scene.type)}>
        {renderScene(scene)}
      </Page>
      {scene.lowerThird && frame >= lowerThirdAt ? (
        <AbsoluteFill
          style={{
            justifyContent: 'flex-end',
            padding: '0 80px 140px',
            pointerEvents: 'none',
          }}
        >
          <LowerThird
            title={scene.lowerThird.title}
            subtitle={scene.lowerThird.subtitle}
            startFrame={lowerThirdAt}
          />
        </AbsoluteFill>
      ) : null}
      {spec.type === 'sweep' && inOverlap > 0 && inRaw < 1 ? (
        <LightSweepOverlay progress={inRaw} />
      ) : null}
    </AbsoluteFill>
  );
};

const sceneAlignment = (sceneType: string): 'top' | 'center' => {
  switch (sceneType) {
    case 'ranking':
    case 'table':
    case 'timeline':
    case 'countryComparison':
      return 'top';
    default:
      return 'center';
  }
};
