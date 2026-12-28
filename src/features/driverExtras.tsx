import type { ReactNode } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { EtaRing, Icon, LogoGlyph, Txt, type IconName } from '@/components';
import { liveActivity, watch } from '@/data/driverExtras';
import { images } from '@/data/images';
import { withHaptic } from '@/motion';
import { useTheme } from '@/theme/ThemeProvider';

/**
 * Driver extras & Watch's pieces (Figma page 18124:4045): the iOS wallpaper, the driver's Live Activity (Figma `Live Activity`,
 * State=Driver), the Lock Screen's round controls, the Apple Watch frame and the three Watch screens. Previews: shipping them needs a
 * development build with a widget extension and a watchOS target.
 */

/**
 * Figma `iOS Wallpaper` (Appearance = Light | Dark): a three-stop vertical gradient, slate to warm sand (Light) or near-black to warm
 * brown (Dark). Wallpaper colours, like a photo's, aren't theme tokens.
 */
const WALLPAPER = {
  light: ['#4F5B63', '#959A96', '#D8CFC1'],
  dark: ['#0C0F11', '#1F2326', '#37332E'],
} as const;

/** The Lock Screen's wallpaper, full screen, in the active mode. */
export function LockWallpaper() {
  const { scheme } = useTheme();
  return <LinearGradient colors={WALLPAPER[scheme]} locations={[0, 0.55, 1]} style={StyleSheet.absoluteFill} />;
}

/**
 * A Lock Screen control (Flashlight, Camera): a 50pt disc of black at 40% (a scrim over the wallpaper) with a 22pt white glyph. It
 * answers the tap.
 */
export function LockControl({ icon, label }: { icon: IconName; label: string }) {
  return (
    <Pressable onPress={withHaptic(() => {})} accessibilityRole="button" accessibilityLabel={label} style={({ pressed }) => [styles.control, pressed && styles.pressed]}>
      <Icon name={icon} size={22} color="#FFFFFF" />
    </Pressable>
  );
}

/**
 * Figma `Live Activity` (State=Driver) at 4:41: `bg/surface`, r24, hairline, 14 / 16 padding, 10 gaps. The 20pt Logo Glyph with "Beckon
 * Driver · Standard" (Meta/S) and the fare (Label/L); "4:54 PM" (ETA/Time L) over "Drop off Maya · SEA Departures" (Meta/M) beside the
 * 13-min ETA Ring; the trip bar (a 6pt `chart/track` track, the `bg/brand` part driven and the car: a 24pt `bg/brand` disc with a 2pt
 * `bg/surface` ring and a white `car-fill`) over "6.9 mi left" and "Upper Drive".
 */
export function DriverLiveActivity() {
  const { colors } = useTheme();
  const at = `${liveActivity.progress * 100}%` as const;
  return (
    <View style={[styles.activity, { backgroundColor: colors.bg.surface, borderColor: colors.border.default }]}>
      <View style={styles.activityHead}>
        <LogoGlyph size={20} />
        <Txt variant="metaS" tone="secondary" style={styles.flex} numberOfLines={1}>
          {liveActivity.app}
        </Txt>
        <Txt variant="labelL">{liveActivity.fare}</Txt>
      </View>
      <View style={styles.activityHero}>
        <View style={styles.flex}>
          <Txt variant="etaTimeL">{liveActivity.eta}</Txt>
          <Txt variant="metaM" tone="secondary" numberOfLines={1}>
            {liveActivity.line}
          </Txt>
        </View>
        <EtaRing value={liveActivity.minutes} />
      </View>
      <View style={styles.route}>
        <View style={styles.progress} accessibilityRole="progressbar" accessibilityValue={{ min: 0, max: 100, now: Math.round(liveActivity.progress * 100) }}>
          <View style={[styles.track, { backgroundColor: colors.chart.track }]} />
          <View style={[styles.track, { width: at, backgroundColor: colors.bg.brand }]} />
          <View style={[styles.car, { left: at, backgroundColor: colors.bg.brand, borderColor: colors.bg.surface }]}>
            <Icon name="car-fill" size={14} color={colors.icon.onBrand} />
          </View>
        </View>
        <View style={styles.routeFoot}>
          <Txt variant="metaS" tone="secondary">
            {liveActivity.left}
          </Txt>
          <Txt variant="metaS" tone="secondary">
            {liveActivity.place}
          </Txt>
        </View>
      </View>
    </View>
  );
}

/** The Watch frame (Figma `Watch Frame`, `watch-frame.png`, 300 × 430): the 208 × 248 screen sits under it at (46, 91), r36. */
export const WATCH = { width: 300, height: 430, screen: { x: 46, y: 91, width: 208, height: 248, radius: 36 } } as const;

export function WatchFrame({ children }: { children: ReactNode }) {
  return (
    <View style={styles.watch}>
      <View style={styles.watchScreen}>{children}</View>
      <View pointerEvents="none" style={StyleSheet.absoluteFill}>
        <Image source={images.watchFrame} style={StyleSheet.absoluteFill} contentFit="contain" accessibilityIgnoresInvertColors />
      </View>
    </View>
  );
}

/**
 * A Watch screen (always Dark: render it inside `<ThemeProvider scheme="dark">`): `bg/canvas`, 10 / 14 / 14 padding, the header
 * ("Beckon Driver" Label/M `text/brand` and the time) and two blocks spread down the screen.
 */
function WatchFace({ time, children }: { time: string; children: ReactNode }) {
  const { colors } = useTheme();
  return (
    <View style={[styles.face, { backgroundColor: colors.bg.canvas }]}>
      <View style={styles.faceHead}>
        <Txt variant="labelM" tone="brand">
          {watch.app}
        </Txt>
        <Txt variant="labelM">{time}</Txt>
      </View>
      {children}
    </View>
  );
}

/** Driver Watch 01 New request (18124:4149, 4:25): "Standard · New request" with 12 s left, $29.10, the route, Decline and Accept. */
export function WatchRequest({ onAccept, onDecline }: { onAccept?: () => void; onDecline?: () => void }) {
  const { colors } = useTheme();
  const r = watch.request;
  return (
    <WatchFace time={r.time}>
      <View>
        <View style={styles.kickerRow}>
          <Txt variant="metaS" tone="secondary">
            {r.kicker}
          </Txt>
          <Txt variant="labelM" tone="brand">
            {r.seconds}
          </Txt>
        </View>
        <Txt variant="etaL">{r.fare}</Txt>
        <Txt variant="metaS" tone="secondary">
          {r.details}
        </Txt>
        <Txt variant="metaS">{r.route}</Txt>
      </View>
      <View style={styles.watchActions}>
        <Pressable
          onPress={withHaptic(onDecline ?? (() => {}))}
          accessibilityRole="button"
          accessibilityLabel="Decline"
          style={({ pressed }) => [styles.decline, { backgroundColor: colors.bg.elevated }, pressed && styles.pressed]}
        >
          <Icon name="x" size={16} color={colors.text.primary} />
        </Pressable>
        <Pressable
          onPress={withHaptic(onAccept, 'success')}
          accessibilityRole="button"
          style={({ pressed }) => [styles.accept, { backgroundColor: colors.bg.brandSolid }, pressed && styles.pressed]}
        >
          <Txt variant="labelL" tone="onBrand">
            {r.accept}
          </Txt>
        </Pressable>
      </View>
    </WatchFace>
  );
}

/** Driver Watch 02 Navigation (18124:4165, 4:26): the turn (an Apple Blue tile), "0.2 mi", "Turn right onto E Pine St", and the pickup. */
export function WatchNavigation() {
  const { colors } = useTheme();
  const n = watch.navigation;
  return (
    <WatchFace time={n.time}>
      <View style={styles.turn}>
        <View style={[styles.turnTile, { backgroundColor: colors.bg.brandSolid }]}>
          <Icon name="arrow-bend-up-right" size={28} color={colors.icon.onBrand} />
        </View>
        <View style={styles.turnGap} />
        <Txt variant="etaM">{n.distance}</Txt>
        <Txt variant="labelL">{n.turn}</Txt>
      </View>
      <View>
        <Txt variant="metaS">{n.pickup}</Txt>
        <Txt variant="metaS" tone="secondary">
          {n.place}
        </Txt>
      </View>
    </WatchFace>
  );
}

/** Driver Watch 03 Earnings (18124:4178, 4:57): today $219.10 · 10 trips · SEA queue #14, and the last trip (+$35.10, no hairline). */
export function WatchEarnings() {
  const { colors } = useTheme();
  const e = watch.earnings;
  return (
    <WatchFace time={e.time}>
      <View>
        <Txt variant="kicker" tone="secondary">
          {e.kicker}
        </Txt>
        <Txt variant="etaL">{e.amount}</Txt>
        <Txt variant="metaS" tone="secondary">
          {e.details}
        </Txt>
      </View>
      <View style={[styles.lastTrip, { backgroundColor: colors.bg.surface }]}>
        <Txt variant="labelL" tone="brand">
          {e.last}
        </Txt>
        <Txt variant="metaS" tone="secondary">
          {e.lastDetail}
        </Txt>
      </View>
    </WatchFace>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  pressed: { opacity: 0.75 },
  control: { width: 50, height: 50, borderRadius: 25, backgroundColor: 'rgba(0, 0, 0, 0.4)', alignItems: 'center', justifyContent: 'center' },
  activity: { borderRadius: 24, borderWidth: 0.5, paddingVertical: 14, paddingHorizontal: 16, gap: 10 },
  activityHead: { height: 20, flexDirection: 'row', alignItems: 'center', gap: 8 },
  activityHero: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  route: { gap: 6 },
  progress: { height: 24, justifyContent: 'center' },
  track: { position: 'absolute', left: 0, right: 0, height: 6, borderRadius: 3 },
  car: { position: 'absolute', top: 0, width: 24, height: 24, marginLeft: -12, borderRadius: 12, borderWidth: 2, alignItems: 'center', justifyContent: 'center' },
  routeFoot: { flexDirection: 'row', justifyContent: 'space-between' },
  watch: { width: WATCH.width, height: WATCH.height },
  watchScreen: {
    position: 'absolute',
    left: WATCH.screen.x,
    top: WATCH.screen.y,
    width: WATCH.screen.width,
    height: WATCH.screen.height,
    borderRadius: WATCH.screen.radius,
    overflow: 'hidden',
  },
  face: { flex: 1, paddingTop: 10, paddingHorizontal: 14, paddingBottom: 14, justifyContent: 'space-between' },
  faceHead: { height: 16, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  kickerRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  watchActions: { flexDirection: 'row', gap: 8 },
  decline: { width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center' },
  accept: { flex: 1, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center' },
  turn: { gap: 2 },
  turnTile: { width: 48, height: 48, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  turnGap: { height: 4 },
  lastTrip: { borderRadius: 16, paddingTop: 9, paddingHorizontal: 12, paddingBottom: 10 },
});
