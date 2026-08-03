import React from 'react';
import {useVideoConfig} from 'remotion';
import {BigNumber} from '../components/animated/AnimatedValue';
import {ProgressBar} from '../components/animated/AnimatedBar';
import {CountryComparison, CountryCard} from '../components/cards/CountryCards';
import {HorizontalBarChart, VerticalBarChart} from '../components/charts/BarCharts';
import {DataTable} from '../components/charts/DataTable';
import {AreaChart, LineChart} from '../components/charts/LineCharts';
import {PieChart} from '../components/charts/PieChart';
import {IconGrid} from '../components/icons/Icon';
import {
  HouseAnimation,
  RestaurantAnimation,
  ShoppingCartAnimation,
  WalletAnimation,
} from '../components/illustrations/Pictograms';
import {RankingList} from '../components/layout/RankingList';
import {Dashboard, HeroSection, OutroSection, SplitScreen} from '../components/layout/Sections';
import {Timeline} from '../components/layout/Timeline';
import {Callout, Eyebrow, SceneSubtitle, SceneTitle} from '../components/layout/Titles';
import {WorldMap} from '../components/maps/WorldMap';
import {SceneData} from '../data/schema';
import {useTheme} from '../theme/theme';

/**
 * Scene template registry.
 *
 * A scene's JSON `type` selects a template here; its `props` object is
 * the template's entire input. Adding a new scene kind to the system is
 * one entry in this map — nothing else changes.
 */

type SceneComponent = React.FC<{props: any}>;

/** Shared header block: eyebrow / title / subtitle, all optional. */
const Header: React.FC<{props: any; align?: 'left' | 'center'}> = ({
  props,
  align = 'left',
}) => {
  if (!props.eyebrow && !props.title && !props.subtitle) return null;
  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        gap: 30,
        marginBottom: 64,
        alignItems: align === 'center' ? 'center' : 'flex-start',
      }}
    >
      {props.eyebrow ? <Eyebrow align={align}>{props.eyebrow}</Eyebrow> : null}
      {props.title ? (
        <SceneTitle align={align} size={props.titleSize ?? 76} delay={6}>
          {props.title}
        </SceneTitle>
      ) : null}
      {props.subtitle ? (
        <SceneSubtitle align={align} delay={20}>
          {props.subtitle}
        </SceneSubtitle>
      ) : null}
    </div>
  );
};

const PICTOGRAMS: Record<string, React.FC<any>> = {
  wallet: WalletAnimation,
  cart: ShoppingCartAnimation,
  house: HouseAnimation,
  restaurant: RestaurantAnimation,
};

const REGISTRY: Record<string, SceneComponent> = {
  hero: ({props}) => (
    <HeroSection eyebrow={props.eyebrow} title={props.title} subtitle={props.subtitle} />
  ),

  outro: ({props}) => (
    <OutroSection title={props.title} subtitle={props.subtitle} credit={props.credit} />
  ),

  callout: ({props}) => (
    <Callout align={props.align ?? 'left'} delay={8}>
      {props.text}
    </Callout>
  ),

  bigNumber: ({props}) => (
    <BigNumber
      label={props.label}
      sublabel={props.sublabel}
      value={props.value}
      prefix={props.prefix}
      suffix={props.suffix}
      decimals={props.decimals}
      delay={10}
    />
  ),

  countryComparison: ({props}) => (
    <>
      <Header props={props} />
      <CountryComparison countries={props.countries} metric={props.metric} delay={20} />
    </>
  ),

  countryCard: ({props}) => (
    <>
      <Header props={props} />
      <CountryCard country={props.country} delay={15} />
    </>
  ),

  ranking: ({props}) => (
    <>
      <Header props={props} />
      <RankingList
        items={props.items}
        top={props.top}
        prefix={props.prefix}
        suffix={props.suffix}
        decimals={props.decimals}
        showBars={props.showBars ?? true}
        delay={20}
      />
    </>
  ),

  chart: ({props}) => <ChartScene props={props} />,

  table: ({props}) => (
    <>
      <Header props={props} />
      <DataTable
        columns={props.columns}
        rows={props.rows}
        countries={props.countries}
        accentColumn={props.accentColumn}
        delay={18}
      />
    </>
  ),

  timeline: ({props}) => (
    <>
      <Header props={props} />
      <Timeline events={props.events} delay={20} />
    </>
  ),

  iconGrid: ({props}) => (
    <>
      <Header props={props} />
      <IconGrid items={props.items} columns={props.columns ?? 2} delay={18} />
    </>
  ),

  dashboard: ({props}) => (
    <Dashboard
      eyebrow={props.eyebrow}
      title={props.title}
      stats={props.stats}
      columns={props.columns ?? 2}
      delay={8}
    />
  ),

  map: ({props}) => <MapScene props={props} />,

  pictogramStat: ({props}) => <PictogramStatScene props={props} />,

  progress: ({props}) => (
    <>
      <Header props={props} />
      <div style={{display: 'flex', flexDirection: 'column', gap: 56}}>
        {(props.items as any[]).map((item, i) => (
          <ProgressBar
            key={item.label}
            label={item.label}
            fraction={item.fraction ?? item.value / 100}
            color={item.color}
            height={20}
            delay={20 + i * 10}
          />
        ))}
      </div>
    </>
  ),
};

const ChartScene: React.FC<{props: any}> = ({props}) => {
  const {width} = useVideoConfig();
  const chartW = Math.round(width * 0.852);
  // Only forward format keys that are actually set — spreading explicit
  // `undefined` would override component defaults (e.g. the pie's "%").
  const shared: Record<string, unknown> = {delay: 22};
  for (const key of ['prefix', 'suffix', 'decimals'] as const) {
    if (props[key] !== undefined) shared[key] = props[key];
  }
  let chart: React.ReactNode = null;
  switch (props.chartType) {
    case 'verticalBar':
      chart = <VerticalBarChart data={props.data} {...shared} height={640} />;
      break;
    case 'pie':
      chart = <PieChart data={props.data} {...shared} size={Math.min(chartW, 640)} />;
      break;
    case 'line':
      chart = <LineChart series={props.series} width={chartW} height={680} {...shared} />;
      break;
    case 'area':
      chart = <AreaChart series={props.series} width={chartW} height={680} {...shared} />;
      break;
    default:
      chart = <HorizontalBarChart data={props.data} {...shared} />;
  }
  return (
    <>
      <Header props={props} />
      {chart}
    </>
  );
};

const MapScene: React.FC<{props: any}> = ({props}) => {
  const {width, height} = useVideoConfig();
  return (
    <>
      <Header props={props} />
      <div style={{display: 'flex', justifyContent: 'center'}}>
        <WorldMap
          width={Math.round(width * 0.9)}
          height={Math.round(height * 0.55)}
          region={props.region ?? 'world'}
          highlights={props.highlights}
          connections={props.connections}
          focus={props.focus}
          delay={5}
        />
      </div>
    </>
  );
};

const PictogramStatScene: React.FC<{props: any}> = ({props}) => {
  const theme = useTheme();
  const Pictogram = PICTOGRAMS[props.pictogram] ?? WalletAnimation;
  const {width, height} = useVideoConfig();
  const portrait = height >= width;
  return (
    <SplitScreen
      direction={portrait ? 'column' : 'row'}
      divider={false}
      left={
        <div style={{display: 'flex', justifyContent: 'center'}}>
          <Pictogram size={Math.round(Math.min(width, height) * 0.38)} accent={theme.colors.primary} />
        </div>
      }
      right={
        <BigNumber
          label={props.label}
          sublabel={props.sublabel}
          value={props.value}
          prefix={props.prefix}
          suffix={props.suffix}
          decimals={props.decimals}
          size={150}
          delay={25}
        />
      }
    />
  );
};

export const renderScene = (scene: SceneData): React.ReactNode => {
  const Component = REGISTRY[scene.type];
  if (!Component) {
    return (
      <Callout>Unknown scene type: {scene.type}</Callout>
    );
  }
  return <Component props={scene.props ?? {}} />;
};

export const sceneTypes = Object.keys(REGISTRY);
