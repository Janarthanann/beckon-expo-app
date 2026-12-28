"""Beckon: build src/components/osmData.ts from real OpenStreetMap layers for the Seattle maps.

The kit's Figma map components (section Maps 10025:221) were built by the kit's map pipeline: OpenStreetMap (Overpass) data projected
onto each map's frame (equirectangular: `scale` points per metre at `anchor`, which sits at `at`), simplified, clipped and written as
one SVG path per layer (upload-<map>.svg), then imported into Figma and painted with the map/* variables. This script reads the same
exports, so the app draws the same vectors in the same projection (map points = Figma points):
- <map>.json / assets/<map>.json: the projection and canvas.
- upload-<map>.svg / assets/upload-<map>.svg: the layer paths.
- figma-overlays.json: what the Figma components place on top (layer order, paints and stroke widths, the street and district labels
  with their halos, the attribution, the car spots, the demand shading, the route end points), read from the Figma file.
- assets/overlays.json and corridor-overlay.json: the routes (Elena → pickup, Pickup → SEA with its driven / ahead split, the SEA last
  mile, Home → Work, the mini overview), real streets routed over OSM.
The `· 520` maps are the top 520 of their 874 maps in the same projection, so they share the layers. Every paint is a theme token
name (map/*, bg/*), so the maps follow Light and Dark. Data (c) OpenStreetMap contributors, ODbL 1.0.
The exports come from the kit's map pipeline and are not part of this download; the script documents how osmData.ts was built and is
the starting point for regenerating the maps from your own exports.
Usage: python3 -I scripts/gen-osm.py [mapDir]   (mapDir defaults to a `map` folder beside `scripts`)"""
import json, math, os, re, sys

SRC = sys.argv[1] if len(sys.argv) > 1 else os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'map')
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'src', 'components', 'osmData.ts')
O = json.load(open(os.path.join(SRC, 'figma-overlays.json')))
ROUTES = json.load(open(os.path.join(SRC, 'assets', 'overlays.json')))
MINI = json.load(open(os.path.join(SRC, 'corridor-overlay.json')))['route']


def svg_layers(path):
    s = open(os.path.join(SRC, path)).read()
    out = {}
    for m in re.finditer(r'<path id="([^"]+)"([^>]*?) d="([^"]+)"', s):
        sw = re.search(r'stroke-width="([^"]+)"', m.group(2))
        out[m.group(1)] = (m.group(3), float(sw.group(1)) if sw else None)
    return out


def compact(d):
    """Figma-style absolute 'M x y L x y' route paths, 2 decimals."""
    nums = lambda t: ' '.join(f'{round(float(v), 2):g}' for v in t.split())
    return re.sub(r'([ML])\s*([-\d. ]+)', lambda m: m.group(1) + nums(m.group(2)).replace(' -', '-'), d).replace(' M', 'M').replace(' L', 'L').strip()


def area(key):
    m = O['maps'][key]
    proj = json.load(open(os.path.join(SRC, m['projection'])))
    svg = svg_layers(m['svg'])
    W, H = proj['canvas']
    paths, layers = {}, []
    for spec in m['layers']:
        name, kind, paint = spec[0], spec[1], spec[2]
        d, width = svg[name]
        pkey = re.sub(r'[^a-z]', '', name.lower().replace('casing ', '').replace('streets ', ''))
        if d not in paths.values():
            paths[pkey] = d
        else:
            pkey = next(k for k, v in paths.items() if v == d)
        layer = {'name': name, 'kind': kind, 'paint': paint, 'key': pkey}
        if kind == 'stroke':
            layer['width'] = width
        if len(spec) > 3:  # a fill with an edge (the SEA terminal)
            layer['edge'] = spec[3]
            layer['width'] = m.get('terminalEdge', 1)
        layers.append(layer)
    return {'key': key, 'figma': m['figma'], 'width': W, 'height': H, 'scale': proj['scale'], 'anchor': proj['anchor'], 'at': proj['at'],
            'paths': paths, 'layers': layers, 'labels': m['labels'], 'labelJoin': m['labelJoin'], 'attribution': m['attribution'],
            'attribution520': m.get('attribution520'), 'attributionLines': m.get('attributionLines', 1),
            'attributionSize': m.get('attributionSize', 9), 'attributionLine': m.get('attributionLine', 12)}


AREAS = {
    'capitolHill': (area('hill'), {
        # Figma's spots (assets-ready.md): the pickup corner, and Home 01's own cars and You dot (Home · 01 Home 12017:14709, the map 40pt up).
        'pickup': [201, 300], 'you': [250, 292],
    }),
    'toSea': (area('sea'), {'pickup': [169.9, 60.1], 'seaDepartures': [196.0, 450.4]}),
    'seaDepartures': (area('airport'), {'dropoff': [206, 300], 'terminal': [188, 285], 'garage': [287, 274], 'routeEntry': [233, 0]}),
    'seattle': (area('city'), {
        # The pickup, the demand centres and Elena offline on Go online (Driver · Getting started 06 18091:11672, the map 40pt up).
        'pickup': [268.1, 399.6], 'capitolHill': [286, 330], 'pikePine': [236, 418], 'southLakeUnion': [150, 318], 'elena': [226, 467],
    }),
    'homeWork': (area('work'), {'pickup': [353.5, 316.7], 'workCurb': [49.0, 165.3], 'workBuilding': [55.7, 159.1]}),
    'mini': (area('corridor'), {'pickup': [72.61, 20.0], 'sea': [89.19, 251.41], 'car': [84.8, 118.9]}),
}
CROPS = {'capitolHill520': 'capitolHill', 'toSea520': 'toSea', 'seaDepartures520': 'seaDepartures', 'homeWork520': 'homeWork'}

route_specs = O['routes']
routes = {
    'elena': {'d': ROUTES['elena']['d']},
    'toSea': {'d': ROUTES['sea']['d'], 'driven': ROUTES['sea']['d_driven'], 'ahead': ROUTES['sea']['d_ahead']},
    'lastMile': {'d': ROUTES['lastmile']['d']},
    'homeWork': {'d': ROUTES['work']['d']},
    'mini': {'d': MINI['d'], 'driven': MINI['d_done'], 'ahead': MINI['d_rest']},
}
ROUTE_AREAS = {'elena': 'capitolHill', 'toSea': 'toSea', 'lastMile': 'seaDepartures', 'homeWork': 'homeWork', 'mini': 'mini'}
for rid, r in routes.items():
    spec = route_specs[rid]
    for k in ('d', 'driven', 'ahead'):
        if k in r:
            r[k] = compact(r[k])
    r['area'] = ROUTE_AREAS[rid]
    r['casing'] = {'paint': spec['casing'][0], 'width': spec['casing'][1]}
    r['line'] = {'paint': spec['line'][0], 'width': spec['line'][1]}
    if 'driven' in spec:
        r['drivenLine'] = {'paint': spec['driven'][0], 'width': spec['driven'][1]}
    for k in ('start', 'end'):
        if k in spec:
            r[k] = spec[k]
    if 'car441' in spec:
        r['car'] = spec['car441']
    if 'car' in spec:
        r['car'] = spec['car']
    r['figma'] = spec['figma']

# Elena's car along her approach (4:25 → 4:28) and along the airport trip, [x, y, heading°] in map points (assets-ready.md).
elena_at = {k: v for k, v in ROUTES['elena']['cars'].items()}
trip_at = {'4:35': ROUTES['sea']['car_4:35'][:3], '4:41': ROUTES['sea']['car_441'], '4:48': ROUTES['sea']['car_4:48'][:3]}
car_spots = O['maps']['hill']['carSpots']['spots']
# Home 01's three nearby cars (12017:14709), map points: centre and heading.
home_cars = [{'at': [250, 190], 'heading': 180}, {'at': [101, 158], 'heading': 0}, {'at': [300, 365], 'heading': 270}]
demand = O['maps']['city']['demand']['areas']

paints = set()
for a, _ in AREAS.values():
    for l in a['layers']:
        paints.add(l['paint'])
        if 'edge' in l:
            paints.add(l['edge'])
    for l in a['labels']:
        paints.add(l['halo'])
for r in routes.values():
    for k in ('casing', 'line', 'drivenLine'):
        if k in r:
            paints.add(r[k]['paint'])
paints |= {'map/land', 'map/label', 'bg/brand', 'bg/brand-solid', 'bg/surface', 'bg/inverse'}


def js(v):
    return json.dumps(v, ensure_ascii=False, separators=(',', ':'))


HEAD = '''/**
 * Real OpenStreetMap geometry (© OpenStreetMap contributors, ODbL) for Beckon's Seattle maps, pre-projected to the Figma map
 * components' frames (map points = Figma points), with the labels, routes and points those components place on top:
 * - `capitolHill` = Map · Capitol Hill 20005:42 (402 × 874, 0.5 pt/m: the pickup corner 11th Ave & E Pine St at (201, 300))
 * - `toSea` = Map · Capitol Hill → SEA 20074:607 (402 × 874, the whole airport trip in its top 520)
 * - `seaDepartures` = Map · SEA Departures 20074:622 (402 × 874, the terminal and the upper Departures Drive)
 * - `seattle` = Map · Seattle 20005:52 (402 × 874, central Seattle; the driver app's map, with Map · Seattle demand 20075:893's shading)
 * - `homeWork` = Map · Home → Work 20074:629 (402 × 874)
 * - `mini` = Map · Capitol Hill → SEA · mini 20005:54 (140 × 264)
 * - `…520` = the `· 520` components: the top 520 of their map (same projection, layers and places)
 * - `routes` = the Route · … overlays (Elena → pickup, Pickup → SEA Full / 4:41, SEA last mile, Home → Work, the mini route)
 * Generated by `scripts/gen-osm.py` from the kit's map exports (not in this download). Don't edit by hand.
 */

/** A theme colour by its Figma variable name; `OsmMap` resolves it for Light or Dark. */
export type MapPaint = __PAINTS__;
/** A map layer: a fill (parks, water, buildings) or a round-capped stroke (streets, casings, creeks, runways); `edge` = a fill's outline. */
export type MapLayer = { name: string; kind: 'fill' | 'stroke'; paint: MapPaint; width?: number; edge?: MapPaint; d: string };
/**
 * A label as the Figma component sets it: its box's top-left (x, y) and Figma `rotation` (degrees, counterclockwise), Manrope
 * `weight` at `size` with `tracking` × size letter spacing in `map/label`, over a 2pt outside halo in `halo`.
 */
export type MapLabel = {
  text: string;
  kind: 'district' | 'street' | 'poi' | 'water';
  x: number;
  y: number;
  rotation: number;
  size: number;
  weight: number;
  tracking: number;
  halo: MapPaint;
};
export type MapData = {
  width: number;
  height: number;
  /** Map points per metre at the anchor (equirectangular): see `project`. */
  scale: number;
  /** The anchor's [lat, lon] and where it sits on the map [x, y]. */
  anchor: [number, number];
  at: [number, number];
  layers: MapLayer[];
  labels: MapLabel[];
  /** The labels' halo join (Figma: miter on the look board's maps, round on the assets agent's). */
  labelJoin: 'miter' | 'round';
  /** "© OpenStreetMap contributors": its box's top-left, lines, size and line height (Manrope Medium, `map/label`, a `map/land` halo). */
  attribution: { at: [number, number]; lines: string[]; size: number; line: number };
  /** Named points in map points (pins go here). */
  places: Record<string, [number, number]>;
};
/** A route end or car: `ring` (14pt surface disc, 3.5pt blue ring), `dot` (16pt blue disc, 3pt surface ring), `inkDot` / `inkSquare` (mini). */
export type RoutePoint = { at: [number, number]; kind: 'ring' | 'dot' | 'inkDot' | 'inkSquare' };
export type MapRoute = {
  /** The map it belongs on (and its `…520` crop). */
  area: MapArea;
  d: string;
  /** The part already driven and the part ahead (Pickup → SEA at 4:41, the mini route). */
  driven?: string;
  ahead?: string;
  casing: { paint: MapPaint; width: number };
  line: { paint: MapPaint; width: number };
  drivenLine?: { paint: MapPaint; width: number };
  start?: RoutePoint;
  end?: RoutePoint;
  /** The car on the route when it shows progress (a `ring`). */
  car?: [number, number];
  figma: string;
};

'''


def area_ts(a, var, places):
    out = [f'/** {a["figma"]}. */', f'const {var}Paths = {{']
    for k, d in a['paths'].items():
        out.append(f'  {k}: {js(d)},')
    out.append('};')
    def lay(l):
        parts = [f'name: {js(l["name"])}', f'kind: {js(l["kind"])}', f'paint: {js(l["paint"])}']
        if 'width' in l:
            parts.append(f'width: {js(l["width"])}')
        if 'edge' in l:
            parts.append(f'edge: {js(l["edge"])}')
        parts.append(f'd: {var}Paths.{l["key"]}')
        return '{ ' + ', '.join(parts) + ' }'
    lines = ['© OpenStreetMap', 'contributors'] if a['attributionLines'] == 2 else ['© OpenStreetMap contributors']
    out.append(f'const {var}: MapData = {{')
    out.append(f'  width: {a["width"]},\n  height: {a["height"]},\n  scale: {a["scale"]},\n  anchor: {js(a["anchor"])},\n  at: {js(a["at"])},')
    out.append('  layers: [\n    ' + ',\n    '.join(lay(l) for l in a['layers']) + ',\n  ],')
    out.append(f'  labels: {js(a["labels"])},')
    out.append(f'  labelJoin: {js(a["labelJoin"])},')
    out.append(f'  attribution: {js({"at": a["attribution"], "lines": lines, "size": a["attributionSize"], "line": a["attributionLine"]})},')
    out.append(f'  places: {js(places)},')
    out.append('};')
    return '\n'.join(out)


out = HEAD.replace('__PAINTS__', ' | '.join(f"'{p}'" for p in sorted(paints)))
for key, (a, places) in AREAS.items():
    out += area_ts(a, key, places) + '\n\n'
for crop, base in CROPS.items():
    a = AREAS[base][0]
    att = {'at': a['attribution520'], 'lines': ['© OpenStreetMap contributors'], 'size': 9, 'line': 12}
    out += f'/** {a["figma"].split(" (")[0]} · 520: the top 520 of the map (same projection, layers and places). */\n'
    out += f'const {crop}: MapData = {{ ...{base}, height: 520, attribution: {js(att)} }};\n\n'
area_names = list(AREAS) + list(CROPS)
out += 'export type MapArea = ' + ' | '.join(f"'{k}'" for k in area_names) + ';\n\n'
out += 'export const osm: Record<MapArea, MapData> = { ' + ', '.join(area_names) + ' };\n\n'
out += "export type RouteId = " + ' | '.join(f"'{k}'" for k in routes) + ';\n\n'
out += '/** The Figma route overlays, in their map\'s points (place a route on its own map or its `…520` crop). */\n'
out += 'export const routes: Record<RouteId, MapRoute> = ' + js(routes) + ';\n\n'
out += "/** Elena's car on her way to the pickup (Route · Elena → pickup, Map · Capitol Hill): [x, y, heading°] by story time. */\n"
out += 'export const elenaAt: Record<\'4:25\' | \'4:26\' | \'4:27\' | \'4:28\', [number, number, number]> = ' + js(elena_at) + ';\n\n'
out += "/** The car on the airport trip (Map · Capitol Hill → SEA): [x, y, heading°] by story time (4:41 = \"13 min · 6.9 mi left\"). */\n"
out += 'export const tripAt: Record<\'4:35\' | \'4:41\' | \'4:48\', [number, number, number]> = ' + js(trip_at) + ';\n\n'
out += "/** Map · Capitol Hill's `Car spots` (off by default): three nearby cars, drawn as small ink cars. */\n"
out += 'export const carSpots: { street: string; at: [number, number]; heading: number }[] = ' + js(car_spots) + ';\n\n'
out += "/** Home 01's three nearby cars (Map Pin Car instances over Map · Capitol Hill): centre and heading, in map points. */\n"
out += 'export const homeCars: { at: [number, number]; heading: number }[] = ' + js(home_cars) + ';\n\n'
out += "/** Map · Seattle demand's shading: `bg/brand` ellipses [x, y, w, h] at an opacity with Figma's layer blur. */\n"
out += 'export const demandAreas: { name: string; box: [number, number, number, number]; opacity: number; blur: number }[] = ' + js(demand) + ';\n'
out += '''
/**
 * A [lat, lon] in map points for an area (equirectangular: x east, y south, `scale` points per metre at the anchor). Use it to place a
 * pin from real coordinates: `project('capitolHill', 47.6152732, -122.3181711)` → the pickup corner, (201, 300).
 */
export function project(area: MapArea, lat: number, lon: number): [number, number] {
  const { anchor, at, scale } = osm[area];
  const kx = Math.cos((anchor[0] * Math.PI) / 180) * 111320;
  const ky = 110540;
  return [(lon - anchor[1]) * kx * scale + at[0], -(lat - anchor[0]) * ky * scale + at[1]];
}
'''
open(OUT, 'w').write(out)
print(os.path.normpath(OUT), len(out) // 1024, 'KB', {k: (len(a['layers']), len(a['labels']), list(p)) for k, (a, p) in AREAS.items()}, sorted(paints))
