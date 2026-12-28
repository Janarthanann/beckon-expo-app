import { createContext, useContext, useMemo, type ReactNode } from 'react';
import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Circle, Defs, Ellipse, FeGaussianBlur, Filter, G, Path, Rect, Text as SvgText } from 'react-native-svg';
import { useTheme } from '@/theme/ThemeProvider';
import { manrope, type Colors } from '@/theme/tokens';
import { carSpots, demandAreas, osm, routes, type MapArea, type MapLabel, type MapPaint, type RouteId, type RoutePoint } from './osmData';
import { Txt } from './Txt';
import { useSvgId } from './Logo';

/** A route on its map: the overlay's id, or the id with its options. */
export type MapRouteProp = RouteId | { id: RouteId; points?: boolean; progress?: 'full' | 'driven' };

type Props = {
  /**
   * Which Figma map: `capitolHill` (Map · Capitol Hill 20005:42, Home's map), `toSea` (Map · Capitol Hill → SEA 20074:607), `seaDepartures`
   * (Map · SEA Departures 20074:622), `seattle` (Map · Seattle 20005:52, the driver app), `homeWork` (Map · Home → Work 20074:629), `mini`
   * (Map · Capitol Hill → SEA · mini 20005:54, 140 × 264), or a `…520` crop (the `· 520` components: the top 520 of the map).
   */
  area: MapArea;
  /** Box size; defaults to the Figma frame. The map scales to cover the box (centred), like a Figma Fill image. */
  width?: number;
  height?: number;
  /** Corner radius of the box (24 on cards). */
  radius?: number;
  /** Street and district labels (Figma's `Labels` frame). Default on. */
  labels?: boolean;
  /** Labels to leave out by text (e.g. one under a pin's callout). */
  hideLabels?: string[];
  /**
   * Leave out every label whose top lands above this line (box points), so none sits among the status-bar icons: a full-screen map
   * passes `useMapTopClear()` (minus its own offset when it's moved up).
   */
  clearTop?: number;
  /**
   * A Figma route overlay on its map (5pt `bg/brand` over a 9pt `bg/surface` casing): `elena` (Route · Elena → pickup, 0.52 mi on
   * Capitol Hill), `toSea` (Route · Pickup → SEA; `progress: 'driven'` = Figma's "4:41 · 6.9 mi left": the driven part in
   * `icon/tertiary`, the car ring at 4:41), `lastMile` (Route · SEA last mile), `homeWork` (Route · Home → Work), `mini` (the overview).
   * `points` (Figma's `Points`, on by default) draws the start ring and the end dot; turn it off when Map Pins sit there.
   */
  route?: MapRouteProp;
  /** Figma `Car spots` on Map · Capitol Hill (off by default): three small ink cars on E Pike St, 12th Ave and Broadway. */
  carSpots?: boolean;
  /** Figma `Demand` on Map · Seattle demand 20075:893: the soft `bg/brand` shading over Capitol Hill, Pike/Pine and South Lake Union. */
  demand?: boolean;
  /**
   * "© OpenStreetMap contributors" (Figma `Attribution`, Manrope Medium 9 in `map/label` with a 2pt `map/land` halo, where the component
   * puts it). Keep it on every map; turn it off only when a sheet covers that corner and you place `MapAttribution` above it.
   */
  attribution?: boolean;
  /** SVG drawn in map points over the map (rings, a custom overlay); rendered inside the scaled SVG. */
  overlay?: ReactNode;
  /** RN overlays placed in map points: wrap each in `MapMarker` (Map Pins, the ETA pill, the driver puck). */
  children?: ReactNode;
  style?: StyleProp<ViewStyle>;
};

/**
 * Where a full-screen map's labels must start to stay clear of the status bar: the top inset + 6 (0 where there's no status bar, the
 * web). Pass it to `OsmMap`'s `clearTop`.
 */
export function useMapTopClear() {
  const { top } = useSafeAreaInsets();
  return top > 0 ? top + 6 : 0;
}

/** A label's highest point in map points: its text box (an estimate of its width) turned by its rotation about its anchor. */
function labelTop(l: MapLabel) {
  const w = l.text.length * l.size * (0.6 + l.tracking);
  const h = l.size * 1.2;
  const a = (-l.rotation * Math.PI) / 180;
  const ys = [0, w * Math.sin(a), h * Math.cos(a), w * Math.sin(a) + h * Math.cos(a)];
  return l.y + Math.min(...ys);
}

/** Map points → box points for a map drawn to cover its box (`xMidYMid slice`). */
type Fit = { scale: number; dx: number; dy: number };
const FitContext = createContext<Fit>({ scale: 1, dx: 0, dy: 0 });

/** The cover fit of an area's map in a `width` × `height` box: box point = map point × scale + (dx, dy). */
export function mapFit(area: MapArea, width: number, height: number): Fit {
  const map = osm[area];
  const scale = Math.max(width / map.width, height / map.height);
  return { scale, dx: (width - map.width * scale) / 2, dy: (height - map.height * scale) / 2 };
}

/** A theme colour for a map paint (`map/street-major` → `colors.map.streetMajor`, `bg/brand-solid` → `colors.bg.brandSolid`). */
export function mapPaint(colors: Colors, paint: MapPaint): string {
  const [group, name] = paint.split('/') as [keyof Colors, string];
  const key = name.replace(/-([a-z])/g, (_, c: string) => c.toUpperCase());
  return (colors[group] as Record<string, string>)[key];
}

/**
 * Real OpenStreetMap layers (parks, water, buildings, streets with casings, runways), the street and district labels with their halos
 * and "© OpenStreetMap contributors", the optional route, car spots and demand shading, all coloured by theme tokens so the map follows
 * Light and Dark, in the same projection as the Figma components (map points = Figma points, so pins land where Figma has them). Never
 * draw a map by hand: use this. Pins are the screens' (`MapMarker` + `MapPin` at `osm[area].places.*`, `elenaAt['4:26']`, `tripAt['4:41']`
 * or `project(area, lat, lon)`).
 */
export function OsmMap({ area, width, height, radius = 0, labels = true, hideLabels, clearTop, route, carSpots: spots = false, demand = false, attribution = true, overlay, children, style }: Props) {
  const { colors, fonts } = useTheme();
  const blurId = useSvgId('beckon-demand');
  const map = osm[area];
  const w = width ?? map.width;
  const h = height ?? map.height;
  const fit = useMemo(() => mapFit(area, w, h), [area, w, h]);
  const paint = (p: MapPaint) => mapPaint(colors, p);
  const r = route ? (typeof route === 'string' ? { id: route } : route) : null;
  const rd = r ? routes[r.id] : null;
  const showPoints = r?.points ?? true;
  const driven = r?.progress === 'driven' || (r?.id === 'mini' && r.progress !== 'full');
  const halo = map.labelJoin;
  return (
    <View
      style={[{ width: w, height: h, borderRadius: radius, overflow: 'hidden', backgroundColor: colors.map.land }, style]}
      accessibilityLabel={attribution ? 'Map. Map data © OpenStreetMap contributors' : undefined}
    >
      <Svg width={w} height={h} viewBox={`0 0 ${map.width} ${map.height}`} preserveAspectRatio="xMidYMid slice">
        {demand ? (
          <Defs>
            {demandAreas.map((d, i) => (
              <Filter key={d.name} id={`${blurId}-${i}`} x="-60%" y="-60%" width="220%" height="220%">
                <FeGaussianBlur stdDeviation={d.blur / 2} />
              </Filter>
            ))}
          </Defs>
        ) : null}
        <Rect x={-12} y={-12} width={map.width + 24} height={map.height + 24} fill={colors.map.land} />
        {map.layers.map((layer) =>
          layer.kind === 'fill' ? (
            <Path key={layer.name} d={layer.d} fill={paint(layer.paint)} stroke={layer.edge ? paint(layer.edge) : undefined} strokeWidth={layer.edge ? layer.width : undefined} />
          ) : (
            <Path key={layer.name} d={layer.d} fill="none" stroke={paint(layer.paint)} strokeWidth={layer.width} strokeLinecap="round" strokeLinejoin="round" />
          ),
        )}
        {spots && area.startsWith('capitolHill')
          ? carSpots.map((c) => (
              <Rect
                key={c.street}
                x={c.at[0] - 6}
                y={c.at[1] - 11}
                width={12}
                height={22}
                rx={4}
                fill={colors.bg.inverse}
                stroke={colors.bg.surface}
                strokeWidth={1.5}
                transform={`rotate(${c.heading} ${c.at[0]} ${c.at[1]})`}
              />
            ))
          : null}
        {rd ? (
          <G>
            <Path d={rd.d} fill="none" stroke={paint(rd.casing.paint)} strokeWidth={rd.casing.width} strokeLinecap="round" strokeLinejoin="round" />
            {driven && rd.driven && rd.ahead && rd.drivenLine ? (
              <>
                <Path d={rd.driven} fill="none" stroke={paint(rd.drivenLine.paint)} strokeWidth={rd.drivenLine.width} strokeLinecap="round" strokeLinejoin="round" />
                <Path d={rd.ahead} fill="none" stroke={paint(rd.line.paint)} strokeWidth={rd.line.width} strokeLinecap="round" strokeLinejoin="round" />
              </>
            ) : (
              <Path d={rd.d} fill="none" stroke={paint(rd.line.paint)} strokeWidth={rd.line.width} strokeLinecap="round" strokeLinejoin="round" />
            )}
            {showPoints && rd.start ? <RouteDot point={rd.start} colors={colors} /> : null}
            {showPoints && rd.end ? <RouteDot point={rd.end} colors={colors} /> : null}
            {driven && rd.car ? <RouteDot point={{ at: rd.car, kind: 'ring' }} colors={colors} /> : null}
          </G>
        ) : null}
        {labels
          ? map.labels
              .filter((l) => !hideLabels?.includes(l.text) && !(clearTop && labelTop(l) * fit.scale + fit.dy < clearTop))
              .map((l, i) => <MapText key={`${l.text}-${i}`} label={l} fill={colors.map.label} halo={paint(l.halo)} join={halo} font={l.weight >= 600 ? fonts.semibold : fonts.medium} />)
          : null}
        {/* Figma draws the demand shading over the whole map (labels included), under the credit. */}
        {demand
          ? demandAreas.map((d, i) => (
              <Ellipse
                key={d.name}
                cx={d.box[0] + d.box[2] / 2}
                cy={d.box[1] + d.box[3] / 2}
                rx={d.box[2] / 2}
                ry={d.box[3] / 2}
                fill={colors.bg.brand}
                opacity={d.opacity}
                filter={`url(#${blurId}-${i})`}
              />
            ))
          : null}
        {attribution ? (
          <G>
            {map.attribution.lines.map((line, i) => (
              <MapText
                key={line}
                label={{ text: line, kind: 'poi', x: map.attribution.at[0], y: map.attribution.at[1] + i * map.attribution.line, rotation: 0, size: map.attribution.size, weight: 500, tracking: 0, halo: 'map/land' }}
                fill={colors.map.label}
                halo={colors.map.land}
                join={halo}
                font={fonts.medium}
                lineHeight={map.attribution.lines.length > 1 ? map.attribution.line : undefined}
              />
            ))}
          </G>
        ) : null}
        {overlay}
      </Svg>
      <FitContext.Provider value={fit}>{children}</FitContext.Provider>
    </View>
  );
}

/**
 * Figma `Map Attribution` 18076:773: "© OpenStreetMap contributors" in Manrope Medium 9 (`map/label`), 132 × 12, no halo. Place it above a
 * sheet that hides a map's own (Home 01: x 16, 10pt above the sheet).
 */
export function MapAttribution() {
  const { colors, fonts } = useTheme();
  return (
    <Txt color={colors.map.label} style={{ fontFamily: fonts.medium, fontSize: 9, lineHeight: ATTRIBUTION_HEIGHT, letterSpacing: 0 }} accessibilityLabel="Map data © OpenStreetMap contributors">
      © OpenStreetMap contributors
    </Txt>
  );
}

const ATTRIBUTION_HEIGHT = 12;

/**
 * A route point as Figma draws it: `ring` = a 14pt `bg/surface` disc with a 3.5pt `bg/brand` ring inside (the start, the car), `dot` = a
 * 16pt `bg/brand-solid` disc with a 3pt `bg/surface` ring inside (the end), `inkDot` / `inkSquare` = the mini map's 10pt `bg/inverse` ends
 * with a 2pt `bg/surface` ring outside.
 */
function RouteDot({ point, colors }: { point: RoutePoint; colors: Colors }) {
  const [x, y] = point.at;
  switch (point.kind) {
    case 'ring':
      return <Circle cx={x} cy={y} r={5.25} fill={colors.bg.surface} stroke={colors.bg.brand} strokeWidth={3.5} />;
    case 'dot':
      return <Circle cx={x} cy={y} r={6.5} fill={colors.bg.brandSolid} stroke={colors.bg.surface} strokeWidth={3} />;
    case 'inkDot':
      return <Circle cx={x} cy={y} r={6} fill={colors.bg.inverse} stroke={colors.bg.surface} strokeWidth={2} />;
    case 'inkSquare':
      return <Rect x={x - 6} y={y - 6} width={12} height={12} rx={3.5} fill={colors.bg.inverse} stroke={colors.bg.surface} strokeWidth={2} />;
  }
}

/**
 * A label as the Figma component sets it: its box's top-left at (x, y), turned by Figma's `rotation` (counterclockwise), Manrope at
 * `size` with `tracking` × size letter spacing, the baseline at Manrope's ascent (Figma's auto line height), over a 2pt outside halo
 * (drawn as a 4pt stroke under the fill).
 */
function MapText({ label: l, fill, halo, join, font, lineHeight }: { label: MapLabel; fill: string; halo: string; join: 'miter' | 'round'; font: string; lineHeight?: number }) {
  const transform = `translate(${l.x} ${l.y})${l.rotation ? ` rotate(${-l.rotation})` : ''}`;
  // A fixed line height (the mini map's two-line credit) centres the glyphs in it; Figma's auto height puts the baseline at the ascent.
  const baseline = lineHeight ? lineHeight / 2 + (manrope.ascent - manrope.line / 2) * l.size : manrope.ascent * l.size;
  const text = (stroke?: string) => (
    <SvgText
      x={0}
      y={baseline}
      fontFamily={font}
      fontSize={l.size}
      letterSpacing={l.tracking * l.size}
      fill={stroke ?? fill}
      stroke={stroke}
      strokeWidth={stroke ? 4 : undefined}
      strokeLinejoin={join}
    >
      {l.text}
    </SvgText>
  );
  return (
    <G transform={transform}>
      {text(halo)}
      {text()}
    </G>
  );
}

type MarkerProps = {
  /** Where, in map points (`osm.capitolHill.places.pickup`, `elenaAt['4:26']`, `project(area, lat, lon)`). */
  at: readonly [number, number] | readonly [number, number, number];
  /** Which point of the child sits on `at`: its centre (You, Car, Stop, ETA, the driver puck) or its bottom centre (Pickup, Destination). */
  anchor?: 'center' | 'bottom';
  children: ReactNode;
};

/** The box a marker is laid out in, centred on its point: room for the widest callout to measure its text (a zero-size box would
 * squeeze it on iOS). */
const SPAN = 640;

/** Places an RN overlay (a `MapPin`, the ETA pill) on an `OsmMap` at a map point, following the map's cover fit. */
export function MapMarker({ at, anchor = 'center', children }: MarkerProps) {
  const fit = useContext(FitContext);
  const x = at[0] * fit.scale + fit.dx;
  const y = at[1] * fit.scale + fit.dy;
  return (
    <View
      pointerEvents="box-none"
      style={[
        styles.anchor,
        { left: x - SPAN / 2, top: anchor === 'bottom' ? y - SPAN : y - SPAN / 2, justifyContent: anchor === 'bottom' ? 'flex-end' : 'center' },
      ]}
    >
      <View style={styles.child}>{children}</View>
    </View>
  );
}

export { carSpots, demandAreas, elenaAt, homeCars, osm, project, routes, tripAt, type MapArea, type MapData, type MapLabel, type MapPaint, type MapRoute, type RouteId, type RoutePoint } from './osmData';

const styles = StyleSheet.create({
  // A wide box around the point; its child centres on it (or stands on it, `bottom`).
  anchor: { position: 'absolute', width: SPAN, height: SPAN, alignItems: 'center', overflow: 'visible' },
  child: { flexShrink: 0 },
});
