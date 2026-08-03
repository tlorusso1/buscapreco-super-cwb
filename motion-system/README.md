# Motion System

A premium, editorial motion-graphics design system built on **React + Remotion**.
Think Bloomberg TV graphics, Apple keynote pacing and FT chart discipline —
packaged so that an entire documentary regenerates from a single JSON file.

![](docs/preview.png)

## Quick start

```bash
npm install

# Interactive studio (timeline scrubbing, hot reload)
npm run dev

# Render the vertical (1080×1920 @ 60fps) master
npm run render

# Render the landscape (1920×1080) variant
npm run render:landscape

# Render a single frame for review
npx remotion still Documentary out/frame.png --frame=200
```

The whole film is defined in **`src/data/video.json`**. Edit it — copy,
data, scene order, timings, colors — and every animation re-choreographs
itself around the new data. No component changes, ever.

You can also render a *different* video without touching the repo:

```bash
npx remotion render Documentary out/other.mp4 --props='{"data": <your JSON>}'
```

## The JSON contract

```jsonc
{
  "title": "Why Money Goes Further in Germany",
  "format": {"width": 1080, "height": 1920, "fps": 60},
  "theme": {"primary": "#3D64FF"},          // optional re-skin of any token
  "scenes": [
    {
      "id": "comparison",
      "type": "countryComparison",           // scene template (see below)
      "duration": 460,                       // frames
      "transition": {"type": "mask", "duration": 32, "direction": "up"},
      "lowerThird": {"title": "9,800 km", "subtitle": "São Paulo → Berlin", "at": 200},
      "props": { /* template-specific payload */ }
    }
  ]
}
```

Scene durations are in frames. Consecutive scenes overlap by the incoming
scene's `transition.duration`, so handoffs crossfade broadcast-style; the
composition's total length is derived automatically (`calculateMetadata`).

### Scene templates

| `type` | What it renders | Key `props` |
| --- | --- | --- |
| `hero` | Opening title sequence with word-cascade | `eyebrow`, `title`, `subtitle` |
| `map` | Animated world/Europe map | `region`, `highlights[]`, `connections[]`, `focus` |
| `countryComparison` | Country duel with bars + counters | `countries[]`, `metric` |
| `countryCard` | Single country profile | `country` |
| `ranking` | Top-5/Top-10 with badges, flags, bars | `items[]`, `top`, `prefix` |
| `chart` | Any chart | `chartType`: `horizontalBar` \| `verticalBar` \| `pie` \| `line` \| `area`, plus `data`/`series` |
| `table` | Editorial data table | `columns`, `rows`, `countries`, `accentColumn` |
| `timeline` | Vertical event timeline | `events[]` |
| `iconGrid` | Grid of icon + value tiles | `items[]`, `columns` |
| `dashboard` | KPI stat-card grid | `stats[]`, `columns` |
| `bigNumber` | Hero number lockup | `label`, `value`, `prefix`, `suffix` |
| `pictogramStat` | Animated pictogram + hero number | `pictogram`: `wallet` \| `cart` \| `house` \| `restaurant` |
| `progress` | Labeled progress bars | `items[]` |
| `callout` | Editorial pull-quote | `text`, `align` |
| `outro` | Closing card with credit | `title`, `subtitle`, `credit` |

Scene transitions: `fade`, `slide`, `zoom`, `scale`, `mask`, `blur`,
`sweep` (light sweep), `none` — each with `duration` and `direction`.

### The universal timeline contract

Every component accepts the same timing interface, so any element can be
re-choreographed from data:

```ts
interface TimelineProps {
  startFrame?: number;  // absolute offset inside the scene
  duration?: number;    // frames the entrance takes
  delay?: number;       // additional frame delay
  transition?: 'fade' | 'slide-up' | 'slide-down' | 'slide-left'
             | 'slide-right' | 'zoom' | 'blur' | 'mask' | 'none';
  opacity?: number; scale?: number; rotation?: number;
}
```

## Architecture

```
src/
├── data/
│   ├── video.json        ← the film (single source of truth)
│   └── schema.ts         ← zod contract for the JSON
├── theme/
│   ├── theme.ts          ← design tokens, palette, type scale, ThemeProvider
│   └── fonts.ts          ← bundled Inter variable font (offline-safe)
├── anim/
│   └── motion.ts         ← the motion language: one spring, one easing family
├── components/
│   ├── animated/         ← AnimatedValue/Counter/Currency/Percentage, BigNumber,
│   │                       AnimatedBar, ProgressBar
│   ├── charts/           ← HorizontalBarChart, VerticalBarChart, PieChart,
│   │                       LineChart, AreaChart, DataTable
│   ├── cards/            ← StatCard, InfoCard, ComparisonCard, CountryCard,
│   │                       SalaryCard, CostOfLivingCard, PurchasingPowerCard,
│   │                       CountryComparison
│   ├── maps/             ← WorldMap, EuropeMap, CountryHighlight,
│   │                       CountryConnection (d3-geo + world-atlas, SVG)
│   ├── flags/            ← self-contained SVG flag set + FlagCard
│   ├── icons/            ← minimal outline icon set + IconGrid
│   ├── illustrations/    ← Wallet/ShoppingCart/House/Restaurant pictograms
│   ├── layout/           ← SceneTitle, SceneSubtitle, Eyebrow, LowerThird,
│   │                       Callout, RankingList, Timeline, SplitScreen,
│   │                       Dashboard, HeroSection, OutroSection, Page
│   └── transitions/      ← scene transition engine + TransitionFade/Slide/Zoom
├── scenes/
│   ├── registry.tsx      ← JSON scene type → template mapping
│   └── SceneStack.tsx    ← timing resolution + overlapping handoffs
├── Root.tsx              ← compositions (vertical + landscape)
└── index.ts
```

### Design principles

- **One motion language.** Everything settles on the same damped spring
  (`damping: 200` — fast attack, zero overshoot) and the same expo-out
  easing for draws and masks. That consistency is what reads as
  "engineered" rather than "assembled".
- **Numbers are the hero.** Tabular figures everywhere (`tnum`), huge
  weights, counters that never jitter horizontally.
- **Flat, editorial, expensive.** One background, hairline strokes,
  a single royal-blue accent, generous negative space. The only gradient
  in the system is a barely-visible ambient lift in the backdrop.
- **Highlight discipline.** In any comparative visual, the featured row
  takes the primary color and everything else recedes to neutral gray —
  the FT/Bloomberg treatment.
- **Deterministic renders.** Fonts, flags, icons and map geometry are all
  bundled — zero network access at render time.

### Design tokens

| Token | Value |
| --- | --- |
| Background | `#0B1020` |
| Primary | `#3D64FF` (royal blue) |
| Positive / Negative | `#30D48F` / `#FF5C64` |
| Neutral / Muted | `#8B93A7` / `#5A6378` |
| Chart palette | 8 harmonious hues anchored on the primary blue |
| Type | Inter variable (bundled), −2…−5% tracking on display sizes |

All tokens live in `src/theme/theme.ts` and can be overridden per-video
via the JSON `theme` block.

## Extending the system

**A new scene kind** is one entry in `src/scenes/registry.tsx`:

```tsx
REGISTRY.myScene = ({props}) => (
  <>
    <Header props={props} />
    <MyComponent {...props} delay={20} />
  </>
);
```

**A new icon** is one path in `src/components/icons/Icon.tsx`.
**A new flag** is one shape recipe in `src/components/flags/Flag.tsx`
(unknown countries fall back to a monogram disc, so nothing ever breaks).

## Rendering notes

- 60 fps, 1080×1920 vertical master; `DocumentaryLandscape` renders the
  same JSON at 1920×1080 (content is centered and scaled — tune per-scene
  when landscape becomes a first-class deliverable).
- In constrained/CI environments point Remotion at a system Chromium:
  `npx remotion render Documentary out/doc.mp4 --browser-executable=/path/to/chromium`
