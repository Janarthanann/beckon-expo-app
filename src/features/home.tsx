import { useCallback, type ReactNode } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { useFocusEffect, useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Image } from 'expo-image';
import {
  AssistantCue,
  Avatar,
  Banner,
  Bone,
  Button,
  Chip,
  elenaAt,
  EmptyState,
  FocusStatusBar,
  homeCars,
  Icon,
  IconButton,
  MapAttribution,
  MapMarker,
  MapPin,
  NavBar,
  Notification,
  osm,
  OsmMap,
  PlaceRow,
  PushedTabBar,
  QuickPlaceChip,
  RideTypeTile,
  Screen,
  SheetGrabber,
  Txt,
  useMapTopClear,
  WhereToField,
  type MapArea,
  type MapRouteProp,
  type QuickPlace,
} from '@/components';
import {
  firstVisitCopy,
  homeCopy,
  homeHref,
  homeNotices,
  lateNightCopy,
  LOADING_MS,
  loadingHref,
  loadingNextHref,
  locationOffCopy,
  offlineCopy,
  pickupCopy,
  rideTileHref,
  type HomeNotice,
  type LoadingNext,
} from '@/data/home';
import { images } from '@/data/images';
import { places, suggestion, type RideTypeId } from '@/data/story';
import { useTabClearance } from '@/features/apps';
import { withHaptic } from '@/motion/haptics';
import { useLive } from '@/store/useLive';
import { useTheme } from '@/theme/ThemeProvider';

/**
 * Home (Figma page 2:10, Light 12017:12398 / Dark 12018:22641; Dark is the tokens, no Dark-only differences), map first.
 * A full map (Map · Capitol Hill, moved up per screen), Maya's photo, the Locate button and the map credit above a "Where to?"
 * sheet (`bg/surface`, r32, `Shadow/Sheet`; 10 / 20 padding, 16 gaps) that the floating tab bar covers at its foot. Each screen is a map
 * scene plus a sheet:
 * - 01 Home (12017:14709): the three nearby cars, You, the Pickup pin; field, quick places, the suggestion, "Rides nearby" tiles.
 * - 02 Driver on the way (12017:12399) / 03 On trip (12017:14811): Elena's route (map at y −120) or the trip to SEA at 4:41; the short
 *   sheet (field + quick places) under the Live Bar.
 * - 04 Move the pickup pin (12017:14861), 05 Notifications (12018:13320), 06 First visit (12018:13408), 07 Loading (12018:17881),
 *   08 Offline (12018:20985), 09 Location off (12018:21059), 10 Late night (14142:2714).
 * Where to 01 (`features/where.tsx`) reuses the map and the sheet.
 */

/** The sheet's height on each screen (Figma: the sheet runs from its y to the bottom of the 874pt frame). */
export const SHEET = { home: 509, live: 331, pickup: 237, firstVisit: 542, loading: 508, offline: 534, locationOff: 488, lateNight: 517 } as const;

type Car = { at: readonly [number, number]; heading: number };

/** Late night (11:30 PM): two of Home's three cars (12th Ave and E Pike St). */
const LATE_CARS: Car[] = [homeCars[0], homeCars[2]];

/** Where the top bar's buttons sit: Figma y 58 under a 54pt status bar, so 4pt above the end of the safe area (12 without one). */
export function useMapBarTop() {
  const insets = useSafeAreaInsets();
  return Math.max(insets.top - 4, 12);
}

/** The status-bar ink over a map: dark in Light, light in Dark. */
export function MapStatusBar() {
  const { isDark } = useTheme();
  return <FocusStatusBar style={isDark ? 'light' : 'dark'} />;
}

type HomeMapProps = {
  /** The Figma map component (Map · Capitol Hill unless said). */
  area?: MapArea;
  /** The map's y in the frame (Figma: −40 on Home, −120 with Elena's route, −70 First visit, −150 Map · Seattle, −110 Where to 01). */
  top: number;
  /** The sheet's height: the credit and the Locate button sit just above it. */
  sheetHeight: number;
  cars?: readonly Car[];
  /** Maya's blue dot. */
  you?: boolean;
  /** The Pickup pin with its callout; `lifted` = being dragged (14pt up, a Stop dot on the corner: 04). */
  pickup?: 'pin' | 'lifted';
  route?: MapRouteProp;
  /** Elena's car on her way (Home 02, `elenaAt['4:25']`). */
  elena?: readonly [number, number, number];
  /** The square destination pin (Home 03 at SEA; Where to 04 / 07 at the Departures curb). */
  destination?: readonly [number, number];
  /** An ETA pill 55pt above the destination ("26 min": Where to 04). */
  eta?: string;
  /** Top left: Maya's photo (default), her initials (06 First visit) or a lifted Back button (04; Where to 04 / 07). */
  lead?: 'photo' | 'initials' | 'back';
  /** The lifted Locate button, 16pt above the sheet (default on). */
  locate?: boolean;
  /** Space between "© OpenStreetMap contributors" and the sheet: 10 (Where to 01: 8). */
  creditGap?: number;
  onLead?: () => void;
  onLocate?: () => void;
  /** Tapping the Pickup callout (→ 04 Move the pickup pin). */
  onPickup?: () => void;
  /** Overlays drawn over the map (Offline's banner, the hint chip). */
  children?: ReactNode;
};

/**
 * The map behind Home and Where to: the Figma map component at its y (credit off, drawn above the sheet instead), its Map Pins, the
 * top-left button (Maya's photo in a lifted 44pt circle, her initials, or Back) and the Locate button. Map labels under the status bar
 * are left out.
 */
export function HomeMap({
  area = 'capitolHill',
  top,
  sheetHeight,
  cars = [],
  you,
  pickup,
  route,
  elena,
  destination,
  eta,
  lead = 'photo',
  locate = true,
  creditGap = 10,
  onLead,
  onLocate,
  onPickup,
  children,
}: HomeMapProps) {
  const { colors, effects } = useTheme();
  const clear = useMapTopClear();
  const barTop = useMapBarTop();
  const at = osm[area].places;
  return (
    <View style={StyleSheet.absoluteFill}>
      <OsmMap area={area} attribution={false} route={route} clearTop={clear > 0 ? clear - top : undefined} style={[styles.map, { top }]}>
        {cars.map((c) => (
          <MapMarker key={`${c.at[0]}-${c.at[1]}`} at={c.at}>
            <MapPin kind="car" heading={c.heading} />
          </MapMarker>
        ))}
        {elena ? (
          <MapMarker at={elena}>
            <MapPin kind="car" heading={elena[2]} />
          </MapMarker>
        ) : null}
        {you ? (
          <MapMarker at={at.you}>
            <MapPin kind="you" />
          </MapMarker>
        ) : null}
        {pickup === 'lifted' ? (
          <MapMarker at={at.pickup}>
            <MapPin kind="stop" />
          </MapMarker>
        ) : null}
        {pickup ? (
          <MapMarker at={at.pickup} anchor="bottom">
            <Pressable
              onPress={withHaptic(onPickup)}
              disabled={!onPickup}
              accessibilityRole={onPickup ? 'button' : undefined}
              accessibilityLabel={`Pickup, ${places.pickup.name}`}
              style={({ pressed }) => [pickup === 'lifted' && styles.lifted, pressed && styles.pressed]}
            >
              <MapPin kind="pickup" place={places.pickup.name} />
            </Pressable>
          </MapMarker>
        ) : null}
        {destination && eta ? (
          <MapMarker at={[destination[0], destination[1] - 55]}>
            <MapPin kind="eta" label={eta} />
          </MapMarker>
        ) : null}
        {destination ? (
          <MapMarker at={destination} anchor="bottom">
            <MapPin kind="destination" />
          </MapMarker>
        ) : null}
      </OsmMap>
      {children}
      {lead === 'back' ? (
        <IconButton icon="caret-left" accessibilityLabel="Back" onPress={onLead} style={[styles.lead, { top: barTop }]} />
      ) : (
        <Pressable
          onPress={withHaptic(onLead)}
          disabled={!onLead}
          accessibilityRole="button"
          accessibilityLabel="Notifications"
          style={({ pressed }) => [styles.lead, styles.avatar, { top: barTop, backgroundColor: colors.bg.elevated }, effects.lift, pressed && styles.pressed]}
        >
          {lead === 'initials' ? (
            <Avatar size="m" initials={firstVisitCopy.initials} />
          ) : (
            <Image source={images.avatarMaya} style={styles.avatarPhoto} contentFit="cover" accessibilityIgnoresInvertColors />
          )}
        </Pressable>
      )}
      {locate ? (
        <View style={[styles.locate, { bottom: sheetHeight + 16 }]}>
          <IconButton icon="crosshair" accessibilityLabel="Show my location" onPress={withHaptic(onLocate ?? (() => {}))} />
        </View>
      ) : null}
      <View pointerEvents="none" style={[styles.credit, { bottom: sheetHeight + creditGap }]}>
        <MapAttribution />
      </View>
    </View>
  );
}

/** The lifted hint chip beside the Back button ("Drag the map to move your pickup"): Chip Neutral Large with `map-pin`, x 75. */
export function MapHint({ label }: { label: string }) {
  const barTop = useMapBarTop();
  return (
    <View pointerEvents="none" style={[styles.hint, { top: barTop + 2 }]}>
      <Chip label={label} icon="map-pin" size="large" />
    </View>
  );
}

/** The map's sheet: `bg/surface` with 32pt top corners and `Shadow/Sheet`, the grabber 10pt down, 20pt sides and 16pt gaps. */
export function MapSheet({ height, children }: { height: number; children: ReactNode }) {
  const { colors, effects } = useTheme();
  return (
    <View style={[styles.sheet, { height, backgroundColor: colors.bg.surface }, effects.shadowSheet]}>
      <SheetGrabber />
      {children}
    </View>
  );
}

/** Home, Work and SEA Departures (Quick Place Chips, 8 apart). */
export function QuickPlaces({ onPlace }: { onPlace: (place: QuickPlace) => void }) {
  const quick: QuickPlace[] = ['home', 'work', 'sea'];
  return (
    <View style={styles.row8}>
      {quick.map((q) => (
        <QuickPlaceChip key={q} place={q} onPress={() => onPlace(q)} />
      ))}
    </View>
  );
}

/** "Sea-Tac · SEA Departures · Leave by 4:30 to beat I-5 traffic · 26 min" on a `bg/tile` card (r20, hairline, 4 / 14 padding). */
export function SuggestionCard({ onPress }: { onPress?: () => void }) {
  const { colors } = useTheme();
  return (
    <View style={[styles.tileCard, { backgroundColor: colors.bg.tile, borderColor: colors.border.default }]}>
      <PlaceRow type="suggestion" title={suggestion.title} subtitle={suggestion.detail} trailing={suggestion.trailing} sidePadding={0} onPress={onPress} />
    </View>
  );
}

/** A 24pt header row: Title/S on the left, a Meta/S detail ("3 cars within 4 min") or a Label/M action ("See all") on the right. */
export function SheetHeader({ title, detail, action, onAction }: { title: string; detail?: string; action?: string; onAction?: () => void }) {
  return (
    <View style={styles.header}>
      <Txt variant="titleS" accessibilityRole="header">
        {title}
      </Txt>
      {detail ? (
        <Txt variant="metaS" tone="secondary">
          {detail}
        </Txt>
      ) : null}
      {action ? (
        <Pressable onPress={withHaptic(onAction)} hitSlop={10} accessibilityRole="button" style={({ pressed }) => pressed && styles.pressed}>
          <Txt variant="labelM" tone="secondary">
            {action}
          </Txt>
        </Pressable>
      ) : null}
    </View>
  );
}

/** Standard / Comfort / XL Ride Type Tiles (10 apart), each with its "4 min away". */
export function RideTiles({ details, onRide }: { details: Record<RideTypeId, string>; onRide: (type: RideTypeId) => void }) {
  const types: RideTypeId[] = ['standard', 'comfort', 'xl'];
  return (
    <View style={styles.row10}>
      {types.map((t) => (
        <RideTypeTile key={t} type={t} detail={details[t]} onPress={() => onRide(t)} style={styles.flex} />
      ))}
    </View>
  );
}

/** Where Home's taps go (shared by every Home state and Where to 01). */
export function useHomeActions() {
  const router = useRouter();
  return {
    whereTo: () => router.push(homeHref.where),
    when: () => router.push(homeHref.schedule),
    /** SEA Departures → 07 Airport details; Home and Work only answer the tap (rides there aren't designed). */
    quickPlace: (place: QuickPlace) => {
      if (place === 'sea') router.push(homeHref.airport);
    },
    suggestion: () => router.push(homeHref.askPlan),
    ride: (type: RideTypeId) => router.push(rideTileHref[type]),
    notifications: () => router.navigate(homeHref.notifications),
    pickup: () => router.push(homeHref.pickup),
    /** Locate: 07 Loading, then `next`. */
    locate: (next: LoadingNext) => () => router.push(loadingHref(next)),
  };
}

/** The full sheet's field, quick places, suggestion, header and tiles (01; Late night swaps the suggestion for its safety card). */
function FullSheet({ height, middle, carsDetail = homeCopy.carsNearby, tiles = homeCopy.tiles }: { height: number; middle?: ReactNode; carsDetail?: string; tiles?: Record<RideTypeId, string> }) {
  const go = useHomeActions();
  return (
    <MapSheet height={height}>
      <WhereToField onPress={go.whereTo} onWhen={go.when} />
      <QuickPlaces onPlace={go.quickPlace} />
      {middle ?? <SuggestionCard onPress={go.suggestion} />}
      <SheetHeader title={homeCopy.ridesNearby} detail={carsDetail} />
      <RideTiles details={tiles} onRide={go.ride} />
    </MapSheet>
  );
}

/** Home · 01 Home (4:24 PM): the tab root's resting state. Locate reloads (07 Loading, then back). */
export function HomeMain() {
  const go = useHomeActions();
  return (
    <View style={styles.fill}>
      <MapStatusBar />
      <HomeMap top={-40} sheetHeight={SHEET.home} cars={homeCars} you pickup="pin" onLead={go.notifications} onLocate={go.locate('back')} onPickup={go.pickup} />
      <FullSheet height={SHEET.home} />
    </View>
  );
}

/**
 * Home · 02 Driver on the way (4:25) and 03 On trip (4:41): the map follows the ride (Elena's 0.52 mi from First Hill with her car at
 * 4:25, or the trip to SEA with the driven part grey and the car at 4:41), the short sheet (field and quick places) and, from the tabs
 * layout, the Live Bar.
 */
export function HomeLive({ state }: { state: 'driverOnTheWay' | 'onTrip' }) {
  const go = useHomeActions();
  const map =
    state === 'driverOnTheWay' ? (
      <HomeMap top={-120} sheetHeight={SHEET.live} you pickup="pin" route={{ id: 'elena', points: false }} elena={elenaAt['4:25']} onLead={go.notifications} />
    ) : (
      <HomeMap area="toSea" top={0} sheetHeight={SHEET.live} route={{ id: 'toSea', points: false, progress: 'driven' }} destination={osm.toSea.places.seaDepartures} onLead={go.notifications} />
    );
  return (
    <View style={styles.fill}>
      <MapStatusBar />
      {map}
      <MapSheet height={SHEET.live}>
        <WhereToField onPress={go.whereTo} onWhen={go.when} />
        <QuickPlaces onPlace={go.quickPlace} />
      </MapSheet>
    </View>
  );
}

/** The Home tab root: 01, or 02 / 03 while a ride is live (`useLive`, which also floats the Live Bar). */
export function HomeView() {
  const live = useLive((s) => s.live);
  return live === 'none' ? <HomeMain /> : <HomeLive state={live} />;
}

/** A Home state drawn over the tabs (a root-stack screen) with its own tab bar, Home active. */
export function OverTabs({ children }: { children: ReactNode }) {
  return (
    <View style={styles.fill}>
      {children}
      <PushedTabBar active="home" />
    </View>
  );
}

/**
 * Home · 04 Move the pickup pin (4:24): the Pickup pin lifted off its corner (a Stop dot marks the spot), Back and the hint chip, and the
 * sheet "Pickup spot · 11th Ave & E Pine St · Capitol Hill · 1 min walk from Home" with Set pickup spot (it keeps the corner and goes
 * back). Locate looks for Maya (07 Loading) and finds Location off (09).
 */
export function MovePickupView() {
  const router = useRouter();
  const go = useHomeActions();
  const back = () => (router.canGoBack() ? router.back() : router.replace(homeHref.home));
  return (
    <View style={styles.fill}>
      <MapStatusBar />
      <HomeMap top={-40} sheetHeight={SHEET.pickup} cars={homeCars} you pickup="lifted" lead="back" onLead={back} onLocate={go.locate('location-off')}>
        <MapHint label={pickupCopy.hint} />
      </HomeMap>
      <MapSheet height={SHEET.pickup}>
        <View style={styles.gap4}>
          <Txt variant="metaS" tone="secondary">
            {pickupCopy.kicker}
          </Txt>
          <Txt variant="titleL">{pickupCopy.title}</Txt>
          <Txt variant="bodyM" tone="secondary">
            {pickupCopy.detail}
          </Txt>
        </View>
        <Button label={pickupCopy.action} block onPress={withHaptic(back, 'success')} />
      </MapSheet>
    </View>
  );
}

/**
 * Home · 05 Notifications (Fri Nov 20, in the Home tab): Today (4:22 PM "Time to leave for SEA", time sensitive → Ride options; 2:05 PM
 * "Light rain tonight" → 10 Late night) and Earlier (Thursday's receipt → Activity 03; "Try Beckon One" → Account 05), in-app
 * Notifications with their glyphs in `icon/brand`, 10 apart.
 */
export function NotificationsView() {
  const router = useRouter();
  const { colors } = useTheme();
  const clearance = useTabClearance();
  const notice = (n: HomeNotice) => (
    <Notification
      key={n.id}
      icon={n.icon}
      iconColor={colors.icon.brand}
      title={n.title}
      body={n.body}
      time={n.time}
      timeSensitive={n.timeSensitive}
      onPress={n.href ? withHaptic(() => router.navigate(n.href!)) : undefined}
    />
  );
  return (
    <Screen header={<NavBar title={homeNotices.title} />} topGap={12} gap={10} bottomGap={clearance} bottomInset={false}>
      <Txt variant="titleS" accessibilityRole="header">
        {homeNotices.today}
      </Txt>
      {homeNotices.todayItems.map(notice)}
      <View style={styles.spacer6} />
      <Txt variant="titleS" accessibilityRole="header">
        {homeNotices.earlier}
      </Txt>
      {homeNotices.earlierItems.map(notice)}
    </Screen>
  );
}

/**
 * Home · 06 First visit (4:24, no saved places yet): Maya's initials, the map 30pt lower (y −70), "Add Home" / "Add Work" (→ Where to 06
 * Saved places) and Ask Beckon's tip (→ Ask Beckon). Locate refreshes and finds the phone offline (07 → 08).
 */
export function FirstVisitView() {
  const router = useRouter();
  const go = useHomeActions();
  return (
    <OverTabs>
      <MapStatusBar />
      <HomeMap top={-70} sheetHeight={SHEET.firstVisit} cars={homeCars} you pickup="pin" lead="initials" onLead={go.notifications} onLocate={go.locate('offline')} onPickup={go.pickup} />
      <MapSheet height={SHEET.firstVisit}>
        <WhereToField onPress={go.whereTo} onWhen={go.when} />
        <View style={styles.row8}>
          <Chip label={firstVisitCopy.addHome} icon="plus" size="large" onPress={withHaptic(() => router.push(homeHref.saved))} />
          <Chip label={firstVisitCopy.addWork} icon="plus" size="large" onPress={withHaptic(() => router.push(homeHref.saved))} />
        </View>
        <Pressable onPress={withHaptic(() => router.push(homeHref.ask))} accessibilityRole="button" style={({ pressed }) => pressed && styles.pressed}>
          <AssistantCue message={firstVisitCopy.cue} />
        </Pressable>
        <SheetHeader title={homeCopy.ridesNearby} detail={homeCopy.carsNearby} />
        <RideTiles details={homeCopy.tiles} onRide={go.ride} />
      </MapSheet>
    </OverTabs>
  );
}

/**
 * Home · 07 Loading (4:24): only Maya's dot on the map, and the sheet's data as pulsing Bones (r20): the quick places, the suggestion and
 * the tiles, with "Finding cars…". Opened by a tap it hands over after `LOADING_MS` to `next`; a plain link holds it.
 */
export function LoadingView({ next }: { next?: LoadingNext }) {
  const router = useRouter();
  const go = useHomeActions();
  useFocusEffect(
    useCallback(() => {
      if (!next) return;
      const timer = setTimeout(() => {
        if (next === 'back') {
          if (router.canGoBack()) router.back();
          else router.replace(homeHref.home);
        } else if (next === 'home') router.dismissTo(homeHref.home);
        else router.replace(loadingNextHref[next]);
      }, LOADING_MS);
      return () => clearTimeout(timer);
    }, [next, router]),
  );
  return (
    <OverTabs>
      <MapStatusBar />
      <HomeMap top={-40} sheetHeight={SHEET.loading} you onLead={go.notifications} />
      <MapSheet height={SHEET.loading}>
        <WhereToField onPress={go.whereTo} onWhen={go.when} />
        <View style={styles.row8} accessibilityLabel="Loading">
          <Bone width={88} height={40} radius={20} />
          <Bone width={83} height={40} radius={20} />
          <Bone width={149} height={40} radius={20} />
        </View>
        <Bone width="100%" height={64} radius={20} />
        <SheetHeader title={homeCopy.ridesNearby} detail={homeCopy.findingCars} />
        <View style={styles.row10}>
          {[0, 1, 2].map((i) => (
            <View key={i} style={styles.flex}>
              <Bone width="100%" height={117} radius={20} />
            </View>
          ))}
        </View>
      </MapSheet>
    </OverTabs>
  );
}

/**
 * Home · 08 Offline (4:26): "You’re offline · last updated 4:24 PM" pill over the map (no cars), "Rides nearby · Offline" and an Empty
 * State on a `bg/tile` card (16pt padding): "Can’t load rides right now" with Try again (07 Loading, then Home 01).
 */
export function OfflineView() {
  const router = useRouter();
  const go = useHomeActions();
  const { colors } = useTheme();
  const barTop = useMapBarTop();
  return (
    <OverTabs>
      <MapStatusBar />
      <HomeMap top={-40} sheetHeight={SHEET.offline} you pickup="pin" onLead={go.notifications} onPickup={go.pickup}>
        <View pointerEvents="none" style={[styles.banner, { top: barTop + 54 }]}>
          <Banner variant="pill" icon="wifi-slash" title={offlineCopy.banner} detail={offlineCopy.updated} />
        </View>
      </HomeMap>
      <MapSheet height={SHEET.offline}>
        <WhereToField onPress={go.whereTo} onWhen={go.when} />
        <QuickPlaces onPlace={go.quickPlace} />
        <SheetHeader title={homeCopy.ridesNearby} detail={offlineCopy.header} />
        <View style={[styles.offlineCard, { backgroundColor: colors.bg.tile, borderColor: colors.border.default }]}>
          <EmptyState icon="wifi-slash" title={offlineCopy.title} body={offlineCopy.body} action={offlineCopy.action} onAction={withHaptic(() => router.replace(loadingHref('home')))} />
        </View>
      </MapSheet>
    </OverTabs>
  );
}

/**
 * Home · 09 Location off (4:24): Map · Seattle (y −150, no pins) and a `bg/tile` card (r24, 20pt padding, 12 gaps): the `navigation-arrow`
 * (Fill, `icon/brand`) in a 44pt circle, "Location is off", Turn on Location (Primary: 07 Loading, then 06 First visit) and "Enter a
 * pickup address" (Ghost: 04 Move the pickup pin).
 */
export function LocationOffView() {
  const router = useRouter();
  const go = useHomeActions();
  const { colors } = useTheme();
  return (
    <OverTabs>
      <MapStatusBar />
      <HomeMap area="seattle" top={-150} sheetHeight={SHEET.locationOff} onLead={go.notifications} />
      <MapSheet height={SHEET.locationOff}>
        <WhereToField onPress={go.whereTo} onWhen={go.when} />
        <View style={[styles.locationCard, { backgroundColor: colors.bg.tile, borderColor: colors.border.default }]}>
          <View style={[styles.iconCircle, { backgroundColor: colors.bg.surface, borderColor: colors.border.default }]}>
            <Icon name="navigation-arrow-fill" size={22} color={colors.icon.brand} />
          </View>
          <View style={styles.gap4}>
            <Txt variant="titleS">{locationOffCopy.title}</Txt>
            <Txt variant="bodyM" tone="secondary">
              {locationOffCopy.body}
            </Txt>
          </View>
          <View style={styles.gap4}>
            <Button label={locationOffCopy.primary} size="medium" block onPress={withHaptic(() => router.replace(loadingHref('first-visit')), 'start')} />
            <Button label={locationOffCopy.secondary} variant="ghost" size="medium" block onPress={withHaptic(go.pickup)} />
          </View>
        </View>
      </MapSheet>
    </OverTabs>
  );
}

/**
 * Home · 10 Late night (11:30 PM): two cars within 6 min (Standard 6, Comfort 9, XL 14) and, in the suggestion's place, the late-night
 * safety row on a `bg/tile` card: "Riding late tonight? · Shared with Jordan automatically" with a lifted Edit (→ Schedule & share 06
 * Trusted contacts). Figma's Share Trip Row (State=Off), with its own copy.
 */
export function LateNightView() {
  const router = useRouter();
  const go = useHomeActions();
  const { colors } = useTheme();
  const safety = (
    <View style={[styles.tileCard, { backgroundColor: colors.bg.tile, borderColor: colors.border.default }]}>
      <View style={styles.shareRow}>
        <View style={[styles.shareTile, { backgroundColor: colors.bg.tile, borderColor: colors.border.default }]}>
          <Icon name="share-network" size={20} color={colors.icon.primary} />
        </View>
        <View style={styles.shareText}>
          <Txt variant="labelL" numberOfLines={1}>
            {lateNightCopy.title}
          </Txt>
          <Txt variant="metaS" tone="secondary" numberOfLines={1}>
            {lateNightCopy.detail}
          </Txt>
        </View>
        <Button label={lateNightCopy.action} variant="secondary" size="small" onPress={withHaptic(() => router.push(homeHref.contacts))} />
      </View>
    </View>
  );
  return (
    <OverTabs>
      <MapStatusBar />
      <HomeMap top={-40} sheetHeight={SHEET.lateNight} cars={LATE_CARS} you pickup="pin" onLead={go.notifications} onLocate={go.locate('back')} onPickup={go.pickup} />
      <FullSheet height={SHEET.lateNight} middle={safety} carsDetail={lateNightCopy.cars} tiles={homeCopy.lateTiles} />
    </OverTabs>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  flex: { flex: 1 },
  pressed: { opacity: 0.85 },
  map: { position: 'absolute', left: 0 },
  lifted: { transform: [{ translateY: -14 }] },
  lead: { position: 'absolute', left: 20 },
  avatar: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center' },
  avatarPhoto: { width: 40, height: 40, borderRadius: 20 },
  locate: { position: 'absolute', right: 20 },
  credit: { position: 'absolute', left: 16 },
  hint: { position: 'absolute', left: 75 },
  banner: { position: 'absolute', left: 0, right: 0, alignItems: 'center' },
  sheet: { position: 'absolute', left: 0, right: 0, bottom: 0, borderTopLeftRadius: 32, borderTopRightRadius: 32, paddingTop: 10, paddingHorizontal: 20, gap: 16 },
  row8: { flexDirection: 'row', gap: 8 },
  row10: { flexDirection: 'row', gap: 10 },
  gap4: { gap: 4 },
  spacer6: { height: 6 },
  tileCard: { borderRadius: 20, borderWidth: 0.5, paddingVertical: 4, paddingHorizontal: 14 },
  header: { height: 24, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  offlineCard: { borderRadius: 20, borderWidth: 0.5, padding: 16, alignItems: 'center' },
  locationCard: { borderRadius: 24, borderWidth: 0.5, padding: 20, gap: 12 },
  iconCircle: { width: 44, height: 44, borderRadius: 22, borderWidth: 0.5, alignItems: 'center', justifyContent: 'center' },
  shareRow: { height: 64, flexDirection: 'row', alignItems: 'center', gap: 12 },
  shareTile: { width: 40, height: 40, borderRadius: 12, borderWidth: 0.5, alignItems: 'center', justifyContent: 'center' },
  shareText: { flex: 1, gap: 1 },
});
