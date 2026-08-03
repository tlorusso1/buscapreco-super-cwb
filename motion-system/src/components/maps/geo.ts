import {geoCentroid, geoMercator, geoNaturalEarth1, geoPath, GeoProjection} from 'd3-geo';
import {feature} from 'topojson-client';
import type {FeatureCollection, Geometry} from 'geojson';
// 110m resolution keeps bundle + render fast while staying crisp at 1080p.
// eslint-disable-next-line @typescript-eslint/no-var-requires
import worldData from 'world-atlas/countries-110m.json';

export interface CountryFeature {
  type: 'Feature';
  id?: string | number;
  properties: {name?: string};
  geometry: Geometry;
}

const topo = worldData as any;
const collection = feature(topo, topo.objects.countries) as unknown as FeatureCollection<
  Geometry,
  {name?: string}
>;

export const countries = collection.features as CountryFeature[];

/** ISO alpha-2 → ISO numeric (world-atlas feature ids). */
export const ISO_NUMERIC: Record<string, string> = {
  DE: '276', BR: '076', US: '840', FR: '250', GB: '826', ES: '724', IT: '380',
  PT: '620', NL: '528', CH: '756', PL: '616', JP: '392', CN: '156', IN: '356',
  AU: '036', CA: '124', MX: '484', AR: '032', CL: '152', CO: '170', SE: '752',
  NO: '578', DK: '208', FI: '246', IE: '372', AT: '040', BE: '056', CZ: '203',
  GR: '300', TR: '792', RU: '643', KR: '410', ZA: '710', AE: '784', SA: '682',
  UY: '858', PE: '604', BO: '068', PY: '600', EC: '218', VE: '862', RO: '642',
  HU: '348', BG: '100', HR: '191', SK: '703', SI: '705', LT: '440', LV: '428',
  EE: '233', LU: '442', IS: '352', NZ: '554', SG: '702', TH: '764', ID: '360',
  EG: '818', NG: '566', MA: '504', UA: '804',
};

const byId = new Map<string, CountryFeature>();
for (const f of countries) {
  if (f.id !== undefined) byId.set(String(f.id).padStart(3, '0'), f);
}

export const findCountry = (code: string): CountryFeature | undefined => {
  const numeric = ISO_NUMERIC[code.toUpperCase()];
  if (numeric) return byId.get(numeric);
  const lower = code.toLowerCase();
  return countries.find((f) => f.properties.name?.toLowerCase() === lower);
};

export const centroidOf = (code: string): [number, number] | null => {
  const f = findCountry(code);
  return f ? (geoCentroid(f as any) as [number, number]) : null;
};

export const makeWorldProjection = (
  width: number,
  height: number,
): GeoProjection =>
  geoNaturalEarth1().fitExtent(
    [
      [20, 20],
      [width - 20, height - 20],
    ],
    {type: 'Sphere'} as any,
  );

export const makeEuropeProjection = (
  width: number,
  height: number,
): GeoProjection =>
  geoMercator()
    .center([12, 54])
    .scale(width * 0.95)
    .translate([width / 2, height / 2]);

export const pathFor = (projection: GeoProjection) => geoPath(projection);
