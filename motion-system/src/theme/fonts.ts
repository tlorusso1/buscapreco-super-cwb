import {loadFont} from '@remotion/fonts';
import {staticFile} from 'remotion';
import {setFontFamily} from './theme';

/**
 * Inter (variable, latin subset) is bundled in public/fonts so renders
 * are deterministic and fully offline — no CDN, no network, no cert
 * surprises on build machines.
 */
export const initFonts = () => {
  setFontFamily('Inter');
  loadFont({
    family: 'Inter',
    url: staticFile('fonts/InterVariable.woff2'),
    weight: '100 900',
  }).catch((err) => {
    // eslint-disable-next-line no-console
    console.warn('Font failed to load, falling back to system stack', err);
  });
};
