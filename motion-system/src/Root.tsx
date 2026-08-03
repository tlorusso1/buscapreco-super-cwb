import React from 'react';
import {Composition} from 'remotion';
import {SceneStack, totalDuration} from './scenes/SceneStack';
import {VideoData, videoSchema} from './data/schema';
import videoJson from './data/video.json';
import {initFonts} from './theme/fonts';
import {makeTheme, ThemeColors, ThemeProvider} from './theme/theme';

initFonts();

// The single source of truth: swap this JSON (or pass different input
// props at render time with `--props`) and the whole film regenerates.
const data: VideoData = videoSchema.parse(videoJson);

export const Documentary: React.FC<{data: VideoData}> = ({data}) => (
  <ThemeProvider theme={makeTheme(data.theme as Partial<ThemeColors> | undefined)}>
    <SceneStack scenes={data.scenes} />
  </ThemeProvider>
);

const metadata = ({props}: {props: {data: VideoData}}) => ({
  durationInFrames: Math.max(totalDuration(props.data.scenes), 1),
  fps: props.data.format?.fps ?? 60,
});

export const RemotionRoot: React.FC = () => {
  const fps = data.format?.fps ?? 60;
  const width = data.format?.width ?? 1080;
  const height = data.format?.height ?? 1920;
  return (
    <>
      <Composition
        id="Documentary"
        component={Documentary}
        defaultProps={{data}}
        durationInFrames={totalDuration(data.scenes)}
        fps={fps}
        width={width}
        height={height}
        calculateMetadata={metadata}
      />
      <Composition
        id="DocumentaryLandscape"
        component={Documentary}
        defaultProps={{data}}
        durationInFrames={totalDuration(data.scenes)}
        fps={fps}
        width={Math.max(width, height)}
        height={Math.min(width, height)}
        calculateMetadata={metadata}
      />
    </>
  );
};
