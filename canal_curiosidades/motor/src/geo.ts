// Geografia do canal: países (world-atlas 50m), África, mover país mantendo o tamanho real (rotação na esfera).
import {geoCentroid, geoInterpolate, geoRotation} from 'd3-geo';
import {feature} from 'topojson-client';
// @ts-ignore
import world from 'world-atlas/countries-50m.json';

export type F = any;
// @ts-ignore
export const PAISES: F[] = (feature(world, world.objects.countries) as any).features;

const AFRICA_IDS = new Set([
  '012', '024', '072', '108', '120', '132', '140', '148', '174', '178', '180', '204', '226', '231', '232', '262', '266',
  '270', '288', '324', '384', '404', '426', '430', '434', '450', '454', '466', '478', '480', '504', '508', '516', '562',
  '566', '624', '646', '678', '686', '690', '694', '706', '710', '716', '728', '729', '732', '748', '768', '788', '800',
  '818', '834', '854', '894',
]);
const AFRICA_NOMES = new Set(['Somaliland', 'W. Sahara', 'S. Sudan', 'Dem. Rep. Congo', 'Central African Rep.', 'Eq. Guinea', 'eSwatini']);

export const GRUPOS: Record<string, F[]> = {
  africa: PAISES.filter((f) => AFRICA_IDS.has(String(f.id)) || AFRICA_NOMES.has(f.properties?.name)),
};

const cache = new Map<string, F>();
export function pais(nome: string): F {
  if (!cache.has(nome)) {
    const f = PAISES.find((p) => p.properties?.name === nome);
    if (!f) throw new Error('país não encontrado: ' + nome);
    cache.set(nome, f);
  }
  return cache.get(nome);
}

export function alvo(spec: {pais?: string; grupo?: string}): F[] {
  if (spec.grupo) return GRUPOS[spec.grupo];
  return [pais(spec.pais!)];
}

function mapaCoords(geom: any, fn: (p: number[]) => number[]): any {
  const anel = (r: number[][]) => r.map(fn);
  if (geom.type === 'Polygon') return {type: 'Polygon', coordinates: geom.coordinates.map(anel)};
  if (geom.type === 'MultiPolygon') return {type: 'MultiPolygon', coordinates: geom.coordinates.map((p: number[][][]) => p.map(anel))};
  return geom;
}

/** Leva o país do seu lugar até `para` (lon, lat), fração t, sem mudar o tamanho real: rotação rígida na esfera. */
export function mover(f: F, para: [number, number], t: number): F {
  const c = geoCentroid(f) as [number, number];
  const atual = geoInterpolate(c, para)(t);
  const r1 = geoRotation([-c[0], -c[1]]);
  const r2 = geoRotation([-atual[0], -atual[1]]);
  return {type: 'Feature', properties: f.properties, geometry: mapaCoords(f.geometry, (p) => r2.invert(r1(p as any) as any) as any)};
}
