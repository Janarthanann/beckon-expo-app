import { useState, type ReactNode } from 'react';
import { Pressable, StyleSheet, View, type LayoutChangeEvent, type StyleProp, type ViewStyle } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Image } from 'expo-image';
import {
  DemandChip,
  GoOnlineButton,
  Icon,
  IconButton,
  MapAttribution,
  MapMarker,
  osm,
  OsmMap,
  ProgressBar,
  SheetGrabber,
  Txt,
  useMapTopClear,
} from '@/components';
import { drive } from '@/data/driverStart';
import { images } from '@/data/images';
import { usd } from '@/data/story';
import { withHaptic } from '@/motion/haptics';
import type { ShiftStatus, ShiftToday } from '@/store/useShift';
import { useTheme } from '@/theme/ThemeProvider';

/**
 * The Drive tab's pieces (Driver · Getting started 06 Go online 18091:11672, 07 Online, waiting 18091:11781, 08 Break 18091:11895)
 * and the map sheet every driver map screen shares (01 Welcome, Drive, the Driving screens): the Seattle
 * demand map with Elena's position, her photo, today's earnings and the status pill, and the three Drive sheets.
 */

/** Figma: Map · Seattle demand sits 40pt up (y −40). */
export const DRIVE_MAP_TOP = -40;
/** Figma: the Drive sheets keep 111pt under their last control, for the tab bar (y 779, 31 from the bottom). */
export const DRIVE_SHEET_BOTTOM = 111;

/**
 * Figma's "You · Elena": Elena's own position, an ink disc (`bg/inverse`, a 3pt `bg/surface` ring, `Shadow/Card`) with the
 * `navigation-arrow` Fill in `icon/on-inverse` turned to her heading (degrees clockwise from north; Phosphor's arrow points north-west,
 * so it turns heading + 45°). 40pt with a 22pt arrow on most screens, 36 / 20 on New request and Arrived at pickup.
 */
export function DriverPuck({ heading = 0, size = 40 }: { heading?: number; size?: 36 | 40 }) {
  const { colors, effects } = useTheme();
  return (
    <View
      style={[styles.puck, { width: size, height: size, borderRadius: size / 2, backgroundColor: colors.bg.inverse, borderColor: colors.bg.surface }, effects.lift]}
      accessibilityLabel="You"
    >
      <View style={{ transform: [{ rotate: `${heading + 45}deg` }] }}>
        <Icon name="navigation-arrow-fill" size={size >= 40 ? 22 : 20} color={colors.icon.onInverse} />
      </View>
    </View>
  );
}

/** Figma 07's "Searching ring"s: 68 and 104pt rings (1.5pt `bg/brand`) around Elena while she waits for a request. */
function SearchingRings() {
  const { colors } = useTheme();
  return (
    <View style={styles.rings} pointerEvents="none">
      <View style={[styles.ring104, { borderColor: colors.bg.brand }]} />
      <View style={[styles.ring68, { borderColor: colors.bg.brand }]} />
    </View>
  );
}

type DriveMapProps = {
  /** Elena's position (off on Welcome). */
  elena?: boolean;
  /** Figma `Demand` (the `bg/brand` shading) and the Demand Chip "Busy · Capitol Hill"; off on Break. */
  demand?: boolean;
  /** 07 Online, waiting's searching rings around Elena. */
  searching?: boolean;
};

/**
 * The map behind Welcome and the Drive tab: Map · Seattle demand at y −40, with the lifted Demand Chip ("Busy · Capitol Hill") on Capitol
 * Hill and Elena's disc at First Hill heading north. Its "© OpenStreetMap contributors" rides on the sheet (`MapSheet`).
 */
export function DriveMap({ elena = true, demand = true, searching = false }: DriveMapProps) {
  const topClear = useMapTopClear();
  const at = osm.seattle.places;
  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="box-none">
      <OsmMap area="seattle" demand={demand} attribution={false} clearTop={topClear > 0 ? topClear - DRIVE_MAP_TOP : undefined} style={styles.map}>
        {demand ? (
          <MapMarker at={at.capitolHill}>
            <DemandChip level="Busy" area="· Capitol Hill" />
          </MapMarker>
        ) : null}
        {elena && searching ? (
          <MapMarker at={at.elena}>
            <SearchingRings />
          </MapMarker>
        ) : null}
        {elena ? (
          <MapMarker at={at.elena}>
            <DriverPuck />
          </MapMarker>
        ) : null}
      </OsmMap>
    </View>
  );
}

type SheetProps = {
  children: ReactNode;
  /** The grabber on top (every map sheet but Welcome's). */
  grabber?: boolean;
  /** Space above the content: 10 under the grabber, 28 on Welcome. */
  top?: number;
  /** Space under the content: the tab bar's 111 on Drive; on the Driving screens 12 above the home indicator (Figma 46). */
  bottom?: number;
  /** "© OpenStreetMap contributors" just above the sheet (Figma `Map Attribution`, 8pt above it at x 16), for the map it covers. */
  credit?: boolean;
  style?: StyleProp<ViewStyle>;
};

/**
 * Figma's map sheet: `bg/surface` with r28 top corners and `Shadow/Sheet`, 20pt sides and 16pt gaps, hugging its content at the bottom
 * of the screen, with the map's credit riding 8pt above it.
 */
export function MapSheet({ children, grabber = true, top = 10, bottom, credit = true, style }: SheetProps) {
  const { colors, effects } = useTheme();
  const insets = useSafeAreaInsets();
  return (
    <View style={[styles.sheet, { backgroundColor: colors.bg.surface, paddingTop: top, paddingBottom: bottom ?? insets.bottom + 12 }, effects.shadowSheet, style]}>
      {credit ? (
        <View pointerEvents="none" style={styles.credit}>
          <MapAttribution />
        </View>
      ) : null}
      {grabber ? <SheetGrabber /> : null}
      {children}
    </View>
  );
}

/** Where the bars over a map start: Figma's y 58, the status bar's 54 + 4 (12 on the web, with no status bar). */
export function useOverMapTop() {
  const insets = useSafeAreaInsets();
  return Math.max(insets.top - 4, 12);
}

/** Elena's 44pt photo with its 2pt `bg/surface` ring, lifted. */
export function DriverPhoto() {
  const { colors, effects } = useTheme();
  return (
    <View style={[styles.photoRing, { borderColor: colors.bg.surface }, effects.lift]}>
      <Image source={images.avatarElena} style={styles.photo} contentFit="cover" accessibilityLabel="Elena" />
    </View>
  );
}

/**
 * The status pill (lifted, 45pt): an 8pt dot and Label/M, Offline in `icon/tertiary`, Online in `bg/brand-solid`, or the `pause` glyph and
 * "On a break". Online and On a break answer a tap (take a break, end it).
 */
export function StatusPill({ status, onPress }: { status: ShiftStatus; onPress?: () => void }) {
  const { colors, effects } = useTheme();
  const body = (
    <>
      {status === 'break' ? (
        <Icon name="pause" size={16} color={colors.icon.primary} />
      ) : (
        <View style={[styles.dot, { backgroundColor: status === 'online' ? colors.bg.brandSolid : colors.icon.tertiary }]} />
      )}
      <Txt variant="labelM">{drive.status[status]}</Txt>
    </>
  );
  const pill = [styles.pill, styles.status, { backgroundColor: colors.bg.elevated, borderColor: colors.border.default }, effects.lift];
  if (!onPress) return <View style={pill}>{body}</View>;
  return (
    <Pressable
      onPress={withHaptic(onPress)}
      accessibilityRole="button"
      accessibilityLabel={drive.status[status]}
      accessibilityHint={status === 'break' ? drive.resumeHint : drive.breakHint}
      hitSlop={4}
      style={({ pressed }) => [pill, pressed && styles.pressed]}
    >
      {body}
    </Pressable>
  );
}

/**
 * The bar over the map (Figma y 58): Elena's photo, today's earnings centred in a lifted pill ("$184.00" Title/S + "today" Body/M; left
 * out with `earned={null}`, as on New request) and the status pill on the right. Figma's wider "On a break" pill runs 13pt into the
 * centred earnings pill; here the earnings pill moves left just enough to keep 8pt clear of it.
 */
export function DriveTopBar({ status, earned, onStatus }: { status: ShiftStatus; earned: number | null; onStatus?: () => void }) {
  const { colors, effects } = useTheme();
  const top = useOverMapTop();
  const [w, setW] = useState({ bar: 0, pill: 0, status: 0 });
  const measure = (key: keyof typeof w) => (e: LayoutChangeEvent) => {
    const width = e.nativeEvent.layout.width;
    setW((m) => (m[key] === width ? m : { ...m, [key]: width }));
  };
  const clash = w.bar && w.pill && w.status ? Math.max(0, (w.bar + w.pill) / 2 + 8 - (w.bar - w.status)) : 0;
  return (
    <View pointerEvents="box-none" style={[styles.topBar, { top }]} onLayout={measure('bar')}>
      {/* Figma centres the earnings pill on the screen, between the photo and the status pill. */}
      {earned !== null ? (
        <View pointerEvents="box-none" style={styles.centre}>
          <View
            onLayout={measure('pill')}
            style={[styles.pill, { backgroundColor: colors.bg.elevated, borderColor: colors.border.default }, effects.lift, clash ? { transform: [{ translateX: -clash }] } : null]}
          >
            <Txt variant="titleS">{usd(earned)}</Txt>
            <Txt variant="bodyM" tone="secondary">
              {drive.today}
            </Txt>
          </View>
        </View>
      ) : null}
      <DriverPhoto />
      <View onLayout={measure('status')}>
        <StatusPill status={status} onPress={onStatus} />
      </View>
    </View>
  );
}

/** The kicker (`text/brand`, or `text/secondary` on Break) over the Title/L title and the Body/M body, 4 apart. */
export function SheetText({ kicker, kickerTone = 'brand', title, body }: { kicker?: string; kickerTone?: 'brand' | 'secondary'; title: string; body?: string }) {
  return (
    <View style={styles.text}>
      {kicker ? (
        <Txt variant="kicker" tone={kickerTone}>
          {kicker}
        </Txt>
      ) : null}
      <Txt variant="titleL">{title}</Txt>
      {body ? (
        <Txt variant="bodyM" tone="secondary">
          {body}
        </Txt>
      ) : null}
    </View>
  );
}

/** Three figures side by side (Title/S over a Body/S label, equal columns 12 apart): Today · Trips · Online, or Trip time · Distance · Fare. */
export function StatRow({ items }: { items: readonly { value: string; label: string }[] }) {
  return (
    <View style={styles.stats}>
      {items.map((s) => (
        <View key={s.label} style={styles.stat} accessible accessibilityLabel={`${s.label}: ${s.value}`}>
          <Txt variant="titleS">{s.value}</Txt>
          <Txt variant="bodyS" tone="secondary">
            {s.label}
          </Txt>
        </View>
      ))}
    </View>
  );
}

/** The Ask Beckon line: `sparkle` Fill in `icon/brand` and Body/M, 8 apart. */
export function AiLine({ children }: { children: string }) {
  const { colors } = useTheme();
  return (
    <View style={styles.aiLine}>
      <Icon name="sparkle-fill" size={18} color={colors.icon.brand} />
      <Txt variant="bodyM" style={styles.flex}>
        {children}
      </Txt>
    </View>
  );
}

const statItems = (today: ShiftToday) => [
  { value: usd(today.total), label: drive.stats.today },
  { value: String(today.trips), label: drive.stats.trips },
  { value: today.online, label: drive.stats.online },
];

/**
 * 06 Go online: "You’re offline" (Title/L) over "9 trips · 5 h 12 m online today" (Body/M) with the lifted `sliders-horizontal` button,
 * the Ask Beckon line "Busy on Capitol Hill: pickups about 3 min away." and the Apple Blue Go online.
 */
export function GoOnlineSheet({ today, onGoOnline, onFilters }: { today: ShiftToday; onGoOnline: () => void; onFilters?: () => void }) {
  return (
    <MapSheet bottom={DRIVE_SHEET_BOTTOM}>
      <View style={styles.titleRow}>
        <View style={styles.titles}>
          <Txt variant="titleL">{drive.offline.title}</Txt>
          <Txt variant="bodyM" tone="secondary">
            {drive.offline.detail(today.trips, today.online)}
          </Txt>
        </View>
        <IconButton icon="sliders-horizontal" accessibilityLabel={drive.offline.filters} onPress={onFilters} />
      </View>
      <AiLine>{drive.offline.line}</AiLine>
      <GoOnlineButton online={false} onPress={onGoOnline} />
    </MapSheet>
  );
}

/**
 * 07 Online, waiting: "BUSY NEAR YOU" (Kicker, `text/brand`), "Finding your next ride" and its line, today's three figures and the lifted
 * Go offline. While Elena waits in the SEA queue after the trip (`queue`, no Figma frame) the copy is the queue's.
 */
export function OnlineSheet({ today, queue, onGoOffline }: { today: ShiftToday; queue?: boolean; onGoOffline: () => void }) {
  const copy = queue ? drive.queue : drive.online;
  return (
    <MapSheet bottom={DRIVE_SHEET_BOTTOM}>
      <SheetText kicker={copy.kicker} title={copy.title} body={copy.body} />
      <StatRow items={statItems(today)} />
      <GoOnlineButton online onPress={onGoOffline} />
    </MapSheet>
  );
}

/**
 * 08 Break: "REQUESTS PAUSED · BREAK SINCE 3:30 PM" (Kicker, `text/secondary`), "24" (Number/L) and "min left" (Title/S `text/secondary`) on
 * one baseline, the line, the Progress Bar at 50%, today's figures (online time frozen at 5 h 12 m) and Go online now.
 */
export function BreakSheet({ today, onGoOnline }: { today: ShiftToday; onGoOnline: () => void }) {
  return (
    <MapSheet bottom={DRIVE_SHEET_BOTTOM}>
      <View style={styles.text}>
        <Txt variant="kicker" tone="secondary">
          {drive.break.kicker}
        </Txt>
        <View style={styles.countdown}>
          <Txt variant="numberL">{drive.break.minutes}</Txt>
          <Txt variant="titleS" tone="secondary">
            {drive.break.unit}
          </Txt>
        </View>
        <Txt variant="bodyM" tone="secondary">
          {drive.break.body}
        </Txt>
      </View>
      <ProgressBar progress={drive.break.progress} />
      <StatRow items={statItems(today)} />
      <GoOnlineButton online={false} label={drive.break.button} onPress={onGoOnline} />
    </MapSheet>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  pressed: { opacity: 0.75 },
  map: { position: 'absolute', left: 0, top: DRIVE_MAP_TOP },
  puck: { borderWidth: 3, alignItems: 'center', justifyContent: 'center' },
  rings: { width: 104, height: 104, alignItems: 'center', justifyContent: 'center' },
  ring104: { position: 'absolute', width: 104, height: 104, borderRadius: 52, borderWidth: 1.5 },
  ring68: { position: 'absolute', width: 68, height: 68, borderRadius: 34, borderWidth: 1.5 },
  sheet: { position: 'absolute', left: 0, right: 0, bottom: 0, borderTopLeftRadius: 28, borderTopRightRadius: 28, paddingHorizontal: 20, gap: 16 },
  credit: { position: 'absolute', left: 16, top: -20 },
  topBar: { position: 'absolute', left: 20, right: 20, height: 45, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  centre: { position: 'absolute', left: 0, right: 0, top: 0, bottom: 0, alignItems: 'center', justifyContent: 'center' },
  photoRing: { width: 44, height: 44, borderRadius: 22, borderWidth: 2, overflow: 'hidden' },
  photo: { width: 40, height: 40, borderRadius: 20 },
  pill: { height: 45, borderRadius: 22, borderWidth: 0.5, paddingHorizontal: 16, flexDirection: 'row', alignItems: 'center', gap: 6 },
  status: { paddingLeft: 14, gap: 8 },
  dot: { width: 8, height: 8, borderRadius: 4 },
  titleRow: { height: 56, flexDirection: 'row', alignItems: 'center', gap: 12 },
  titles: { flex: 1, gap: 4 },
  text: { gap: 4 },
  countdown: { flexDirection: 'row', alignItems: 'baseline', gap: 8 },
  aiLine: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  stats: { flexDirection: 'row', gap: 12 },
  stat: { flex: 1, gap: 2 },
});
