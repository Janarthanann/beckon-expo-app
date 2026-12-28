import { useEffect, type ReactNode } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withSequence, withTiming } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Avatar, Icon, IconButton, OsmMap, Txt, useMapTopClear, type IconName, type MapArea, type MapRouteProp } from '@/components';
import { rider, type NavStep } from '@/data/driving';
import { images } from '@/data/images';
import { useOverMapTop } from '@/features/drive';
import { withHaptic } from '@/motion/haptics';
import { useReduceMotion } from '@/motion/timing';
import { useShift, type TripStep } from '@/store/useShift';
import { useTheme } from '@/theme/ThemeProvider';

/**
 * Driver · Driving's pieces (Figma page 18054:25): the map each step sits on, the turn-by-turn banner, the rider row (Maya), the PIN
 * cells and the PIN pad. The sheets, Elena's disc and the figures are the Drive tab's (`features/drive.tsx`).
 */

/** Each Driving screen marks where the trip is when it opens (and that Elena is online: she's on a trip). */
export function useTripStep(step: TripStep) {
  useEffect(() => {
    const shift = useShift.getState();
    if (shift.status !== 'online') shift.goOnline();
    // A finished trip stays finished (Rate, Chat): only the steps before it move the trip.
    if (!shift.tripDone || step === 'complete') shift.setStep(step);
  }, [step]);
}

type TripMapProps = {
  area: MapArea;
  /** Labels Figma's route overlay covers (it sits over the map's labels): leave them out. */
  hideLabels?: string[];
  /** Where Figma puts the map's top (−160 on New request, −77 To pickup, −85 Arrived, 0 on the airport maps). */
  top?: number;
  route?: MapRouteProp;
  /** Tapping the map moves the trip on (On trip, Departures lane: they have no button). */
  onPress?: () => void;
  pressHint?: string;
  children?: ReactNode;
};

/**
 * A Driving screen's map: the Figma map at its offset, its own credit off (the sheet carries "© OpenStreetMap contributors"), and no
 * label among the status-bar icons. Pins and Elena's disc go in as `MapMarker`s.
 */
export function TripMap({ area, top = 0, route, hideLabels, onPress, pressHint, children }: TripMapProps) {
  const clear = useMapTopClear();
  const map = (
    <OsmMap area={area} route={route} hideLabels={hideLabels} attribution={false} clearTop={clear > 0 ? clear - top : undefined} style={[styles.map, { top }]}>
      {children}
    </OsmMap>
  );
  if (!onPress) return <View style={StyleSheet.absoluteFill}>{map}</View>;
  return (
    <Pressable style={StyleSheet.absoluteFill} onPress={withHaptic(onPress)} accessibilityRole="button" accessibilityLabel="Map" accessibilityHint={pressHint}>
      {map}
    </Pressable>
  );
}

/** The Navigation banner's height (Figma 84) and its top (Figma y 62: 4pt under the device's status bar). */
const BANNER_HEIGHT = 84;
const useBannerTop = () => useOverMapTop() + 4;

/**
 * Figma's "Navigation banner" (y 62): the next turn on an ink card (`bg/inverse`, r22, `Shadow/Card`; 16 / 20 / 16 / 18, 14 gap): the
 * 28pt arrow, the distance (Title/M) over the instruction (Body/M), all `on-inverse`. Pressable where the screen has no button: it drives
 * on to the next step.
 */
export function NavBanner({ step, onPress, hint }: { step: NavStep; onPress?: () => void; hint?: string }) {
  const { colors, effects } = useTheme();
  const top = useBannerTop();
  const body = (
    <>
      <Icon name={step.icon} size={28} color={colors.icon.onInverse} />
      <View style={styles.bannerText}>
        <Txt variant="titleM" tone="onInverse">
          {step.distance}
        </Txt>
        <Txt variant="bodyM" tone="onInverse" numberOfLines={1}>
          {step.turn}
        </Txt>
      </View>
    </>
  );
  const style = [styles.banner, { top, backgroundColor: colors.bg.inverse }, effects.lift];
  if (!onPress) {
    return (
      <View style={style} accessible accessibilityLabel={`${step.distance}. ${step.turn}`}>
        {body}
      </View>
    );
  }
  return (
    <Pressable
      onPress={withHaptic(onPress)}
      accessibilityRole="button"
      accessibilityLabel={`${step.distance}. ${step.turn}`}
      accessibilityHint={hint}
      style={({ pressed }) => [style, pressed && styles.pressed]}
    >
      {body}
    </Pressable>
  );
}

/**
 * The trip's close when it opens from the driver Live Activity (Driver extras 01 → Driving 05, `?from=live`; no Figma frame): the lifted
 * 44pt round control, 12pt under the Navigation banner and on its right edge. The trip's steps can't be swiped back, so this is the way
 * out (to Drive).
 */
export function TripClose({ onPress }: { onPress: () => void }) {
  const top = useBannerTop() + BANNER_HEIGHT + 12;
  return <IconButton icon="x" variant="lifted" size={44} accessibilityLabel="Close" onPress={withHaptic(onPress)} style={[styles.close, { top }]} />;
}

/**
 * The rider row in the Driving sheets: Maya's 40pt photo, "Maya" (Label/L) over a 12pt star and "4.9 · 2 bags · Help with bags" (Body/S),
 * and the lifted Message and Call buttons (44), 12 apart.
 */
export function RiderRow({ onMessage, onCall }: { onMessage?: () => void; onCall?: () => void }) {
  const { colors } = useTheme();
  return (
    <View style={styles.rider}>
      <Avatar size="m" photo={images.avatarMaya} />
      <View style={styles.riderText}>
        <Txt variant="labelL">{rider.name}</Txt>
        <View style={styles.riderDetail}>
          <Icon name="star-fill" size={12} color={colors.icon.primary} />
          <Txt variant="bodyS" tone="secondary" numberOfLines={1}>
            {rider.detail}
          </Txt>
        </View>
      </View>
      <IconButton icon="chat-circle-dots" accessibilityLabel={rider.message} onPress={withHaptic(onMessage ?? (() => {}))} />
      <IconButton icon="phone" accessibilityLabel={rider.call} onPress={withHaptic(onCall ?? (() => {}))} />
    </View>
  );
}

/** A note in a sheet: an 18pt glyph in `icon/secondary` and Body/S, 8 apart ("2 bags · Help with bags is on. Pop the trunk."). */
export function IconNote({ icon = 'suitcase', children }: { icon?: IconName; children: string }) {
  const { colors } = useTheme();
  return (
    <View style={styles.note}>
      <Icon name={icon} size={18} color={colors.icon.secondary} />
      <Txt variant="bodyS" tone="secondary" style={styles.flex}>
        {children}
      </Txt>
    </View>
  );
}

/**
 * 04 Enter PIN's four cells: Figma's OTP Cells at 1.35× (70 × 81, r19, 12 apart): `bg/surface` with a 1pt `border/default`, the digit in
 * Number/M; the next cell is Active (1.5pt `border/brand`). A wrong PIN shakes them.
 */
export function PinCells({ value, length = 4, shake }: { value: string; length?: number; shake: number }) {
  const { colors } = useTheme();
  const reduced = useReduceMotion();
  const x = useSharedValue(0);
  useEffect(() => {
    if (!shake || reduced) return;
    x.value = withSequence(withTiming(-10, { duration: 50 }), withTiming(10, { duration: 70 }), withTiming(-6, { duration: 60 }), withTiming(0, { duration: 60 }));
  }, [shake, reduced, x]);
  const shaking = useAnimatedStyle(() => ({ transform: [{ translateX: x.value }] }));
  const active = value.length < length ? value.length : -1;
  return (
    <Animated.View style={[styles.cells, shaking]} accessible accessibilityLabel={`PIN, ${value.length} of ${length} digits`}>
      {Array.from({ length }, (_, i) => (
        <View
          key={i}
          style={[
            styles.cell,
            { backgroundColor: colors.bg.surface },
            i === active ? { borderWidth: 1.5, borderColor: colors.border.brand } : { borderWidth: 1, borderColor: colors.border.default },
          ]}
        >
          {value[i] ? <Txt variant="numberM">{value[i]}</Txt> : null}
        </View>
      ))}
    </Animated.View>
  );
}

/** The PIN pad's height above the home indicator: 8 on top, four 50pt rows 7 apart, 14 under them and the 0.5pt hairline. */
export const PIN_PAD_HEIGHT = 8 + 4 * 50 + 3 * 7 + 14 + 0.5;

/**
 * 04 Enter PIN's pad, drawn in the screen (not the system keyboard): a `bg/canvas` panel with a hairline on top (8 / 6 padding, rows 7
 * apart), 50pt keys 6 apart on `bg/elevated` (r8): the digit in Title/M over its letters in Caption, a blank key, 0 and delete
 * (`backspace`, as on the kit's number pad; the Figma frame draws `caret-left`, which reads as Back).
 */
export function PinPad({ keys, onKey, onDelete }: { keys: readonly (readonly [string, string])[]; onKey: (digit: string) => void; onDelete: () => void }) {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const rows = [keys.slice(0, 3), keys.slice(3, 6), keys.slice(6, 9)];
  const key = (digit: string, letters: string) => (
    <Pressable
      key={digit}
      onPress={withHaptic(() => onKey(digit), 'tick')}
      accessibilityRole="button"
      accessibilityLabel={digit}
      style={({ pressed }) => [styles.key, { backgroundColor: pressed ? colors.bg.subtle : colors.bg.elevated }]}
    >
      <Txt variant="titleM">{digit}</Txt>
      {letters ? (
        <Txt variant="caption">{letters}</Txt>
      ) : null}
    </Pressable>
  );
  return (
    <View style={[styles.pad, { backgroundColor: colors.bg.canvas, borderTopColor: colors.border.default, paddingBottom: insets.bottom + 14 }]}>
      {rows.map((row, i) => (
        <View key={i} style={styles.padRow}>
          {row.map(([d, l]) => key(d, l))}
        </View>
      ))}
      <View style={styles.padRow}>
        <View style={styles.keyBlank} />
        {key('0', '')}
        <Pressable
          onPress={withHaptic(onDelete, 'tick')}
          accessibilityRole="button"
          accessibilityLabel="Delete"
          style={({ pressed }) => [styles.key, pressed && { backgroundColor: colors.bg.subtle }]}
        >
          <Icon name="backspace" size={22} color={colors.icon.primary} />
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  pressed: { opacity: 0.85 },
  map: { position: 'absolute', left: 0 },
  banner: { position: 'absolute', left: 20, right: 20, minHeight: BANNER_HEIGHT, borderRadius: 22, paddingTop: 16, paddingRight: 20, paddingBottom: 16, paddingLeft: 18, flexDirection: 'row', alignItems: 'center', gap: 14 },
  bannerText: { flex: 1, gap: 2 },
  close: { position: 'absolute', right: 20 },
  rider: { height: 44, flexDirection: 'row', alignItems: 'center', gap: 12 },
  riderText: { flex: 1, gap: 2 },
  riderDetail: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  note: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  cells: { flexDirection: 'row', justifyContent: 'center', gap: 12 },
  cell: { width: 70, height: 81, borderRadius: 19, alignItems: 'center', justifyContent: 'center' },
  pad: { position: 'absolute', left: 0, right: 0, bottom: 0, paddingTop: 8, paddingHorizontal: 6, gap: 7, borderTopWidth: 0.5 },
  padRow: { flexDirection: 'row', gap: 6 },
  key: { flex: 1, height: 50, borderRadius: 8, alignItems: 'center', justifyContent: 'center' },
  keyBlank: { flex: 1, height: 50 },
});
