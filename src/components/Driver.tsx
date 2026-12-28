import { useState } from 'react';
import { Pressable, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withSpring, withTiming } from 'react-native-reanimated';
import { GestureDetector, usePanGesture } from 'react-native-gesture-handler';
import { Image, type ImageProps } from 'expo-image';
import { haptics, withHaptic } from '@/motion/haptics';
import { useTheme } from '@/theme/ThemeProvider';
import { Icon, type IconName } from './Icon';
import { IconButton } from './IconButton';
import { EtaRing } from './Trip';
import { Txt } from './Txt';

/**
 * Figma section "Beckon · Driver" 20067:965: the driver app's Request Card (with its 15-second ring), Go Online Button, Earnings Tile,
 * Step Tracker, Swipe Button, Demand Chip and Airport Queue Card.
 */

type Photo = ImageProps['source'];
type Stop = { title: string; detail: string };

type RequestProps = {
  /** Figma `Kicker`: "Standard · New request" */
  kicker: string;
  /** Figma `Fare`: "$29.10" (Number/L) */
  fare: string;
  /** Figma `Details`: "4 min · 0.5 mi away" */
  details: string;
  pickup: Stop;
  dropoff: Stop;
  /** Figma `Rider` ("Maya") and `Rider detail` ("4.9 · 2 bags", after the star). */
  rider: { name: string; detail: string; photo: Photo };
  /** The countdown's seconds left and its total (Figma: 12 of 15). */
  seconds?: number;
  total?: number;
  onDecline?: () => void;
  onAccept?: () => void;
};

/**
 * Figma `Driver Request Card` 18008:147: a new ride offer on `bg/surface` (r24, hairline, 20pt padding, 18 gaps): `car` + "Standard ·
 * New request" (Label/L) with the 44pt countdown ring (12 of 15 s), the fare (Number/L) and "4 min · 0.5 mi away" (Meta/M), the pickup
 * (a 12pt ring) → drop-off (a 12pt `bg/inverse` square) route, the rider (28pt photo, Label/L name, a 12pt star and Meta/S), and the
 * lifted 56pt Decline beside the Apple Blue "Accept" (Title/S).
 */
export function DriverRequestCard({ kicker, fare, details, pickup, dropoff, rider, seconds = 12, total = 15, onDecline, onAccept }: RequestProps) {
  const { colors } = useTheme();
  return (
    <View style={[styles.request, { backgroundColor: colors.bg.surface, borderColor: colors.border.default }]}>
      <View style={styles.requestHeader}>
        <View style={styles.requestTitle}>
          <Icon name="car" size={18} color={colors.icon.primary} />
          <Txt variant="labelL" numberOfLines={1}>
            {kicker}
          </Txt>
        </View>
        <EtaRing value={String(seconds)} unit="sec" size="countdown" progress={seconds / total} />
      </View>
      <View style={styles.fare}>
        <Txt variant="numberL">{fare}</Txt>
        <Txt variant="metaM" tone="secondary">
          {details}
        </Txt>
      </View>
      <View>
        <RouteStop kind="pickup" stop={pickup} />
        <View style={styles.connectorWrap}>
          <View style={[styles.connector, { backgroundColor: colors.border.strong }]} />
        </View>
        <RouteStop kind="dropoff" stop={dropoff} />
      </View>
      <View style={styles.rider}>
        <Image source={rider.photo} style={styles.riderPhoto} contentFit="cover" accessibilityIgnoresInvertColors />
        <Txt variant="labelL">{rider.name}</Txt>
        <Icon name="star-fill" size={12} color={colors.icon.primary} />
        <Txt variant="metaS" tone="secondary">
          {rider.detail}
        </Txt>
      </View>
      <View style={styles.actions}>
        <IconButton icon="x" variant="lifted" size="large" accessibilityLabel="Decline" onPress={onDecline} />
        <Pressable onPress={withHaptic(onAccept, 'success')} accessibilityRole="button" style={({ pressed }) => [styles.accept, { backgroundColor: colors.bg.brandSolid }, pressed && styles.pressed]}>
          <Txt variant="titleS" tone="onBrand">
            Accept
          </Txt>
        </Pressable>
      </View>
    </View>
  );
}

function RouteStop({ kind, stop }: { kind: 'pickup' | 'dropoff'; stop: Stop }) {
  const { colors } = useTheme();
  return (
    <View style={styles.stop}>
      <View style={styles.stopMark}>
        {kind === 'pickup' ? (
          <View style={[styles.ring, { borderColor: colors.icon.primary, backgroundColor: colors.bg.surface }]} />
        ) : (
          <View style={[styles.square, { backgroundColor: colors.bg.inverse }]} />
        )}
      </View>
      <View style={styles.text1}>
        <Txt variant="labelL">{stop.title}</Txt>
        <Txt variant="metaS" tone="secondary">
          {stop.detail}
        </Txt>
      </View>
    </View>
  );
}

/**
 * Figma `Go Online Button` 20068:761 (State = Offline | Online): 362 × 56, r999, the `power` glyph (22) and Title/S, 10 apart, centred.
 * Offline: "Go online" on Apple Blue (`bg/brand-solid`, white). Online: "Go offline", lifted (`bg/elevated`, hairline, `Shadow/Card`).
 * `label` overrides the text (Driver · Getting started 08 Break: "Go online now").
 */
export function GoOnlineButton({ online, label, onPress, style }: { online: boolean; label?: string; onPress?: () => void; style?: StyleProp<ViewStyle> }) {
  const { colors, effects } = useTheme();
  return (
    <Pressable
      onPress={() => {
        if (online) haptics.tap();
        else haptics.start();
        onPress?.();
      }}
      accessibilityRole="button"
      style={({ pressed }) => [
        styles.goOnline,
        online ? [{ backgroundColor: colors.bg.elevated, borderColor: colors.border.default, borderWidth: 0.5 }, effects.lift] : { backgroundColor: colors.bg.brandSolid },
        pressed && styles.pressed,
        style,
      ]}
    >
      <Icon name="power" size={22} color={online ? colors.icon.primary : colors.icon.onBrand} />
      <Txt variant="titleS" tone={online ? 'primary' : 'onBrand'}>
        {label ?? (online ? 'Go offline' : 'Go online')}
      </Txt>
    </Pressable>
  );
}

/** Figma's ten hourly bars (the last, the current hour, in `chart/brand`). */
const HOURLY = [18, 30, 22, 40, 26, 34, 46, 28, 38, 52];

/**
 * Figma `Earnings Tile` 20012:463: 195 × 195 on `bg/surface` (r24, hairline, 16pt padding): "TODAY" (Kicker), "$184" (Number/M) and "9
 * trips · 5 h 12 m online" (Meta/S) at the top, ten 11.5pt hourly bars (r3, 5 apart, `chart/neutral`, the current hour `chart/brand`)
 * at the bottom.
 */
export function EarningsTile({ kicker = 'TODAY', amount, details, bars = HOURLY, style }: { kicker?: string; amount: string; details: string; bars?: readonly number[]; style?: StyleProp<ViewStyle> }) {
  const { colors } = useTheme();
  return (
    <View style={[styles.earnings, { backgroundColor: colors.bg.surface, borderColor: colors.border.default }, style]}>
      <View style={styles.earningsText}>
        <Txt variant="kicker" tone="secondary">
          {kicker}
        </Txt>
        <Txt variant="numberM">{amount}</Txt>
        <Txt variant="metaS" tone="secondary">
          {details}
        </Txt>
      </View>
      <View style={styles.hourly} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
        {bars.map((h, i) => (
          <View key={i} style={[styles.hour, { height: h, backgroundColor: i === bars.length - 1 ? colors.chart.brand : colors.chart.neutral }]} />
        ))}
      </View>
    </View>
  );
}

const TRACKER: { label: string; icon: IconName }[] = [
  { label: 'To pickup', icon: 'navigation-arrow' },
  { label: 'Pick up', icon: 'hand-waving' },
  { label: 'Drop off', icon: 'map-pin' },
];

/**
 * Figma `Driver Step Tracker` 18072:893 (Step = 1–3): To pickup · Pick up · Drop off, three 32pt nodes on equal columns joined by 2pt
 * connectors. Done: an Apple Blue disc with a white check and a Meta/S `text/secondary` label; current: `bg/surface` with a 2pt
 * `border/brand` ring, the blue glyph and a Label/M label; next: grey `bg/subtle` with an `icon/tertiary` glyph. A connector turns
 * `bg/brand` once the node before it is done.
 */
export function DriverStepTracker({ step }: { step: 1 | 2 | 3 }) {
  const { colors } = useTheme();
  return (
    <View style={styles.tracker} accessibilityRole="progressbar" accessibilityValue={{ min: 1, max: 3, now: step, text: TRACKER[step - 1].label }}>
      {[0, 1].map((i) => (
        <View key={i} style={[styles.trackerLine, { left: `${(i * 100) / 3 + 50 / 3}%`, backgroundColor: i + 1 < step ? colors.bg.brand : colors.border.strong }]} />
      ))}
      {TRACKER.map((s, i) => {
        const n = i + 1;
        const done = n < step;
        const current = n === step;
        return (
          <View key={s.label} style={styles.trackerStep}>
            <View
              style={[
                styles.node,
                done ? { backgroundColor: colors.bg.brandSolid } : current ? { backgroundColor: colors.bg.surface, borderWidth: 2, borderColor: colors.border.brand } : { backgroundColor: colors.bg.subtle },
              ]}
            >
              <Icon name={done ? 'check' : s.icon} size={16} color={done ? colors.icon.onBrand : current ? colors.icon.brand : colors.icon.tertiary} />
            </View>
            <Txt variant={current ? 'labelM' : 'metaS'} tone={current ? 'primary' : done ? 'secondary' : 'tertiary'}>
              {s.label}
            </Txt>
          </View>
        );
      })}
    </View>
  );
}

/**
 * Figma `Swipe Button` 18008:28 (`Label`): swipe-to-confirm ("Swipe to start trip"): a 362 × 56 Apple Blue pill (r28) with a white 40pt
 * knob (an `arrow-right` in `icon/brand`) at its left and the Title/S label centred. Drag the knob most of the way to confirm (it springs
 * back otherwise); VoiceOver users double-tap.
 */
export function SwipeButton({ label, onConfirm }: { label: string; onConfirm?: () => void }) {
  const { colors } = useTheme();
  const [width, setWidth] = useState(362);
  const max = Math.max(0, width - 56);
  const x = useSharedValue(0);
  const confirm = () => {
    haptics.success();
    onConfirm?.();
  };
  const pan = usePanGesture({
    runOnJS: true,
    activeOffsetX: [-8, 8],
    onUpdate: (e) => {
      x.value = Math.max(0, Math.min(max, e.translationX));
    },
    onDeactivate: () => {
      if (x.value > max * 0.72) {
        x.value = withTiming(max, { duration: 140 });
        confirm();
        setTimeout(() => (x.value = withTiming(0, { duration: 220 })), 700);
      } else x.value = withSpring(0, { damping: 18, stiffness: 220 });
    },
  });
  const knob = useAnimatedStyle(() => ({ transform: [{ translateX: x.value }] }));
  const fade = useAnimatedStyle(() => ({ opacity: max ? 1 - (x.value / max) * 0.8 : 1 }));
  return (
    <View
      onLayout={(e) => setWidth(e.nativeEvent.layout.width)}
      accessible
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityHint="Swipe right to confirm"
      onAccessibilityTap={confirm}
      style={[styles.swipe, { backgroundColor: colors.bg.brandSolid }]}
    >
      <Animated.View style={[styles.swipeLabel, fade]} pointerEvents="none">
        <Txt variant="titleS" tone="onBrand" align="center" numberOfLines={1}>
          {label}
        </Txt>
      </Animated.View>
      <GestureDetector gesture={pan}>
        <Animated.View style={[styles.knob, { backgroundColor: colors.icon.onBrand }, knob]}>
          <Icon name="arrow-right" size={20} color={colors.icon.brand} />
        </Animated.View>
      </GestureDetector>
    </View>
  );
}

/**
 * Figma `Demand Chip` 20068:854 (`Level`, `Area`): a lifted 36pt pill (`bg/elevated`, hairline, `Shadow/Card`; 12 / 14 sides, 6 gap):
 * `lightning` Fill in `icon/brand`, "Busy" (Label/M) and "· Capitol Hill" (Meta/S).
 */
export function DemandChip({ level = 'Busy', area = '· Capitol Hill', style }: { level?: string; area?: string; style?: StyleProp<ViewStyle> }) {
  const { colors, effects } = useTheme();
  return (
    <View style={[styles.demand, { backgroundColor: colors.bg.elevated, borderColor: colors.border.default }, effects.lift, style]}>
      <Icon name="lightning-fill" size={16} color={colors.icon.brand} />
      <Txt variant="labelM">{level}</Txt>
      <Txt variant="metaS" tone="secondary">
        {area}
      </Txt>
    </View>
  );
}

/**
 * Figma `Airport Queue Card` 20068:917 (`Title`, `Wait`, `Place`): `bg/surface` (r20, hairline, 16pt padding, 14 gap): a 44pt `bg/tile`
 * icon tile with `airplane-takeoff` (22), "SEA queue" (Label/L) over "About 22 min to your next ride" (Meta/S), and "#14" (Number/S)
 * over "in line" (Meta/S), right-aligned.
 */
export function AirportQueueCard({ title = 'SEA queue', wait, place, style }: { title?: string; wait: string; place: string; style?: StyleProp<ViewStyle> }) {
  const { colors } = useTheme();
  return (
    <View style={[styles.queue, { backgroundColor: colors.bg.surface, borderColor: colors.border.default }, style]}>
      <View style={[styles.queueTile, { backgroundColor: colors.bg.tile, borderColor: colors.border.default }]}>
        <Icon name="airplane-takeoff" size={22} color={colors.icon.primary} />
      </View>
      <View style={styles.text1}>
        <Txt variant="labelL">{title}</Txt>
        <Txt variant="metaS" tone="secondary">
          {wait}
        </Txt>
      </View>
      <View style={styles.position}>
        <Txt variant="numberS">{place}</Txt>
        <Txt variant="metaS" tone="secondary">
          in line
        </Txt>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  pressed: { opacity: 0.85 },
  text1: { flex: 1, gap: 1 },
  request: { borderRadius: 24, borderWidth: 0.5, padding: 20, gap: 18 },
  requestHeader: { flexDirection: 'row', alignItems: 'center', height: 44 },
  requestTitle: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 6 },
  fare: { gap: 2 },
  stop: { flexDirection: 'row', gap: 12 },
  stopMark: { width: 14, paddingTop: 5, alignItems: 'center' },
  ring: { width: 12, height: 12, borderRadius: 6, borderWidth: 3 },
  square: { width: 12, height: 12, borderRadius: 2.5 },
  connectorWrap: { paddingVertical: 4, paddingLeft: 6 },
  connector: { width: 2, height: 18, borderRadius: 1 },
  rider: { flexDirection: 'row', alignItems: 'center', gap: 8, height: 28 },
  riderPhoto: { width: 28, height: 28, borderRadius: 14, marginRight: 0 },
  actions: { flexDirection: 'row', gap: 10 },
  accept: { flex: 1, height: 56, borderRadius: 28, alignItems: 'center', justifyContent: 'center' },
  goOnline: { height: 56, borderRadius: 999, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10 },
  earnings: { width: 195, height: 195, borderRadius: 24, borderWidth: 0.5, padding: 16, justifyContent: 'space-between' },
  earningsText: { gap: 2 },
  hourly: { flexDirection: 'row', alignItems: 'flex-end', gap: 5, height: 52 },
  hour: { width: 11.5, borderRadius: 3 },
  tracker: { flexDirection: 'row' },
  trackerLine: { position: 'absolute', top: 15, height: 2, borderRadius: 1, width: '20%', marginLeft: '6.6%' },
  trackerStep: { flex: 1, alignItems: 'center', gap: 8 },
  node: { width: 32, height: 32, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
  swipe: { height: 56, borderRadius: 28, justifyContent: 'center' },
  swipeLabel: { position: 'absolute', left: 48, right: 56 },
  knob: { position: 'absolute', left: 8, width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center' },
  demand: { height: 36, borderRadius: 999, borderWidth: 0.5, paddingLeft: 12, paddingRight: 14, flexDirection: 'row', alignItems: 'center', gap: 6, alignSelf: 'flex-start' },
  queue: { borderRadius: 20, borderWidth: 0.5, padding: 16, flexDirection: 'row', alignItems: 'center', gap: 14 },
  queueTile: { width: 44, height: 44, borderRadius: 12, borderWidth: 0.5, alignItems: 'center', justifyContent: 'center' },
  position: { alignItems: 'flex-end' },
});
