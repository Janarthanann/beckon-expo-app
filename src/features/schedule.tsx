import { useState, type ReactNode } from 'react';
import { Pressable, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import { useNavigation, useRoute, useRouter, type Href } from 'expo-router';
import { useNavigationState } from 'expo-router/react-navigation';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Circle, Rect } from 'react-native-svg';
import {
  Avatar,
  Button,
  Chip,
  Icon,
  IconButton,
  MapAttribution,
  MapMarker,
  MapPin,
  NavBar,
  osm,
  OsmMap,
  SafetyButton,
  ScheduledRideCard,
  Screen,
  Txt,
  useMapTopClear,
  type IconName,
} from '@/components';
import { images, type ImageKey } from '@/data/images';
import { calendar, listCopy, rideWhen, scheduledRides, scheduleHref, shareCopy, shareMap, type ScheduledRideId } from '@/data/schedule';
import { places } from '@/data/story';
import { haptics, withHaptic } from '@/motion/haptics';
import { useSchedule } from '@/store/useSchedule';
import { useTheme } from '@/theme/ThemeProvider';

/**
 * Schedule & share's shared pieces (Figma page 2:14): how its screens leave the flow, the November calendar and the time chips, the
 * people rows, the return trip's mini map, the 4:28 map behind the share sheet, and the Scheduled rides list.
 */

/** A no-op press for rows and buttons whose screen isn't designed: it only answers the tap (a light haptic). */
export const tapOnly = () => haptics.tap();

// ——— Leaving the flow ——————————————————————————————————————————————————————————————————————————————————————————————————————————

/** The flow's screens that sit on top of the Scheduled rides list while a ride is booked, changed or cancelled. */
const FLOW = new Set(['schedule/index', 'schedule/return', 'schedule/confirmed', 'schedule/change', 'schedule/cancel']);

/** This screen's place in its stack: the stack's routes and this one's index. Call the function it returns in handlers, not in render. */
function useStackPosition() {
  const navigation = useNavigation();
  const route = useRoute();
  return () => {
    const routes = navigation.getState()?.routes ?? [];
    return { routes, index: routes.findIndex((r) => r.key === route.key) };
  };
}

/**
 * Whether a sheet or alert must draw the screen Figma shows behind it: true when it wasn't opened from that screen's flow (the routes
 * whose names start with `from`, e.g. `trip` for Your ride), as when it's opened by link. Read once, when the screen opens, through
 * React Navigation's state hook (`navigation.getState()` is for handlers, not render).
 */
export function useDrawsBackdrop(from: string) {
  const route = useRoute();
  // The route under this one in its stack (null when it's the first).
  const below = useNavigationState((s) => {
    const index = s?.routes.findIndex((r) => r.key === route.key) ?? -1;
    return index > 0 ? s.routes[index - 1].name : null;
  });
  const [draws] = useState(() => below === null || !below.startsWith(from));
  return draws;
}

/**
 * Back to the Scheduled rides list once a ride is booked or cancelled: pops to the list if it's in the stack, otherwise closes the flow's
 * screens on top and opens the list.
 */
export function useToList() {
  const router = useRouter();
  const position = useStackPosition();
  return (href: Href = scheduleHref.list) => {
    const { routes, index } = position();
    for (let j = index - 1; j >= 0; j--) {
      if (routes[j].name === 'schedule/list') return router.dismiss(index - j);
      if (!FLOW.has(routes[j].name)) {
        router.dismiss(index - j);
        return router.push(href);
      }
    }
    router.replace(href);
  };
}

/** Closes the booking (Reserve confirmed's ×): back past Schedule a ride to wherever it was opened from. */
export function useCloseFlow() {
  const router = useRouter();
  const position = useStackPosition();
  return () => {
    const { routes, index } = position();
    let j = index - 1;
    while (j > 0 && FLOW.has(routes[j].name)) j--;
    router.dismiss(Math.max(1, index - Math.max(j, 0)));
  };
}

// ——— The calendar and the time chips —————————————————————————————————————————————————————————————————————————————————————————————

/** Figma `Calendar Day` 32:217 (44 × 40, a 36pt circle, Label/L): Default, Muted (before today), Today (a 1.5pt `border/brand` ring) or Selected. */
function CalendarDay({ day, selected, onPress }: { day: number; selected: boolean; onPress: () => void }) {
  const { colors } = useTheme();
  const muted = day < calendar.today;
  const today = day === calendar.today && !selected;
  return (
    <Pressable
      onPress={withHaptic(onPress, 'tick')}
      disabled={muted}
      accessibilityRole="button"
      aria-selected={selected}
      aria-disabled={muted}
      accessibilityLabel={`November ${day}${day === calendar.today ? ', today' : ''}`}
      style={styles.cell}
    >
      <View style={[styles.day, selected && { backgroundColor: colors.bg.brandSolid }, today && { borderWidth: 1.5, borderColor: colors.border.brand }]}>
        <Txt variant="labelL" tone={selected ? 'onBrand' : muted ? 'tertiary' : today ? 'brand' : 'primary'}>
          {String(day)}
        </Txt>
      </View>
    </Pressable>
  );
}

/**
 * Schedule a ride's calendar (Figma "Calendar": `bg/surface`, r24, hairline, 12 / 16 / 16 padding, 10 gaps): "November 2026" (Title/XS)
 * with the plain month arrows, the weekday initials (Label/S `text/tertiary`) and the weeks of Calendar Days. Today (Nov 20) and later
 * are choosable.
 */
export function MonthCalendar({ selected, onSelect }: { selected: number; onSelect: (day: number) => void }) {
  const { colors } = useTheme();
  const cells: (number | null)[] = [...Array<null>(calendar.firstWeekday).fill(null), ...Array.from({ length: calendar.days }, (_, i) => i + 1)];
  while (cells.length % 7) cells.push(null);
  const weeks = Array.from({ length: cells.length / 7 }, (_, w) => cells.slice(w * 7, w * 7 + 7));
  return (
    <View style={[styles.calendar, { backgroundColor: colors.bg.surface, borderColor: colors.border.default }]}>
      <View style={styles.month}>
        <Txt variant="titleXS" style={styles.flex}>
          {calendar.month}
        </Txt>
        <IconButton icon="caret-left" variant="plain" size="small" accessibilityLabel="Previous month" onPress={tapOnly} />
        <IconButton icon="caret-right" variant="plain" size="small" accessibilityLabel="Next month" onPress={tapOnly} />
      </View>
      <View style={styles.week}>
        {calendar.weekdays.map((d, i) => (
          <View key={i} style={styles.weekday}>
            <Txt variant="labelS" tone="tertiary">
              {d}
            </Txt>
          </View>
        ))}
      </View>
      <View style={styles.weeks}>
        {weeks.map((week, w) => (
          <View key={w} style={styles.week}>
            {week.map((d, i) => (d ? <CalendarDay key={d} day={d} selected={d === selected} onPress={() => onSelect(d)} /> : <View key={`e${i}`} style={styles.cell} />))}
          </View>
        ))}
      </View>
    </View>
  );
}

/** The pickup-time chips (Large Chips, 8 apart; the chosen one inverse). */
export function TimeChips({ times, selected, onSelect }: { times: readonly string[]; selected: string; onSelect: (time: string) => void }) {
  return (
    <View style={styles.chips} accessibilityRole="radiogroup">
      {times.map((t) => (
        <Chip key={t} label={t} size="large" tone={t === selected ? 'selected' : 'neutral'} onPress={withHaptic(() => onSelect(t), 'tick')} />
      ))}
    </View>
  );
}

// ——— People rows ——————————————————————————————————————————————————————————————————————————————————————————————————————————————————

/** The 40pt round icon tile of "Someone else", "Add a contact" and "Live trip link": `bg/elevated` with the hairline, an 18pt glyph. */
export function IconCircle({ icon }: { icon: IconName }) {
  const { colors } = useTheme();
  return (
    <View style={[styles.circle, { backgroundColor: colors.bg.elevated, borderColor: colors.border.default }]}>
      <Icon name={icon} size={18} color={colors.icon.primary} />
    </View>
  );
}

type PersonRowProps = {
  /** A 40pt photo avatar (Maya, Jordan), or an icon circle. */
  photo?: ImageKey;
  icon?: IconName;
  title: string;
  subtitle?: string;
  /** "Add a contact" and "Invite a family member" are `text/brand`. */
  titleTone?: 'primary' | 'brand';
  /** A chevron (18pt `icon/tertiary`), or any control (a Radio, a Checkbox, a copy button). */
  trailing?: 'chevron' | ReactNode;
  /** A 0.5pt `border/default` line under the row, from the text (68) to the card's edge. */
  divider?: boolean;
  onPress?: () => void;
  /** A selectable row is a radio or a checkbox for VoiceOver. */
  role?: 'radio' | 'checkbox';
  checked?: boolean;
  style?: StyleProp<ViewStyle>;
};

/**
 * The people rows of Who's riding, Share trip status, Trusted contacts and Family profile (Figma: 64pt, 12 / 16 padding, 12 gaps): the
 * avatar or icon circle, the name (Label/L) over the detail (Meta/S `text/secondary`), and a radio, checkbox or chevron.
 */
export function PersonRow({ photo, icon, title, subtitle, titleTone = 'primary', trailing, divider, onPress, role, checked, style }: PersonRowProps) {
  const { colors } = useTheme();
  const body = (
    <>
      {photo ? <Avatar photo={images[photo]} /> : icon ? <IconCircle icon={icon} /> : null}
      <View style={styles.text}>
        <Txt variant="labelL" tone={titleTone} numberOfLines={1}>
          {title}
        </Txt>
        {subtitle ? (
          <Txt variant="metaS" tone="secondary" numberOfLines={1}>
            {subtitle}
          </Txt>
        ) : null}
      </View>
      {trailing === 'chevron' ? <Icon name="caret-right" size={18} color={colors.icon.tertiary} /> : trailing}
      {divider ? <View style={[styles.divider, { backgroundColor: colors.border.default }]} /> : null}
    </>
  );
  if (!onPress) return <View style={[styles.person, style]}>{body}</View>;
  return (
    <Pressable
      onPress={withHaptic(onPress, role ? 'tick' : 'tap')}
      accessibilityRole={role ?? 'button'}
      aria-checked={role ? !!checked : undefined}
      accessibilityLabel={subtitle ? `${title}, ${subtitle}` : title}
      style={({ pressed }) => [styles.person, style, pressed && styles.pressed]}
    >
      {body}
    </Pressable>
  );
}

// ——— Maps ————————————————————————————————————————————————————————————————————————————————————————————————————————————————————————

/**
 * Return trip's map (Figma: Map · Capitol Hill → SEA · mini, 140 × 264, with its route in full): this time the pickup is SEA (the 10pt
 * ink dot, bottom) and the drop-off home (the 10pt ink square, top), each with a 2pt `bg/surface` ring.
 */
export function ReturnMiniMap() {
  const { colors } = useTheme();
  const { sea, pickup: home } = osm.mini.places;
  return (
    <OsmMap
      area="mini"
      route={{ id: 'mini', points: false, progress: 'full' }}
      overlay={
        <>
          <Circle cx={sea[0]} cy={sea[1]} r={6} fill={colors.bg.inverse} stroke={colors.bg.surface} strokeWidth={2} />
          <Rect x={home[0] - 6} y={home[1] - 6} width={12} height={12} rx={3.5} fill={colors.bg.inverse} stroke={colors.bg.surface} strokeWidth={2} />
        </>
      }
    />
  );
}

/**
 * What Figma draws behind the share sheet (05, 4:28): Map · Capitol Hill at y −80 with the pickup pin at 11th Ave & E Pine St and Elena's
 * car just past the corner, the lifted back button and the Safety shield, and the map credit 10pt above the sheet. Drawn when the sheet
 * isn't opened from Your ride (by link, say); over Your ride, the sheet shows that screen instead.
 */
export function ShareBackdrop({ sheetTop }: { sheetTop: number }) {
  const insets = useSafeAreaInsets();
  const clear = useMapTopClear();
  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill}>
      <OsmMap area="capitolHill" attribution={false} clearTop={clear > 0 ? clear - shareMap.top : undefined} style={[styles.map, { top: shareMap.top }]}>
        <MapMarker at={osm.capitolHill.places.pickup} anchor="bottom">
          <MapPin kind="pickup" place={places.pickup.name} />
        </MapMarker>
        <MapMarker at={shareMap.car}>
          <MapPin kind="car" heading={shareMap.heading} />
        </MapMarker>
      </OsmMap>
      <View style={[styles.mapButtons, { top: insets.top + 8 }]}>
        <IconButton icon="caret-left" accessibilityLabel={shareCopy.back} />
        <SafetyButton />
      </View>
      <View style={[styles.credit, { bottom: sheetTop + 10 }]}>
        <MapAttribution />
      </View>
    </View>
  );
}

// ——— Scheduled rides ———————————————————————————————————————————————————————————————————————————————————————————————————————————————

type ListProps = {
  /** The rides to list, in order (cancelled ones drop out). */
  ids: ScheduledRideId[];
  onChange?: (id: ScheduledRideId) => void;
  onCancel?: (id: ScheduledRideId) => void;
  onSchedule?: () => void;
};

/**
 * Schedule & share 02 Scheduled rides (12:44): the intro, a Scheduled Ride Card per ride (Change · Cancel ride) and the footnote, with
 * "Schedule a ride" (Primary, `calendar-plus`) 14pt above the home indicator. Also drawn under the cancel alert (11) opened by link.
 */
export function ScheduledRidesView({ ids, onChange, onCancel, onSchedule }: ListProps) {
  const rides = useSchedule((s) => s.rides);
  const cancelled = useSchedule((s) => s.cancelled);
  const shown = ids.filter((id) => !cancelled[id]);
  return (
    <Screen
      header={<NavBar title={listCopy.title} />}
      topGap={16}
      gap={16}
      footerBottom={14}
      footer={<Button label={listCopy.action} leadingIcon="calendar-plus" block onPress={onSchedule ? withHaptic(onSchedule) : undefined} />}
    >
      <Txt variant="bodyM" tone="secondary">
        {listCopy.intro(shown.length)}
      </Txt>
      {shown.map((id) => {
        const ride = scheduledRides[id];
        const at = rides[id];
        return (
          <ScheduledRideCard
            key={id}
            kicker={ride.kicker}
            when={rideWhen(at.day, at.time)}
            pickup={ride.pickup}
            destination={ride.destination}
            details={`${ride.rideType} · ${ride.price}`}
            onChange={onChange ? withHaptic(() => onChange(id)) : undefined}
            onCancel={onCancel ? withHaptic(() => onCancel(id)) : undefined}
          />
        );
      })}
      {shown.length ? (
        <Txt variant="metaS" tone="tertiary">
          {listCopy.footnote}
        </Txt>
      ) : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  pressed: { opacity: 0.6 },
  calendar: { borderRadius: 24, borderWidth: 0.5, paddingTop: 12, paddingHorizontal: 16, paddingBottom: 16, gap: 10 },
  month: { height: 36, flexDirection: 'row', alignItems: 'center', gap: 4 },
  weeks: { gap: 4 },
  week: { flexDirection: 'row', justifyContent: 'space-between' },
  weekday: { width: 44, height: 16, alignItems: 'center', justifyContent: 'center' },
  cell: { width: 44, height: 40, alignItems: 'center', justifyContent: 'center' },
  day: { width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center' },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  circle: { width: 40, height: 40, borderRadius: 20, borderWidth: 0.5, alignItems: 'center', justifyContent: 'center' },
  person: { minHeight: 64, paddingVertical: 12, paddingHorizontal: 16, flexDirection: 'row', alignItems: 'center', gap: 12 },
  text: { flex: 1, gap: 2 },
  divider: { position: 'absolute', left: 68, right: 0, bottom: 0, height: 0.5 },
  map: { position: 'absolute', left: 0 },
  mapButtons: { position: 'absolute', left: 20, right: 20, flexDirection: 'row', justifyContent: 'space-between' },
  credit: { position: 'absolute', left: 16 },
});
