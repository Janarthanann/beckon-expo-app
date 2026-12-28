import { StyleSheet, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { useTheme } from '@/theme/ThemeProvider';
import { Txt } from './Txt';

export type MapPinKind = 'you' | 'pickup' | 'destination' | 'stop' | 'car' | 'eta' | 'driverPuck';

type Props = {
  /** Figma `Type`: You, Pickup, Destination, Stop, Car, ETA or Driver puck. */
  kind: MapPinKind;
  /** Pickup's callout place (Figma `Pickup place`: "11th Ave & E Pine St"); pass `null` for the bare pin. */
  place?: string | null;
  /** Pickup's callout kicker ("Pickup"). */
  kicker?: string;
  /** The ETA pill's label (Figma `ETA label`: "4 min"). */
  label?: string;
  /** Car and Driver puck: the heading in degrees clockwise from north (E 90, S 180); the glyph's front points up at 0. */
  heading?: number;
};

/**
 * Figma `Map Pin` 18074:769 (Beckon · Map pins 18062:603), all on theme tokens. Place it on an `OsmMap` with `MapMarker`: Pickup and
 * Destination stand on their stem tip (`anchor="bottom"`); You, Stop, Car, ETA and the Driver puck sit on their centre.
 * - You: an 18pt `bg/brand` dot with a 3pt white ring over a 64pt `bg/brand` halo at 18%.
 * - Pickup: the ink pin (22pt `bg/inverse` head, an 8pt `icon/on-inverse` centre, a 3 × 14 stem) under a lifted callout ("Pickup" in
 *   Label/M and the place in Meta/S `text/secondary`; `bg/elevated`, hairline, r999), 6 apart.
 * - Destination: the square-head ink pin (r6, an 8pt r2 centre).
 * - Stop: a 14pt ink waypoint dot with a 3pt `icon/on-inverse` ring.
 * - Car: a 16 × 30 top-down car (`bg/elevated`, r6, a 0.75pt `border/strong` edge, `Shadow/Card`) with its windscreen and rear window in
 *   `icon/primary`; rotate it with `heading`.
 * - ETA: an inverse pill (Label/M, r14).
 * - Driver puck: the driver's own position, a 30pt `bg/brand` disc with a 3pt white ring, a white heading arrow and a 48pt halo at 18%.
 */
export function MapPin({ kind, place = '11th Ave & E Pine St', kicker = 'Pickup', label = '4 min', heading = 0 }: Props) {
  const { colors, effects } = useTheme();
  switch (kind) {
    case 'you':
      return (
        <View style={styles.you} accessibilityLabel="You">
          <View style={[styles.halo64, { backgroundColor: colors.bg.brand }]} />
          <View style={[styles.youDot, { backgroundColor: colors.bg.brand, borderColor: colors.icon.onBrand }]} />
        </View>
      );
    case 'pickup':
      return (
        <View style={styles.pickup} accessibilityLabel={place ? `${kicker}, ${place}` : kicker}>
          {place !== null ? (
            <View style={[styles.callout, { backgroundColor: colors.bg.elevated, borderColor: colors.border.default }, effects.lift]}>
              <Txt variant="labelM" numberOfLines={1}>
                {kicker}
              </Txt>
              <Txt variant="metaS" tone="secondary" numberOfLines={1}>
                {place}
              </Txt>
            </View>
          ) : null}
          <InkPin square={false} />
        </View>
      );
    case 'destination':
      return (
        <View accessibilityLabel="Destination">
          <InkPin square />
        </View>
      );
    case 'stop':
      return <View style={[styles.stop, { backgroundColor: colors.bg.inverse, borderColor: colors.icon.onInverse }, effects.shadowPin]} accessibilityLabel="Stop" />;
    case 'car':
      return (
        <View style={[styles.car, { transform: [{ rotate: `${heading}deg` }] }]} accessibilityLabel="Car">
          <View style={[StyleSheet.absoluteFill, styles.carBody, { backgroundColor: colors.bg.elevated, borderColor: colors.border.strong }, effects.lift]} />
          <View style={[styles.windscreen, { backgroundColor: colors.icon.primary }]} />
          <View style={[styles.rearWindow, { backgroundColor: colors.icon.primary }]} />
        </View>
      );
    case 'eta':
      return (
        <View style={[styles.eta, { backgroundColor: colors.bg.inverse }, effects.shadowPin]}>
          <Txt variant="labelM" tone="onInverse">
            {label}
          </Txt>
        </View>
      );
    case 'driverPuck':
      return (
        <View style={[styles.puckBox, { transform: [{ rotate: `${heading}deg` }] }]} accessibilityLabel="You, driving">
          <View style={[styles.halo48, { backgroundColor: colors.bg.brand }]} />
          <View style={[styles.puck, { backgroundColor: colors.bg.brand, borderColor: colors.icon.onBrand }]} />
          <Svg width={12} height={13.6} viewBox="0 0 12 13.6" style={styles.heading}>
            <Path d="M6 0L12 13.6L6 10.4L0 13.6Z" fill={colors.icon.onBrand} />
          </Svg>
        </View>
      );
  }
}

/** The ink pin: a 22pt head (round, or square r6 for Destination) with an 8pt centre, on a 3 × 14 stem; 22 × 34, anchored at the tip. */
function InkPin({ square }: { square: boolean }) {
  const { colors, effects } = useTheme();
  return (
    <View style={styles.pin}>
      <View style={[styles.stem, { backgroundColor: colors.bg.inverse }]} />
      <View style={[styles.head, { borderRadius: square ? 6 : 11, backgroundColor: colors.bg.inverse }, effects.shadowPin]}>
        <View style={[styles.center, { borderRadius: square ? 2 : 4, backgroundColor: colors.icon.onInverse }]} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  you: { width: 64, height: 64, alignItems: 'center', justifyContent: 'center' },
  halo64: { position: 'absolute', width: 64, height: 64, borderRadius: 32, opacity: 0.18 },
  // The 18pt dot with Figma's 3pt outside ring: 24 across, the ring drawn as the border.
  youDot: { width: 24, height: 24, borderRadius: 12, borderWidth: 3 },
  pickup: { alignItems: 'center', gap: 6 },
  callout: { height: 33, borderRadius: 999, borderWidth: 0.5, paddingHorizontal: 12, flexDirection: 'row', alignItems: 'center', gap: 6 },
  pin: { width: 22, height: 34 },
  stem: { position: 'absolute', left: 9.5, top: 20, width: 3, height: 14, borderRadius: 1.5 },
  head: { width: 22, height: 22, alignItems: 'center', justifyContent: 'center' },
  center: { width: 8, height: 8 },
  // 14pt dot + 3pt outside ring = 20.
  stop: { width: 20, height: 20, borderRadius: 10, borderWidth: 3 },
  car: { width: 16, height: 30 },
  carBody: { borderRadius: 6, borderWidth: 0.75 },
  windscreen: { position: 'absolute', left: 2, top: 7, width: 12, height: 6, borderRadius: 1.5 },
  rearWindow: { position: 'absolute', left: 2, top: 22, width: 12, height: 4, borderRadius: 1.5 },
  eta: { height: 26, borderRadius: 14, paddingHorizontal: 10, alignItems: 'center', justifyContent: 'center' },
  puckBox: { width: 48, height: 48, alignItems: 'center', justifyContent: 'center' },
  halo48: { position: 'absolute', width: 48, height: 48, borderRadius: 24, opacity: 0.18 },
  // The 30pt puck with its 3pt outside ring: 36 across.
  puck: { width: 36, height: 36, borderRadius: 18, borderWidth: 3 },
  // Figma: the 12 × 13.6 arrow at (17, 15.5) of the 48pt puck.
  heading: { position: 'absolute', left: 17, top: 15.5 },
});
