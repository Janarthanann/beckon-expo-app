import { Pressable, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import { withHaptic } from '@/motion/haptics';
import { useTheme } from '@/theme/ThemeProvider';
import { Button } from './Button';
import { Chip } from './Chip';
import { Icon } from './Icon';
import { Txt } from './Txt';

/** Figma section "Beckon · Activity" 20069:657: the Trip Row and the Scheduled Ride Card. */

export type TripRowState = 'upcoming' | 'completed' | 'cancelled';

const STATUS: Record<TripRowState, { label: string; tone: 'selected' | 'neutral' | 'danger' }> = {
  upcoming: { label: 'Upcoming', tone: 'selected' },
  completed: { label: 'Completed', tone: 'neutral' },
  cancelled: { label: 'Cancelled', tone: 'danger' },
};

type TripRowProps = {
  /** Figma `State`: Upcoming (inverse chip), Completed (neutral chip) or Cancelled (danger chip, the car in `icon/tertiary`). */
  state: TripRowState;
  /** "Sun, Nov 29 · 3:15 PM" (Label/L) */
  when: string;
  /** "SEA Arrivals → Home · Comfort" (Meta/S, up to two lines) */
  route: string;
  /** "est. $48.60", "$21.40", "No charge" (Label/M) */
  price: string;
  /** Override the status chip's label ("Split"). */
  status?: string;
  /** Show the status chip (the default). Figma hides it on a plain completed row (Activity 01: today, Tue, Wed). */
  showStatus?: boolean;
  /** Figma `Side padding`: 16 (stacked straight in a card; the default) or 0 (in a card with its own 16pt padding). */
  sidePadding?: 0 | 16;
  /** Figma `Divider`: from the text to the right edge (turn it off on the last row). */
  divider?: boolean;
  onPress?: () => void;
};

/**
 * Figma `Trip Row` 20069:703 (State × Side padding; `Divider`): a 44pt `bg/tile` tile with `car-profile` (22), the time (Label/L) over
 * the route (Meta/S), and on the right the price (Label/M) over a Small status chip, 12 apart, on `bg/surface`.
 */
export function TripRow({ state, when, route, price, status, showStatus = true, sidePadding = 16, divider = true, onPress }: TripRowProps) {
  const { colors } = useTheme();
  const s = STATUS[state];
  const body = (
    <>
      <View style={[styles.tile, { backgroundColor: colors.bg.tile, borderColor: colors.border.default }]}>
        <Icon name="car-profile" size={22} color={state === 'cancelled' ? colors.icon.tertiary : colors.icon.primary} />
      </View>
      <View style={styles.text}>
        <Txt variant="labelL" numberOfLines={1}>
          {when}
        </Txt>
        <Txt variant="metaS" tone="secondary" numberOfLines={2}>
          {route}
        </Txt>
      </View>
      <View style={styles.trailing}>
        <Txt variant="labelM" tone={state === 'cancelled' ? 'tertiary' : 'primary'}>
          {price}
        </Txt>
        {showStatus ? <Chip label={status ?? s.label} tone={s.tone} style={styles.chip} /> : null}
      </View>
      {divider ? <View style={[styles.divider, { left: 56 + sidePadding, backgroundColor: colors.border.default }]} /> : null}
    </>
  );
  const row = [styles.row, { paddingHorizontal: sidePadding, backgroundColor: colors.bg.surface }];
  if (!onPress) return <View style={row}>{body}</View>;
  return (
    <Pressable onPress={withHaptic(onPress)} accessibilityRole="button" accessibilityLabel={`${when}, ${route}, ${price}${showStatus ? `, ${status ?? s.label}` : ''}`} style={({ pressed }) => [row, pressed && styles.pressed]}>
      {body}
    </Pressable>
  );
}

type ScheduledRideProps = {
  /** Figma `Kicker`: "SCHEDULED" */
  kicker?: string;
  /** Figma `When`: "Mon, Nov 30 · 8:40 AM" (Title/M) */
  when: string;
  /** Figma `Pickup`: "Home · 1123 E Pine St" */
  pickup: string;
  /** Figma `Destination`: "Work · 400 Westlake Ave N" */
  destination: string;
  /** Figma `Details`: "Standard · est. $16.85" */
  details: string;
  onChange?: () => void;
  onCancel?: () => void;
  /** The Change / Cancel ride row (on by default); Ask Beckon 06 hides it while the ride is only offered ("Your usual"). */
  actions?: boolean;
  style?: StyleProp<ViewStyle>;
};

/**
 * Figma `Scheduled Ride Card` 20069:721: `bg/surface` (r20, hairline, 16pt padding, 12 gaps): the Kicker, the time (Title/M), the pickup
 * (a 10pt ring) and destination (a 10pt square) in Meta/M, `car-profile` (16) with "Standard · est. $16.85" (Meta/S), and two Secondary
 * Small buttons sharing the row, "Change" and "Cancel ride".
 */
export function ScheduledRideCard({ kicker = 'SCHEDULED', when, pickup, destination, details, onChange, onCancel, actions = true, style }: ScheduledRideProps) {
  const { colors } = useTheme();
  return (
    <View style={[styles.card, { backgroundColor: colors.bg.surface, borderColor: colors.border.default }, style]}>
      <Txt variant="kicker" tone="secondary">
        {kicker}
      </Txt>
      <Txt variant="titleM">{when}</Txt>
      <View style={styles.stops}>
        <View style={styles.stop}>
          <View style={styles.marker}>
            <View style={[styles.ring, { borderColor: colors.icon.primary, backgroundColor: colors.bg.surface }]} />
          </View>
          <Txt variant="metaM" numberOfLines={1} style={styles.flex}>
            {pickup}
          </Txt>
        </View>
        <View style={styles.stop}>
          <View style={styles.marker}>
            <View style={[styles.square, { backgroundColor: colors.bg.inverse }]} />
          </View>
          <Txt variant="metaM" numberOfLines={1} style={styles.flex}>
            {destination}
          </Txt>
        </View>
      </View>
      <View style={styles.details}>
        <Icon name="car-profile" size={16} color={colors.icon.secondary} />
        <Txt variant="metaS" tone="secondary">
          {details}
        </Txt>
      </View>
      {actions ? (
        <View style={styles.actions}>
          <Button label="Change" variant="secondary" size="small" onPress={onChange} style={styles.flex} />
          <Button label="Cancel ride" variant="secondary" size="small" onPress={onCancel} style={styles.flex} />
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  pressed: { opacity: 0.6 },
  flex: { flex: 1 },
  row: { minHeight: 68, paddingVertical: 12, flexDirection: 'row', alignItems: 'center', gap: 12 },
  tile: { width: 44, height: 44, borderRadius: 12, borderWidth: 0.5, alignItems: 'center', justifyContent: 'center' },
  text: { flex: 1, gap: 2 },
  trailing: { alignItems: 'flex-end', gap: 4 },
  chip: { alignSelf: 'flex-end' },
  divider: { position: 'absolute', right: 0, bottom: 0, height: 0.5 },
  card: { borderRadius: 20, borderWidth: 0.5, padding: 16, gap: 12 },
  stops: { gap: 6 },
  stop: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  marker: { width: 14, height: 14, alignItems: 'center', justifyContent: 'center' },
  ring: { width: 10, height: 10, borderRadius: 5, borderWidth: 2.5 },
  square: { width: 10, height: 10, borderRadius: 2 },
  details: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  actions: { flexDirection: 'row', gap: 10 },
});
