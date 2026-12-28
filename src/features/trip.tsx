import { useEffect, type ReactNode } from 'react';
import { Pressable, StyleSheet, useWindowDimensions, View } from 'react-native';
import { useRouter, type Href } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  Avatar,
  DriverCard,
  elenaAt,
  FocusStatusBar,
  Icon,
  IconButton,
  MapAttribution,
  MapMarker,
  MapPin,
  osm,
  OsmMap,
  PinCard,
  RowCard,
  SafetyButton,
  ShareTripRow,
  SheetGrabber,
  tripAt,
  TripProgress,
  Txt,
  type MapArea,
  type MapRouteProp,
  type TripState,
} from '@/components';
import { images } from '@/data/images';
import { places } from '@/data/story';
import { tripDriver, tripHref, tripSteps } from '@/data/trip';
import { haptics, withHaptic } from '@/motion/haptics';
import { useLive, type LiveState } from '@/store/useLive';
import { useTheme } from '@/theme/ThemeProvider';

/**
 * Your ride's pieces (Figma page 2:16): the trip is one screen whose state moves on in place, 01 Driver assigned (4:25) → 02 Driver
 * arriving (4:27) → 03 Elena is here (4:28) → 04 On trip (4:41) → 05 Nearly there (4:52) → 06 Arrived at SEA (4:54). Each step is the
 * full map as its frame places it, the glass Back and the lifted Safety button over it, and the sheet with its cards. Tap the map (or
 * the Trip Progress, or the PIN card) to move the ride on; each step replaces the last, so Back from any step lands on Home, where the
 * Live Bar opens the step again.
 */

export type TripStep = 'assigned' | 'arriving' | 'here' | 'onTrip' | 'nearly' | 'arrived';

type Point = readonly [number, number] | readonly [number, number, number];

type Scene = {
  area: MapArea;
  /** The map's y in the Figma frame: Map · Capitol Hill moves up so the pickup sits above the sheet (−200, −120, −80). */
  top: number;
  route?: MapRouteProp;
  /** Elena's car: its centre and heading (degrees clockwise from north). */
  car: { at: Point; heading: number };
  /** The centre of the inverse ETA pill. */
  eta?: Point;
  /** Maya's blue dot (01: on E Pine St, walking to the corner). */
  you?: Point;
  /** The pickup pin: bare (01) or with its "Pickup · 11th Ave & E Pine St" callout (02, 03). */
  pickup?: 'bare' | 'callout';
  /** The drop-off's square ink pin (05). */
  destination?: Point;
  /** Street labels Figma's route overlay covers (it sits over the map's labels; `OsmMap` draws labels over its route). */
  hideLabels?: string[];
};

/**
 * Each step's map as its Figma frame draws it, in map points: `elenaAt` and `tripAt` where Figma puts the car on them; elsewhere the
 * frame's own spots (03: stopped on E Pine St just past the corner; 05: on the ramp to Departures; 06: at the curb).
 */
export const TRIP_SCENES: Record<TripStep, Scene> = {
  assigned: {
    area: 'capitolHill',
    top: -200,
    route: 'elena',
    car: { at: elenaAt['4:25'], heading: elenaAt['4:25'][2] },
    eta: [69, 601],
    you: [236, 300],
    pickup: 'bare',
    hideLabels: ['Broadway'],
  },
  arriving: {
    area: 'capitolHill',
    top: -120,
    route: 'elena',
    car: { at: elenaAt['4:27'], heading: elenaAt['4:27'][2] },
    eta: [139.5, 338],
    pickup: 'callout',
    hideLabels: ['Broadway'],
  },
  here: { area: 'capitolHill', top: -80, car: { at: [224, 302], heading: 90 }, pickup: 'callout' },
  onTrip: { area: 'toSea', top: 0, route: { id: 'toSea', progress: 'driven' }, car: { at: tripAt['4:41'], heading: tripAt['4:41'][2] }, eta: [245, 451] },
  nearly: {
    area: 'seaDepartures',
    top: 0,
    route: { id: 'lastMile', points: false },
    car: { at: [299.9, 165.1], heading: 228.4 },
    eta: [343, 166],
    destination: osm.seaDepartures.places.dropoff,
  },
  arrived: { area: 'seaDepartures', top: 0, route: { id: 'lastMile', points: false }, car: { at: osm.seaDepartures.places.dropoff, heading: 150 }, eta: [287, 300] },
};

/** What the Live Bar shows (and opens) while Maya is on each step; it clears at the drop-off. */
const LIVE: Record<TripStep, { live: LiveState; href?: Href }> = {
  assigned: { live: 'driverOnTheWay', href: tripHref.arriving },
  arriving: { live: 'driverOnTheWay', href: tripHref.arriving },
  here: { live: 'driverOnTheWay', href: tripHref.here },
  onTrip: { live: 'onTrip', href: tripHref.onTrip },
  nearly: { live: 'onTrip', href: tripHref.nearly },
  arrived: { live: 'none' },
};

/** The step after each one (06 moves on with its "Rate your ride" button). */
const NEXT: Partial<Record<TripStep, Href>> = {
  assigned: tripHref.arriving,
  arriving: tripHref.here,
  here: tripHref.onTrip,
  onTrip: tripHref.nearly,
  nearly: tripHref.arrived,
};

/** Figma's status bar (54pt): map labels start below it. */
const STATUS_BAR = 54;

/**
 * Keeps the Live Bar on the step Maya is on (also when a step opens by link): Driver on the way until the pickup, On trip from the PIN
 * to Nearly there, nothing once she's at Departures.
 */
function useTripLive(step: TripStep) {
  const setLive = useLive((s) => s.setLive);
  useEffect(() => {
    setLive(LIVE[step].live, LIVE[step].href);
  }, [step, setLive]);
}

/** Moves the ride on from `step` (replacing it). The PIN starts the trip (`onTrip`, a success haptic); Nearly there buzzes on arrival. */
export function useTripAdvance(step: TripStep) {
  const router = useRouter();
  const setLive = useLive((s) => s.setLive);
  const next = NEXT[step];
  if (!next) return undefined;
  return () => {
    if (step === 'here') {
      haptics.success();
      setLive('onTrip', tripHref.onTrip);
    } else if (step === 'nearly') haptics.arriving();
    else haptics.tap();
    router.replace(next);
  };
}

/** The step's map, full width (Figma's 402pt frame scales with the screen), with the pins, the car and the ETA pill. */
function TripMap({ step, eta }: { step: TripStep; eta?: string }) {
  const scene = TRIP_SCENES[step];
  const { width } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const map = osm[scene.area];
  const k = width / map.width;
  return (
    <OsmMap
      area={scene.area}
      width={width}
      height={map.height * k}
      attribution={false}
      route={scene.route}
      hideLabels={scene.hideLabels}
      clearTop={insets.top > 0 ? STATUS_BAR - scene.top * k : undefined}
      style={[styles.map, { top: scene.top * k }]}
    >
      {scene.you ? (
        <MapMarker at={scene.you}>
          <MapPin kind="you" />
        </MapMarker>
      ) : null}
      {scene.pickup ? (
        <MapMarker at={osm.capitolHill.places.pickup} anchor="bottom">
          <MapPin kind="pickup" place={scene.pickup === 'bare' ? null : places.pickup.name} />
        </MapMarker>
      ) : null}
      {scene.destination ? (
        <MapMarker at={scene.destination} anchor="bottom">
          <MapPin kind="destination" />
        </MapMarker>
      ) : null}
      <MapMarker at={scene.car.at}>
        <MapPin kind="car" heading={scene.car.heading} />
      </MapMarker>
      {scene.eta && eta ? (
        <MapMarker at={scene.eta}>
          <MapPin kind="eta" label={eta} />
        </MapMarker>
      ) : null}
    </OsmMap>
  );
}

type StepProps = {
  step: TripStep;
  /** The ETA pill's label ("4 min", "4:54 PM", "Drop-off · 4:54 PM"). */
  eta?: string;
  /** Figma `Safety Button`: the 44pt shield (01–03, waiting for Elena) or the "Safety" pill (04–06, on the trip). */
  safety?: 'icon' | 'label';
  children: ReactNode;
};

/**
 * A Your ride step (Figma 01–06): the map under the status bar, Back (the lifted Icon Button, 20pt from the left at the safe-area top: Figma
 * y 62) and the Safety Button (right), and the sheet (`bg/surface`, r32 top corners, `Shadow/Sheet`; 10 / 20 padding and the home
 * indicator below; 16 between items) with "© OpenStreetMap contributors" 10pt above it. Back returns to Home; Safety opens the toolkit.
 */
export function TripStepScreen({ step, eta, safety = 'icon', children }: StepProps) {
  const router = useRouter();
  const { colors, effects, isDark } = useTheme();
  const insets = useSafeAreaInsets();
  const advance = useTripAdvance(step);
  useTripLive(step);
  return (
    <View style={[styles.fill, { backgroundColor: colors.map.land }]}>
      <FocusStatusBar style={isDark ? 'light' : 'dark'} />
      <Pressable
        onPress={advance}
        disabled={!advance}
        accessibilityLabel="Map"
        accessibilityHint={advance ? 'Moves the ride to its next step' : undefined}
        style={StyleSheet.absoluteFill}
      >
        <TripMap step={step} eta={eta} />
      </Pressable>
      <View pointerEvents="box-none" style={[styles.topBar, { top: Math.max(insets.top, 12) }]}>
        <IconButton icon="caret-left" accessibilityLabel="Back" onPress={() => router.dismissTo(tripHref.home)} />
        {/* A box of its own: the pill hugs its label (`alignSelf`), centred on the Back button. */}
        <View>{safety === 'label' ? <SafetyButton label="Safety" onPress={() => router.push(tripHref.safety)} /> : <SafetyButton onPress={() => router.push(tripHref.safety)} />}</View>
      </View>
      <View style={[styles.sheet, { backgroundColor: colors.bg.surface, paddingBottom: insets.bottom > 0 ? insets.bottom : 20 }, effects.shadowSheet]}>
        <View pointerEvents="none" style={styles.credit}>
          <MapAttribution />
        </View>
        <SheetGrabber />
        {children}
      </View>
    </View>
  );
}

/** The sheet's title (Title/L) over its line (Meta/M `text/secondary`), 4 apart. */
export function SheetHeader({ title, subtitle }: { title: string; subtitle: string }) {
  return (
    <View style={styles.header} accessibilityRole="header">
      <Txt variant="titleL">{title}</Txt>
      <Txt variant="metaM" tone="secondary">
        {subtitle}
      </Txt>
    </View>
  );
}

type Progress = { time: string; label: string; remaining: string; progress: number };

/** Trip Progress (Figma State: Arriving 85%, On trip 55% / 95%, Arrived 100%); tapping it moves the ride on, like the map. */
export function TripProgressRow({ step, state, progress }: { step: TripStep; state: TripState; progress: Progress }) {
  const advance = useTripAdvance(step);
  return (
    <Pressable onPress={advance} disabled={!advance} accessibilityHint={advance ? 'Moves the ride to its next step' : undefined}>
      <TripProgress state={state} time={progress.time} label={progress.label} remaining={progress.remaining} progress={progress.progress} />
    </Pressable>
  );
}

/** Elena's Driver Card: Message opens the chat; Call only answers the tap (no call screen is designed). */
export function ElenaCard() {
  const router = useRouter();
  return (
    <DriverCard
      name={tripDriver.name}
      details={tripDriver.details}
      plate={tripDriver.plate}
      vehicle={tripDriver.vehicle}
      message={tripDriver.message}
      photo={images.avatarElena}
      onMessage={() => router.push(tripHref.chat)}
      onCall={haptics.tap}
    />
  );
}

/** 03's PIN Card (2814): tap it once Elena has entered it, and the trip starts. */
export function RidePin() {
  const advance = useTripAdvance('here');
  const pin = tripSteps.here.pin;
  return (
    <Pressable onPress={advance} accessibilityRole="button" accessibilityHint="Elena enters it to start the trip" style={({ pressed }) => pressed && styles.pressed}>
      <PinCard title={pin.title} body={pin.body} pin={pin.digits} />
    </Pressable>
  );
}

/**
 * The compact Elena row (04 On trip, 08 Receipt): `bg/surface` (r24, hairline, 12pt padding; 16 on the right without buttons), her
 * 40pt photo, "Elena Ruiz · CDR 2471" (Label/L) over a Meta/S line, and on the trip the lifted Message and Call (44).
 */
export function ElenaRow({ subtitle, actions = false }: { subtitle: string; actions?: boolean }) {
  const router = useRouter();
  const { colors } = useTheme();
  return (
    <View style={[styles.elena, { paddingRight: actions ? 12 : 16, backgroundColor: colors.bg.surface, borderColor: colors.border.default }]}>
      <Avatar size="m" photo={images.avatarElena} />
      <View style={styles.flex}>
        <Txt variant="labelL" numberOfLines={1}>
          {tripDriver.short}
        </Txt>
        <Txt variant="metaS" tone="secondary" numberOfLines={1}>
          {subtitle}
        </Txt>
      </View>
      {actions ? (
        <>
          <IconButton icon="chat-circle-dots" variant="lifted" size={44} iconSize={20} accessibilityLabel={tripDriver.message} onPress={withHaptic(() => router.push(tripHref.chat))} />
          <IconButton icon="phone" variant="lifted" size={44} iconSize={20} accessibilityLabel={`Call ${tripDriver.name}`} onPress={haptics.tap} />
        </>
      ) : null}
    </View>
  );
}

/**
 * The Share Trip Row on its card (02–04, 09): Off ("Share" opens Share trip status) or Sharing with Jordan (copy only answers the
 * tap). The row sits 16pt in from the card's edges.
 */
export function ShareCard({ sharing = false }: { sharing?: boolean }) {
  const router = useRouter();
  return (
    <RowCard style={styles.rows}>
      <ShareTripRow state={sharing ? 'sharing' : 'off'} onShare={withHaptic(() => router.push(tripHref.share))} onCopy={haptics.tap} />
    </RowCard>
  );
}

/** 05's bag note: a 36pt raised circle with the suitcase and the Body/M line, on a `bg/surface` card (r24, hairline, 14 / 16). */
export function BagsCard({ text }: { text: string }) {
  const { colors } = useTheme();
  return (
    <View style={[styles.bags, { backgroundColor: colors.bg.surface, borderColor: colors.border.default }]}>
      <View style={[styles.bagsTile, { backgroundColor: colors.bg.elevated, borderColor: colors.border.default }]}>
        <Icon name="suitcase" size={18} color={colors.icon.primary} />
      </View>
      <Txt variant="bodyM" style={styles.flex}>
        {text}
      </Txt>
    </View>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  flex: { flex: 1 },
  pressed: { opacity: 0.85 },
  map: { position: 'absolute', left: 0 },
  topBar: { position: 'absolute', left: 20, right: 20, height: 44, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  sheet: { position: 'absolute', left: 0, right: 0, bottom: 0, borderTopLeftRadius: 32, borderTopRightRadius: 32, paddingTop: 10, paddingHorizontal: 20, gap: 16 },
  credit: { position: 'absolute', left: 16, top: -22 },
  header: { gap: 4 },
  elena: { borderRadius: 24, borderWidth: 0.5, paddingVertical: 12, paddingLeft: 12, flexDirection: 'row', alignItems: 'center', gap: 12 },
  rows: { paddingHorizontal: 16 },
  bags: { borderRadius: 24, borderWidth: 0.5, paddingVertical: 14, paddingHorizontal: 16, flexDirection: 'row', alignItems: 'center', gap: 12 },
  bagsTile: { width: 36, height: 36, borderRadius: 18, borderWidth: 0.5, alignItems: 'center', justifyContent: 'center' },
});
