import {z} from 'zod';

/**
 * The JSON contract for an entire video.
 *
 * Everything on screen — copy, data, colors, scene order, per-element
 * timing — flows from one document matching this schema. Changing the
 * JSON regenerates the whole film; no component ever needs editing.
 */

export const timelineSchema = z
  .object({
    startFrame: z.number().optional(),
    duration: z.number().optional(),
    delay: z.number().optional(),
    transition: z
      .enum(['fade', 'slide-up', 'slide-down', 'slide-left', 'slide-right', 'zoom', 'blur', 'mask', 'none'])
      .optional(),
    opacity: z.number().optional(),
    scale: z.number().optional(),
    rotation: z.number().optional(),
  })
  .partial();

export const sceneTransitionSchema = z.object({
  type: z.enum(['fade', 'slide', 'zoom', 'mask', 'scale', 'blur', 'sweep', 'none']).optional(),
  duration: z.number().optional(),
  direction: z.enum(['up', 'down', 'left', 'right']).optional(),
});

export const countrySchema = z.object({
  name: z.string(),
  code: z.string(),
  salary: z.number().optional(),
  currency: z.string().optional(),
  cost: z.string().optional(),
  equivalentBrazil: z.number().optional(),
  purchasingPower: z.number().optional(),
  highlight: z.boolean().optional(),
});

export const lowerThirdSchema = z.object({
  title: z.string(),
  subtitle: z.string().optional(),
  /** Frame (scene-local) at which the lower third appears. */
  at: z.number().optional(),
});

export const sceneSchema = z.object({
  id: z.string().optional(),
  /** Which scene template renders this beat — see scenes/registry. */
  type: z.string(),
  /** Scene length in frames. */
  duration: z.number(),
  /** Incoming handoff from the previous scene. */
  transition: sceneTransitionSchema.optional(),
  /** Optional broadcast lower third overlaid on the scene. */
  lowerThird: lowerThirdSchema.optional(),
  /** Template-specific payload (validated loosely on purpose). */
  props: z.record(z.string(), z.any()).default({}),
});

export const videoSchema = z.object({
  title: z.string(),
  format: z
    .object({
      width: z.number().default(1080),
      height: z.number().default(1920),
      fps: z.number().default(60),
    })
    .optional(),
  /** Optional per-video re-skin of the design tokens. */
  theme: z.record(z.string(), z.string()).optional(),
  scenes: z.array(sceneSchema),
});

export type SceneData = z.infer<typeof sceneSchema>;
export type VideoData = z.infer<typeof videoSchema>;
export type CountryJSON = z.infer<typeof countrySchema>;
