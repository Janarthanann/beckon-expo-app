import { useEffect, type ReactNode } from 'react';
import { Pressable, StyleSheet, useWindowDimensions, View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withDelay, withSequence, withTiming } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useRouter, type Href } from 'expo-router';
import { Image } from 'expo-image';
import { Circle, G } from 'react-native-svg';
import {
  ConfirmBar,
  FocusStatusBar,
  Icon,
  IconButton,
  MapAttribution,
  MapMarker,
  MapPin,
  osm,
  OsmMap,
  RIDE_NAMES,
  RideOptionRow,
  SheetGrabber,
  Txt,
  useMapTopClear,
  VehicleCircle,
  type IconName,
} from '@/components';
import { images } from '@/data/images';
import { chooseRide, confirmPickup, payMethods, rideDetails, rideEta, rideHref, rideMap, ridePrice, sheetHeight } from '@/data/ride';
import { rideOptions, usd, type RideTypeId } from '@/data/story';
import { haptics } from '@/motion/haptics';
import { ease, useReduceMotion } from '@/motion/timing';
import { useRide } from '@/store/useRide';
import { useTheme } from '@/theme/ThemeProvider';

/**
 * Request a ride's pieces (Figma page 2:12): the two maps (Capitol Hill → SEA with the route and the "4 min" pill; the Capitol Hill
 * close-up for the pickup), the map sheet, the ride choice and details, the store-wired Confirm Bar and 09's search bar. Every map
 * sits at the frame's top left, as Figma, so map points are screen points on the 402 × 874 iPhone.
 */

/** Back (or Close) from a map screen: the screen below, or Home when there's none. */
export function useLeave(fallback: Href = rideHref.home) {
  const router = useRouter();
  return () => (router.canGoBack() ? router.back() : router.replace(fallback));
}

/** Close a sheet (or alert) first, then go on: nothing is pushed under an open sheet. */
export function useCloseThen() {
  const router = useRouter();
  return (href: Href) => {
    router.back();
    router.push(href);
  };
}

/** The full-screen frame of a map screen: the canvas and the status bar for the active mode. */
export function MapScreen({ children }: { children: ReactNode }) {
  const { colors, isDark } = useTheme();
  return (
    <View style={[styles.fill, { backgroundColor: colors.bg.canvas }]}>
      <FocusStatusBar style={isDark ? 'light' : 'dark'} />
      {children}
    </View>
  );
}

/** Figma's 44pt lifted Back (caret) or Close (x) button over the map, 4pt under the status bar. */
function MapButton({ kind, onPress }: { kind: 'back' | 'close'; onPress: () => void }) {
  const insets = useSafeAreaInsets();
  return (
    <View style={[styles.lead, { top: insets.top + 4 }]}>
      <IconButton icon={kind === 'close' ? 'x' : 'caret-left'} accessibilityLabel={kind === 'close' ? 'Close' : 'Back'} onPress={onPress} />
    </View>
  );
}

/** Figma 05: the alert (≈304pt tall) sits in the middle of the screen; the map credit goes 12pt above it when it would hide under it. */
const ALERT_HEIGHT = 304;

/**
 * 01–05, 07, 08's map: Map · Capitol Hill → SEA with Route · Pickup → SEA (Full, its start ring at the pickup and end dot at SEA), the
 * "4 min" ETA pill, "© OpenStreetMap contributors" 12pt above the sheet and the lifted Back button.
 */
export function RideMap({ sheet, onBack }: { sheet: number; onBack?: () => void }) {
  const { width, height } = useWindowDimensions();
  const clear = useMapTopClear();
  const leave = useLeave();
  const notice = useRide((s) => s.notice);
  const credit = sheet + 12;
  const alertTop = (height - ALERT_HEIGHT) / 2;
  const hidden = height - credit - 12 > alertTop - 12;
  return (
    <View style={StyleSheet.absoluteFill}>
      <OsmMap area="toSea" width={width} height={height} route="toSea" attribution={false} clearTop={clear}>
        <MapMarker at={rideMap.eta}>
          <MapPin kind="eta" label={rideMap.etaLabel} />
        </MapMarker>
      </OsmMap>
      <View pointerEvents="none" style={[styles.credit, { bottom: notice && hidden ? height - alertTop + 12 : credit }]}>
        <MapAttribution />
      </View>
      <MapButton kind="back" onPress={onBack ?? leave} />
    </View>
  );
}

type PickupMapProps = {
  sheet: number;
  /** Maya's blue dot (06). */
  you?: boolean;
  cars?: readonly { at: readonly [number, number]; heading: number }[];
  /** 09's search rings round the pickup. */
  rings?: boolean;
  /** 06's lifted locate button, 16pt above the sheet. */
  locate?: boolean;
  leading?: 'back' | 'close' | null;
  onLeading?: () => void;
};

/**
 * 06, 09, 10's map: Map · Capitol Hill at the top of the frame with the Pickup pin "Pickup · 11th Ave & E Pine St" on the corner,
 * optionally Maya, the nearby cars and the search rings, the credit 12pt above the sheet and the lifted Back / Close button.
 */
export function PickupMap({ sheet, you, cars = [], rings, locate, leading = 'back', onLeading }: PickupMapProps) {
  const { colors } = useTheme();
  const { width, height } = useWindowDimensions();
  const clear = useMapTopClear();
  const leave = useLeave();
  const [px, py] = osm.capitolHill.places.pickup;
  const overlay = rings ? (
    <G>
      {rideMap.rings.map((r) => (
        <Circle key={r} cx={px} cy={py} r={r} fill={colors.bg.brand} opacity={0.1} />
      ))}
      <Circle cx={px} cy={py} r={rideMap.rings[1]} fill="none" stroke={colors.bg.brand} strokeWidth={1.5} opacity={0.3} />
    </G>
  ) : undefined;
  return (
    <View style={StyleSheet.absoluteFill}>
      <OsmMap area="capitolHill" width={width} height={height} attribution={false} clearTop={clear} overlay={overlay}>
        {cars.map((c) => (
          <MapMarker key={`${c.at[0]}-${c.at[1]}`} at={c.at}>
            <MapPin kind="car" heading={c.heading} />
          </MapMarker>
        ))}
        {you ? (
          <MapMarker at={osm.capitolHill.places.you}>
            <MapPin kind="you" />
          </MapMarker>
        ) : null}
        <MapMarker at={osm.capitolHill.places.pickup} anchor="bottom">
          <MapPin kind="pickup" place={confirmPickup.place} />
        </MapMarker>
      </OsmMap>
      {locate ? (
        <View style={[styles.locate, { bottom: sheet + 16 }]}>
          <IconButton icon="crosshair" variant="lifted" size={44} iconSize={22} accessibilityLabel="Show my location" onPress={() => haptics.tap()} />
        </View>
      ) : null}
      <View pointerEvents="none" style={[styles.credit, { bottom: sheet + 12 }]}>
        <MapAttribution />
      </View>
      {leading ? <MapButton kind={leading} onPress={onLeading ?? leave} /> : null}
    </View>
  );
}

/**
 * The map screens' bottom sheet (Figma `Sheet` frames on 2:12): `bg/surface` with 32pt top corners, the 0.5pt hairline and
 * `Shadow/Sheet`; 8 / 20 / 0 / 20 padding, the 36 × 5 grabber on top and Figma's gap (12, or 14 on 02, 03, 06, 09, 10).
 */
export function MapSheet({ height, gap = 12, children }: { height: number; gap?: number; children: ReactNode }) {
  const { colors, effects } = useTheme();
  return (
    <View style={[styles.sheet, { height, gap, backgroundColor: colors.bg.surface, borderColor: colors.border.default }, effects.shadowSheet]}>
      <View style={styles.grabber}>
        <SheetGrabber />
      </View>
      {children}
    </View>
  );
}

/** A sheet's header: Title/S over Meta/S (`text/secondary`), 2 apart. */
export function SheetTitle({ title, detail }: { title: string; detail: string }) {
  return (
    <View style={styles.header}>
      <Txt variant="titleS" accessibilityRole="header">
        {title}
      </Txt>
      <Txt variant="metaS" tone="secondary">
        {detail}
      </Txt>
    </View>
  );
}

/** An Ask Beckon line: the marker (`sparkle` Fill, `icon/brand`) beside `text/primary` copy, 8 apart (01: 18pt + Meta/M; 03: 16pt + Meta/S). */
export function AskLine({ text, small }: { text: string; small?: boolean }) {
  const { colors } = useTheme();
  return (
    <View style={styles.ask}>
      <Icon name="ask-beckon-fill" size={small ? 16 : 18} color={colors.icon.brand} />
      <Txt variant={small ? 'metaS' : 'metaM'} style={styles.flex}>
        {text}
      </Txt>
    </View>
  );
}

/** 01's three Ride Option Rows, 4 apart: Standard $38.20, Comfort $46.90 ($41.90 with COMFORT5), XL $58.10; the picked one Selected. */
export function RideChoice({ selected, onSelect }: { selected: RideTypeId; onSelect: (type: RideTypeId) => void }) {
  const promoApplied = useRide((s) => s.promoApplied);
  return (
    <View style={styles.options} accessibilityRole="radiogroup">
      {chooseRide.types.map((t) => (
        <RideOptionRow
          key={t}
          type={t}
          state={t === selected ? 'selected' : 'default'}
          seats={rideOptions[t].seats}
          eta={rideEta(t)}
          price={usd(ridePrice(t, promoApplied))}
          onPress={() => onSelect(t)}
        />
      ))}
    </View>
  );
}

/**
 * The Confirm Bar on the ride screens (Figma `Confirm Bar` at y 723): the payment line from 07 (Card •• 4417 · Personal) opens the
 * picker; "Confirm Standard" (or Comfort / XL) picks the ride and opens 05's notice.
 */
export function RideConfirmBar({ type }: { type?: RideTypeId }) {
  const router = useRouter();
  const selected = useRide((s) => s.type);
  const method = payMethods[useRide((s) => s.method)];
  const ride = type ?? selected;
  return (
    <View style={styles.confirm}>
      <ConfirmBar
        method={method.title}
        profile={method.profile}
        label={`Confirm ${RIDE_NAMES[ride]}`}
        onPayment={() => router.push(rideHref.pay)}
        onConfirm={() => {
          haptics.start();
          useRide.getState().setType(ride);
          router.push(rideHref.demand);
        }}
      />
    </View>
  );
}

/** A feature line on 02 / 03: a 40pt `bg/tile` icon tile (r12, hairline, 20pt glyph) beside Label/L over Meta/S, 12 apart. */
function Feature({ icon, title, detail }: { icon: IconName; title: string; detail: string }) {
  const { colors } = useTheme();
  return (
    <View style={styles.feature}>
      <View style={[styles.tile40, { backgroundColor: colors.bg.tile, borderColor: colors.border.default }]}>
        <Icon name={icon} size={20} color={colors.icon.primary} />
      </View>
      <View style={styles.text1}>
        <Txt variant="labelL">{title}</Txt>
        <Txt variant="metaS" tone="secondary">
          {detail}
        </Txt>
      </View>
    </View>
  );
}

/**
 * 02 Comfort details / 03 XL details: the taller sheet (y 262, 14 gaps): the car in its 40pt lifted circle, the name (Title/M), "4 seats · 6 min
 * away · 4:56 PM" and the price (Title/S); the photo (361 × 150, r20); three features; the note (Comfort's Beckon One price, XL's Ask
 * Beckon hint). Its Confirm Bar confirms that ride.
 */
export function RideDetails({ type }: { type: 'comfort' | 'xl' }) {
  const promoApplied = useRide((s) => s.promoApplied);
  const d = rideDetails[type];
  return (
    <MapScreen>
      <RideMap sheet={sheetHeight.details} />
      <MapSheet height={sheetHeight.details} gap={14}>
        <View style={styles.rideHeader}>
          <VehicleCircle type={type} />
          <View style={styles.rideName}>
            <Txt variant="titleM" accessibilityRole="header">
              {RIDE_NAMES[type]}
            </Txt>
            <Txt variant="metaS" tone="secondary" numberOfLines={1}>
              {d.seats}
            </Txt>
          </View>
          <Txt variant="titleS">{usd(ridePrice(type, promoApplied))}</Txt>
        </View>
        <Image source={images[d.photo]} style={styles.photo} contentFit="cover" accessibilityLabel={d.photoLabel} />
        <View style={styles.features}>
          {d.features.map((f) => (
            <Feature key={f.title} {...f} />
          ))}
        </View>
        {d.noteAsk ? (
          <AskLine text={d.note} small />
        ) : (
          <Txt variant="metaS" tone="secondary">
            {d.note}
          </Txt>
        )}
      </MapSheet>
      <RideConfirmBar type={type} />
    </MapScreen>
  );
}

/** 06's pickup card: the map-pin tile, "11th Ave & E Pine St · Capitol Hill · 1 min walk from Home" and the blue "Edit" link. */
export function PickupSpot({ onEdit }: { onEdit: () => void }) {
  const { colors } = useTheme();
  return (
    <View style={[styles.spot, { backgroundColor: colors.bg.surface, borderColor: colors.border.default }]}>
      <View style={[styles.tile40, { backgroundColor: colors.bg.tile, borderColor: colors.border.default }]}>
        <Icon name="map-pin" size={20} color={colors.icon.primary} />
      </View>
      <View style={styles.text1}>
        <Txt variant="labelL" numberOfLines={1}>
          {confirmPickup.place}
        </Txt>
        <Txt variant="metaS" tone="secondary" numberOfLines={1}>
          {confirmPickup.placeDetail}
        </Txt>
      </View>
      <Pressable
        onPress={() => {
          haptics.tap();
          onEdit();
        }}
        hitSlop={12}
        accessibilityRole="link"
        accessibilityLabel="Edit the pickup"
      >
        {({ pressed }) => (
          <Txt variant="labelM" tone="brand" style={pressed && styles.pressed}>
            {confirmPickup.edit}
          </Txt>
        )}
      </Pressable>
    </View>
  );
}

/**
 * 09's search bar (Figma `Progress Bar`, 6pt `chart/track` with a `bg/brand` fill): it fills to Figma's 35% as the screen opens, then on
 * to the end while the search runs (`hold` keeps it at 35%). Reduce Motion shows each state at once.
 */
export function SearchBar({ hold, duration }: { hold: boolean; duration: number }) {
  const { colors } = useTheme();
  const reduced = useReduceMotion();
  const p = useSharedValue(reduced ? 0.35 : 0);
  useEffect(() => {
    if (reduced) {
      p.value = 0.35;
      return;
    }
    const first = withTiming(0.35, { duration: 700, easing: ease.out });
    // The search runs on to the end, filling by the time Elena accepts.
    p.value = hold ? first : withSequence(first, withDelay(300, withTiming(1, { duration: duration - 1200 })));
  }, [hold, duration, reduced, p]);
  const fill = useAnimatedStyle(() => ({ width: `${p.value * 100}%` }));
  return (
    <View style={[styles.bar, { backgroundColor: colors.chart.track }]} accessibilityRole="progressbar" accessibilityLabel="Finding your driver">
      <Animated.View style={[styles.barFill, { backgroundColor: colors.bg.brand }, fill]} />
    </View>
  );
}

/** 09's ride line: the car in its 40pt lifted circle beside "Standard · $38.20" over "Card •• 4417 · Personal", 12 apart. */
export function RideSummary({ type, title, detail }: { type: RideTypeId; title: string; detail: string }) {
  return (
    <View style={styles.summary}>
      <VehicleCircle type={type} />
      <View style={styles.text1}>
        <Txt variant="labelL" numberOfLines={1}>
          {title}
        </Txt>
        <Txt variant="metaS" tone="secondary" numberOfLines={1}>
          {detail}
        </Txt>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  flex: { flex: 1 },
  pressed: { opacity: 0.6 },
  text1: { flex: 1, gap: 1 },
  lead: { position: 'absolute', left: 20 },
  credit: { position: 'absolute', left: 16 },
  locate: { position: 'absolute', right: 20 },
  sheet: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    borderTopLeftRadius: 32,
    borderTopRightRadius: 32,
    borderWidth: 0.5,
    borderBottomWidth: 0,
    paddingTop: 8,
    paddingHorizontal: 20,
  },
  grabber: { height: 5, justifyContent: 'center' },
  header: { gap: 2 },
  ask: { flexDirection: 'row', alignItems: 'flex-start', gap: 8 },
  options: { gap: 4 },
  confirm: { position: 'absolute', left: 0, right: 0, bottom: 0 },
  // Figma's Ride header hugs its 48pt text (the 40pt circle centred beside it).
  rideHeader: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  rideName: { flex: 1, gap: 2 },
  photo: { height: 150, borderRadius: 20 },
  features: { gap: 12 },
  feature: { height: 40, flexDirection: 'row', alignItems: 'center', gap: 12 },
  tile40: { width: 40, height: 40, borderRadius: 12, borderWidth: 0.5, alignItems: 'center', justifyContent: 'center' },
  spot: { borderRadius: 20, borderWidth: 0.5, paddingTop: 12, paddingRight: 16, paddingBottom: 12, paddingLeft: 12, flexDirection: 'row', alignItems: 'center', gap: 12 },
  bar: { height: 6, borderRadius: 3, overflow: 'hidden' },
  barFill: { height: 6, borderRadius: 3 },
  summary: { flexDirection: 'row', alignItems: 'center', gap: 12 },
});
