import type { ReactNode } from 'react';
import { Pressable, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import Svg, { Circle } from 'react-native-svg';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { Avatar, EtaRing, Icon, LogoGlyph, Txt, VehicleCircle, type IconName } from '@/components';
import { cardRole } from '@/components/a11y';
import { accessories, driverWidget, island, liveActivity, liveRide, rideToWork, ridesNearbyWidget, watch, type LiveState, type SmallRideTime } from '@/data/extras';
import { images } from '@/data/images';
import { ThemeProvider, useTheme } from '@/theme/ThemeProvider';
import { SYSTEM } from './extras';

/**
 * Beckon outside the app (Figma page 2:19 and its components in iOS Extras): the Home Screen widgets (`Widget`: Live ride, Ride to work,
 * Rides nearby, Driver), the Lock Screen accessories (`Lock Accessory`), the Live Activities (`Live Activity`), the Dynamic Island
 * (`Dynamic Island`, always black: drawn in Dark) and the Apple Watch's ride status (`Watch · 01`, always Dark). Widgets and Live
 * Activities follow the mode (`bg/surface`, hairline, r24).
 */

// ——— The ride's bar ——————————————————————————————————————————————————————————————————————————————————————————————————————————————

/**
 * Figma `Progress` (Widget, Live Activity, Dynamic Island): a 6pt `chart/track` bar with the `bg/brand` fill to the ride's progress and
 * the car on its end (a `bg/brand` disc with a 2pt ring in the card's colour and a white `car-fill`), kept inside the bar at the ends.
 * `width` is the bar's (337 in a Live Activity, 329 in a Medium widget, 330 in the island).
 */
function RideBar({ progress, width, disc = 24, ring }: { progress: number; width: number; disc?: number; ring: string }) {
  const { colors } = useTheme();
  const fill = Math.max(0, Math.min(1, progress)) * width;
  const at = Math.max(disc / 2, Math.min(width - disc / 2, fill));
  return (
    <View style={[styles.bar, { width, height: disc }]} accessibilityRole="progressbar" accessibilityValue={{ min: 0, max: 100, now: Math.round(progress * 100) }}>
      <View style={[styles.track, { top: (disc - 6) / 2, backgroundColor: colors.chart.track }]} />
      <View style={[styles.track, { top: (disc - 6) / 2, width: fill, backgroundColor: colors.bg.brand }]} />
      <View style={[styles.car, { left: at - disc / 2, width: disc, height: disc, borderRadius: disc / 2, backgroundColor: colors.bg.brand, borderColor: ring }]}>
        <Icon name="car-fill" size={disc > 24 ? 16 : 14} color={colors.icon.onBrand} />
      </View>
    </View>
  );
}

/** A ring from 12 o'clock clockwise (flat ends) over its full track: the round Lock Screen accessories and the island's minimal state. */
function Ring({ size, thick, share, track, fill }: { size: number; thick: number; share: number; track: string; fill?: string }) {
  const c = size / 2;
  const r = c - thick / 2;
  const length = 2 * Math.PI * r;
  return (
    <Svg width={size} height={size} style={StyleSheet.absoluteFill}>
      <Circle cx={c} cy={c} r={r} fill="none" stroke={track} strokeWidth={thick} />
      {fill && share > 0 ? (
        <Circle cx={c} cy={c} r={r} fill="none" stroke={fill} strokeWidth={thick} strokeDasharray={share >= 1 ? undefined : [length * share, length]} rotation={-90} origin={`${c}, ${c}`} />
      ) : null}
    </Svg>
  );
}

// ——— Widgets ————————————————————————————————————————————————————————————————————————————————————————————————————————————————————

type WidgetSize = 'medium' | 'small';

/** Figma `Widget`: Medium 362 × 170 or Small 170 × 170, `bg/surface`, r24, a 0.5pt hairline, 16pt padding, its rows spread top to bottom. */
function WidgetCard({ size, label, onPress, holdsAction, style, children }: { size: WidgetSize; label: string; onPress?: () => void; holdsAction?: boolean; style?: StyleProp<ViewStyle>; children: ReactNode }) {
  const { colors } = useTheme();
  return (
    <Pressable
      onPress={onPress}
      disabled={!onPress}
      accessibilityRole={cardRole(!!onPress, !!holdsAction)}
      accessibilityLabel={label}
      style={({ pressed }) => [
        styles.widget,
        { width: size === 'medium' ? 362 : 170, backgroundColor: colors.bg.surface, borderColor: colors.border.default },
        style,
        pressed && styles.pressed,
      ]}
    >
      {children}
    </Pressable>
  );
}

/**
 * Widget · Live ride. Medium (4:41): "Ride to SEA · Standard", CDR 2471, 4:54 PM with the 13 min ring and the ride's bar. Small: the ring
 * and the time by story time (`at`): "Elena arrives 4:28" (2 min), "Arrive at SEA 4:54" (13 min, 3 min).
 */
export function LiveRideWidget({ size = 'medium', at = '4:41', onPress }: { size?: WidgetSize; at?: SmallRideTime; onPress?: () => void }) {
  const { colors } = useTheme();
  if (size === 'small') {
    const s = liveRide.small[at];
    return (
      <WidgetCard size="small" label={`${s.label} ${s.time}, ${s.detail}`} onPress={onPress} style={styles.between}>
        <View style={styles.rowBetween}>
          <EtaRing value={String(s.minutes)} progress={s.share} />
          <LogoGlyph size={24} />
        </View>
        <View>
          <Txt variant="metaS" tone="secondary">
            {s.label}
          </Txt>
          <Txt variant="etaL">{s.time}</Txt>
          <Txt variant="metaS" tone="secondary" numberOfLines={1}>
            {s.detail}
          </Txt>
        </View>
      </WidgetCard>
    );
  }
  return (
    <WidgetCard size="medium" label={`${liveRide.header}, ${liveRide.title}, ${liveRide.detail}, ${liveRide.left}`} onPress={onPress} style={styles.between}>
      <View style={styles.header}>
        <LogoGlyph size={20} />
        <Txt variant="metaS" tone="secondary" numberOfLines={1} style={styles.flex}>
          {liveRide.header}
        </Txt>
        <Txt variant="labelM">{liveRide.plate}</Txt>
      </View>
      <View style={styles.hero}>
        <View style={styles.flex}>
          <Txt variant="etaTimeL">{liveRide.title}</Txt>
          <Txt variant="metaM" tone="secondary" numberOfLines={1}>
            {liveRide.detail}
          </Txt>
        </View>
        <EtaRing value={String(liveRide.minutes)} progress={liveRide.share} />
      </View>
      <View style={styles.route}>
        <RideBar progress={liveRide.share} width={329} ring={colors.bg.surface} />
        <View style={styles.rowBetween}>
          <Txt variant="metaS" tone="secondary">
            {liveRide.left}
          </Txt>
          <Txt variant="metaS" tone="secondary">
            {liveRide.via}
          </Txt>
        </View>
      </View>
    </WidgetCard>
  );
}

/**
 * Widget · Ride to work: Medium, her usual Monday ride (Mon, Nov 30, 8:40 AM, Home → Work, Standard · est. $16.85, the lifted
 * "Scheduled" tag); Small, the same on the Lakeline Studio photo under a black scrim, in white.
 */
export function RideToWorkWidget({ size = 'medium', onPress }: { size?: WidgetSize; onPress?: () => void }) {
  const { colors } = useTheme();
  const w = rideToWork;
  if (size === 'small') {
    return (
      <Pressable
        onPress={onPress}
        disabled={!onPress}
        accessibilityRole={onPress ? 'button' : undefined}
        accessibilityLabel={`${w.small.kicker}: ${w.small.time}, ${w.small.detail}`}
        style={({ pressed }) => [styles.photoWidget, pressed && styles.pressed]}
      >
        <Image source={images[w.small.photo]} style={StyleSheet.absoluteFill} contentFit="cover" accessibilityIgnoresInvertColors />
        <LinearGradient colors={['rgba(0,0,0,0)', 'rgba(0,0,0,0.72)']} style={styles.photoScrim} />
        <View style={styles.photoTop}>
          <LogoGlyph size={24} />
        </View>
        <View>
          <Txt variant="kicker" color={SYSTEM.white90}>
            {w.small.kicker}
          </Txt>
          <Txt variant="titleXS" color={SYSTEM.white} numberOfLines={1}>
            {w.small.time}
          </Txt>
          <Txt variant="metaS" color={SYSTEM.white90} numberOfLines={1}>
            {w.small.detail}
          </Txt>
        </View>
      </Pressable>
    );
  }
  return (
    <WidgetCard size="medium" label={`${w.title}, ${w.date}, ${w.time}, ${w.route}, ${w.detail}, ${w.tag}`} onPress={onPress} style={styles.between}>
      <View style={styles.header}>
        <LogoGlyph size={20} />
        <Txt variant="labelL" numberOfLines={1} style={styles.flex}>
          {w.title}
        </Txt>
        <Txt variant="metaS" tone="secondary">
          {w.date}
        </Txt>
      </View>
      <View>
        <Txt variant="etaTimeL">{w.time}</Txt>
        <Txt variant="metaM" tone="secondary" numberOfLines={1}>
          {w.route}
        </Txt>
      </View>
      <View style={styles.rowBetween}>
        <Txt variant="metaS" tone="secondary">
          {w.detail}
        </Txt>
        {/* Figma `Tag · Scheduled`: `bg/elevated`, hairline, a brand check and Label/S. */}
        <View style={[styles.tag, { backgroundColor: colors.bg.elevated, borderColor: colors.border.default }]}>
          <Icon name="check" size={14} color={colors.icon.brand} />
          <Txt variant="labelS">{w.tag}</Txt>
        </View>
      </View>
    </WidgetCard>
  );
}

/**
 * Widget · Rides nearby (4:24): Medium, the three rides from the usual corner with Ask Beckon's hint; Small, Standard in 4 min (Comfort 6,
 * XL 9).
 */
export function RidesNearbyWidget({ size = 'medium', onPress }: { size?: WidgetSize; onPress?: () => void }) {
  const { colors } = useTheme();
  const w = ridesNearbyWidget;
  if (size === 'small') {
    return (
      <WidgetCard size="small" label={`${w.small.time}, ${w.small.title}, ${w.small.detail}`} onPress={onPress} style={styles.between}>
        <View style={styles.rowBetween}>
          <VehicleCircle type="standard" />
          <LogoGlyph size={24} />
        </View>
        <View>
          <Txt variant="etaM">{w.small.time}</Txt>
          <Txt variant="metaS" tone="secondary">
            {w.small.title}
          </Txt>
          <Txt variant="metaS" tone="secondary">
            {w.small.detail}
          </Txt>
        </View>
      </WidgetCard>
    );
  }
  return (
    <WidgetCard size="medium" label={`${w.title}, ${w.place}: ${w.rides.map((r) => `${r.name} ${r.away}`).join(', ')}. ${w.hint}`} onPress={onPress} style={styles.between}>
      <View style={styles.rowBetween}>
        <View style={styles.header}>
          <LogoGlyph size={20} />
          <Txt variant="titleXS">{w.title}</Txt>
        </View>
        <Txt variant="metaS" tone="secondary">
          {w.place}
        </Txt>
      </View>
      <View style={styles.rides}>
        {w.rides.map((r) => (
          <View key={r.id} style={styles.ride}>
            <VehicleCircle type={r.id} />
            <Txt variant="labelM" style={styles.rideName}>
              {r.name}
            </Txt>
            <Txt variant="metaS" tone="secondary">
              {r.away}
            </Txt>
          </View>
        ))}
      </View>
      <View style={styles.hint}>
        <Icon name="sparkle-fill" size={14} color={colors.icon.brand} />
        <Txt variant="metaS" numberOfLines={1}>
          {w.hint}
        </Txt>
      </View>
    </WidgetCard>
  );
}

/** Widget · Driver (Small, Beckon Driver): Elena's day at 4:57, $219.10 · 10 trips, and the SEA queue. */
export function DriverWidget() {
  const { colors } = useTheme();
  const w = driverWidget;
  return (
    <WidgetCard size="small" label={`${w.kicker}: ${w.amount}, ${w.detail}, ${w.queue}`} style={styles.between}>
      <View style={styles.rowBetween}>
        <Txt variant="kicker" tone="secondary">
          {w.kicker}
        </Txt>
        <LogoGlyph size={24} />
      </View>
      <View style={styles.gap2}>
        <Txt variant="etaM">{w.amount}</Txt>
        <Txt variant="metaS" tone="secondary">
          {w.detail}
        </Txt>
        <View style={styles.online}>
          <View style={[styles.dot, { backgroundColor: colors.bg.brandSolid }]} />
          <Txt variant="metaS" tone="brand">
            {w.queue}
          </Txt>
        </View>
      </View>
    </WidgetCard>
  );
}

// ——— Live Activities ————————————————————————————————————————————————————————————————————————————————————————————————————————————

/**
 * Figma `Live Activity` (370 × 177, `bg/surface`, r24, hairline, 14 / 16 padding, 10 apart): the header (the mark, the line, the plate or
 * the fare), the big line (ETA/Time L) over its detail with the status on the right (Elena's photo, the ETA ring or the Apple Blue
 * check), and the ride's bar with its footer. `onRate`: "Rate Elena" opens the rating (Arrived).
 */
export function LiveActivity({ state, onPress, onRate }: { state: LiveState; onPress?: () => void; onRate?: () => void }) {
  const { colors } = useTheme();
  const a = liveActivity[state];
  const status =
    state === 'arriving' ? (
      <Avatar size="m" photo={images.avatarElena} />
    ) : state === 'arrived' ? (
      <View style={[styles.disc40, { backgroundColor: colors.bg.brandSolid }]}>
        <Icon name="check" size={22} color={colors.icon.onBrand} />
      </View>
    ) : (
      <EtaRing value={String(a.minutes)} progress={a.progress} />
    );
  const rightTone = state === 'arriving' ? 'primary' : state === 'arrived' ? 'brand' : 'secondary';
  const right = (
    <Txt variant="metaS" tone={rightTone}>
      {a.right}
    </Txt>
  );
  return (
    <Pressable
      onPress={onPress}
      disabled={!onPress}
      accessibilityRole={cardRole(!!onPress, !!onRate)}
      accessibilityLabel={`${a.header}. ${a.title}, ${a.detail}. ${a.left}`}
      style={({ pressed }) => [styles.activity, { backgroundColor: colors.bg.surface, borderColor: colors.border.default }, pressed && styles.pressed]}
    >
      <View style={styles.header}>
        <LogoGlyph size={20} />
        <Txt variant="metaS" tone="secondary" numberOfLines={1} style={styles.flex}>
          {a.header}
        </Txt>
        <Txt variant={state === 'driver' ? 'labelL' : 'labelM'}>{a.trailing}</Txt>
      </View>
      <View style={styles.hero}>
        <View style={styles.flex}>
          <Txt variant="etaTimeL">{a.title}</Txt>
          <Txt variant="metaM" tone="secondary" numberOfLines={1}>
            {a.detail}
          </Txt>
        </View>
        {status}
      </View>
      <View style={styles.route}>
        <RideBar progress={a.progress} width={337} ring={colors.bg.surface} />
        <View style={styles.rowBetween}>
          <Txt variant="metaS" tone="secondary">
            {a.left}
          </Txt>
          {onRate ? (
            <Pressable onPress={onRate} hitSlop={10} accessibilityRole="button">
              {right}
            </Pressable>
          ) : (
            right
          )}
        </View>
      </View>
    </Pressable>
  );
}

// ——— Dynamic Island (always black) ————————————————————————————————————————————————————————————————————————————————————————————

export type IslandType = 'compact' | 'minimal' | 'expanded' | 'alert';

function IslandBody({ type, minutes }: { type: IslandType; minutes: string }) {
  const { colors } = useTheme();
  if (type === 'compact') {
    return (
      <View style={[styles.compact, { backgroundColor: colors.bg.canvas }]}>
        <Icon name="car-fill" size={20} color={colors.icon.brand} />
        <Txt variant="labelM" tone="brand">
          {minutes}
        </Txt>
      </View>
    );
  }
  if (type === 'minimal') {
    return (
      <View style={[styles.minimal, { backgroundColor: colors.bg.canvas }]}>
        <View style={styles.minimalRing}>
          <Ring size={29} thick={2.32} share={island.minimal.share} track={colors.chart.track} fill={colors.icon.brand} />
          <Txt variant="labelM" align="center">
            {island.minimal.minutes}
          </Txt>
        </View>
      </View>
    );
  }
  const alert = type === 'alert';
  return (
    <View style={[styles.expanded, { backgroundColor: colors.bg.canvas }, alert && styles.alertIsland]}>
      <View style={styles.rowBetween}>
        <LogoGlyph size={24} />
        <Txt variant="labelL" tone="brand">
          {alert ? island.alert.pin : island.expanded.minutes}
        </Txt>
      </View>
      {alert ? (
        <View style={styles.alertBody}>
          <Avatar size="m" photo={images.avatarElena} />
          <View style={styles.flex}>
            <Txt variant="titleS">{island.alert.title}</Txt>
            <Txt variant="metaS" tone="secondary" numberOfLines={1}>
              {island.alert.detail}
            </Txt>
          </View>
        </View>
      ) : (
        <View>
          <Txt variant="etaTimeM">{island.expanded.title}</Txt>
          <Txt variant="metaS" tone="secondary" numberOfLines={1}>
            {island.expanded.detail}
          </Txt>
        </View>
      )}
      <RideBar progress={alert ? 1 : island.expanded.progress} width={330} disc={28} ring={colors.bg.canvas} />
    </View>
  );
}

/**
 * Figma `Dynamic Island` (Compact 216 × 37, Minimal 37, Expanded 370 × 152 r44, Expanded · Alert 370 × 148), drawn in Dark so it is
 * black in both modes, with the Apple Blue `car-fill` and minutes.
 */
export function DynamicIsland({ type, minutes = island.expanded.minutes, onPress, onLongPress }: { type: IslandType; minutes?: string; onPress?: () => void; onLongPress?: () => void }) {
  const label = type === 'alert' ? `${island.alert.title}, ${island.alert.detail}, ${island.alert.pin}` : type === 'compact' ? `Elena, ${minutes}` : `${island.expanded.title}, ${island.expanded.detail}`;
  return (
    <ThemeProvider scheme="dark">
      <Pressable onPress={onPress} onLongPress={onLongPress} delayLongPress={400} disabled={!onPress && !onLongPress} accessibilityRole={onPress ? 'button' : undefined} accessibilityLabel={label}>
        <IslandBody type={type} minutes={minutes} />
      </Pressable>
    </ThemeProvider>
  );
}

// ——— Lock Screen accessories (white on the wallpaper) ——————————————————————————————————————————————————————————————————————————

/** `Lock Accessory · Inline`: a 15pt white glyph and a Label/L line ("SEA · 26 min", "Elena is here"). */
export function LockInline({ icon = 'car-fill', text }: { icon?: IconName; text: string }) {
  return (
    <View style={styles.inline}>
      <Icon name={icon} size={15} color={SYSTEM.white} />
      <Txt variant="labelL" color={SYSTEM.white}>
        {text}
      </Txt>
    </View>
  );
}

/**
 * `Lock Accessory · Circular` (76pt, `white-alpha/16`, a 64pt ring track in white at 30%): Nearby (the Beckon hand and "4 min") or ETA
 * (the minutes over "min", the ring filled in white).
 */
export function LockCircle({ kind, label = accessories.nearby }: { kind: 'nearby' | 'eta'; label?: string }) {
  const eta = kind === 'eta';
  return (
    <View style={styles.circle} accessible accessibilityRole="image" accessibilityLabel={eta ? `${accessories.eta.minutes} ${accessories.eta.unit}` : `Beckon, cars ${label} away`}>
      <View style={styles.circleRing}>
        <Ring size={64} thick={3.84} share={eta ? accessories.eta.share : 0} track={SYSTEM.white30} fill={eta ? SYSTEM.white : undefined} />
      </View>
      {/* Figma's places in the 76pt disc: the minutes at y 18 and "min" at 44; the hand at 19 and "4 min" at 40. */}
      {eta ? (
        <>
          <View style={[styles.circleText, { top: 18 }]}>
            <Txt variant="etaTimeM" color={SYSTEM.white} align="center">
              {accessories.eta.minutes}
            </Txt>
          </View>
          <View style={[styles.circleText, { top: 44 }]}>
            <Txt variant="caption" color={SYSTEM.white80} align="center">
              {accessories.eta.unit}
            </Txt>
          </View>
        </>
      ) : (
        <>
          <View style={[styles.circleText, { top: 19 }]}>
            <Icon name="hand-waving-fill" size={18} color={SYSTEM.white} />
          </View>
          <View style={[styles.circleText, { top: 40 }]}>
            <Txt variant="labelM" color={SYSTEM.white} align="center">
              {label}
            </Txt>
          </View>
        </>
      )}
    </View>
  );
}

/** `Lock Accessory · Rectangular` (172 × 76): the car and a title, a Meta/S line (white 80%) and, with `share`, a white bar (150 wide). */
export function LockRect({ title, detail, share }: { title: string; detail: string; share?: number }) {
  return (
    <View style={styles.rect} accessible accessibilityRole="image" accessibilityLabel={`${title}. ${detail}`}>
      <LockInline text={title} />
      <Txt variant="metaS" color={SYSTEM.white80} numberOfLines={1}>
        {detail}
      </Txt>
      {share !== undefined ? (
        <View style={styles.rectBar}>
          <View style={[styles.rectFill, { width: 150, backgroundColor: SYSTEM.white30 }]} />
          <View style={[styles.rectFill, { width: 150 * share, backgroundColor: SYSTEM.white }]} />
        </View>
      ) : null}
    </View>
  );
}

// ——— Apple Watch ———————————————————————————————————————————————————————————————————————————————————————————————————————————————

/** Figma `Watch Frame`: the 300 × 430 render (`images.watchFrame`) with the 208 × 248 display at (46, 91), under the render's glass. */
export function WatchDevice({ children }: { children: ReactNode }) {
  return (
    <View style={styles.device}>
      <View style={styles.display}>{children}</View>
      <View pointerEvents="none" style={StyleSheet.absoluteFill}>
        <Image source={images.watchFrame} style={StyleSheet.absoluteFill} contentFit="contain" />
      </View>
    </View>
  );
}

/**
 * Watch · 01 Ride status (Figma 10016:14036, 208 × 248, always Dark) at 4:26: "Beckon" and the time, the 84pt ETA ring (Figma's Large
 * ring at 70%, 2 min), "Elena arrives 4:28", the PIN and plate, and the lifted "Message" (→ the chat with Elena).
 */
export function WatchRideStatus({ onMessage }: { onMessage?: () => void }) {
  return (
    <ThemeProvider scheme="dark">
      <WatchFace onMessage={onMessage} />
    </ThemeProvider>
  );
}

function WatchFace({ onMessage }: { onMessage?: () => void }) {
  const { colors } = useTheme();
  return (
    <View style={[styles.face, { backgroundColor: colors.bg.canvas }]}>
      <View style={styles.watchHeader}>
        <Txt variant="labelM" tone="brand">
          {watch.app}
        </Txt>
        <Txt variant="labelM" style={styles.tabular}>
          {watch.time}
        </Txt>
      </View>
      <View style={styles.watchStatus}>
        <View style={styles.watchRing}>
          <View style={styles.watchRingScale}>
            <EtaRing size="large" value={watch.minutes} progress={watch.share} />
          </View>
        </View>
        <Txt variant="labelL" align="center">
          {watch.title}
        </Txt>
        <Txt variant="metaS" tone="secondary" align="center">
          {watch.detail}
        </Txt>
      </View>
      <Pressable
        onPress={onMessage}
        accessibilityRole="button"
        accessibilityLabel={`${watch.message} Elena`}
        style={({ pressed }) => [styles.watchButton, { backgroundColor: colors.bg.elevated }, pressed && styles.pressed]}
      >
        <Icon name="chat-circle-dots" size={16} color={colors.text.primary} />
        <Txt variant="labelL">{watch.message}</Txt>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  tabular: { fontVariant: ['tabular-nums'] },
  pressed: { transform: [{ scale: 0.98 }] },
  gap2: { gap: 2 },
  between: { justifyContent: 'space-between' },
  rowBetween: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  header: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  hero: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  route: { gap: 6 },
  bar: { justifyContent: 'center' },
  track: { position: 'absolute', left: 0, right: 0, height: 6, borderRadius: 3 },
  car: { position: 'absolute', top: 0, borderWidth: 2, alignItems: 'center', justifyContent: 'center' },
  widget: { height: 170, borderRadius: 24, borderWidth: 0.5, padding: 16, overflow: 'hidden' },
  photoWidget: { width: 170, height: 170, borderRadius: 24, overflow: 'hidden', padding: 14, justifyContent: 'space-between' },
  photoScrim: { position: 'absolute', left: 0, right: 0, top: 50, bottom: 0 },
  photoTop: { flexDirection: 'row', justifyContent: 'flex-end' },
  tag: { height: 27, borderRadius: 999, borderWidth: 0.5, paddingLeft: 10, paddingRight: 12, flexDirection: 'row', alignItems: 'center', gap: 4 },
  rides: { flexDirection: 'row', gap: 8 },
  ride: { flex: 1, gap: 2 },
  // Figma: the glyph, a 4pt spacer, the name and the minutes, 2 apart.
  rideName: { marginTop: 6 },
  hint: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  online: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  dot: { width: 8, height: 8, borderRadius: 4 },
  disc40: { width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center' },
  activity: { width: 370, borderRadius: 24, borderWidth: 0.5, paddingVertical: 14, paddingHorizontal: 16, gap: 10 },
  compact: { width: 216, height: 37, borderRadius: 18.5, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingLeft: 12, paddingRight: 10 },
  minimal: { width: 37, height: 37, borderRadius: 18.5, alignItems: 'center', justifyContent: 'center' },
  minimalRing: { width: 29, height: 29, alignItems: 'center', justifyContent: 'center' },
  expanded: { width: 370, height: 152, borderRadius: 44, paddingTop: 14, paddingHorizontal: 20, paddingBottom: 20, gap: 10 },
  alertIsland: { height: 148 },
  alertBody: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  inline: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  circle: { width: 76, height: 76, borderRadius: 38, backgroundColor: SYSTEM.white16 },
  circleRing: { position: 'absolute', left: 6, top: 6, width: 64, height: 64 },
  circleText: { position: 'absolute', left: 0, right: 0, alignItems: 'center' },
  rect: { width: 172, height: 76, justifyContent: 'center', gap: 2 },
  rectBar: { height: 10, justifyContent: 'center' },
  rectFill: { position: 'absolute', left: 0, height: 5, borderRadius: 2.5 },
  device: { width: 300, height: 430 },
  display: { position: 'absolute', left: 46, top: 91, width: 208, height: 248, borderRadius: 36, overflow: 'hidden' },
  face: { width: 208, height: 248 },
  watchHeader: { position: 'absolute', left: 14, top: 10, width: 180, flexDirection: 'row', justifyContent: 'space-between' },
  watchStatus: { position: 'absolute', left: 14, top: 45, width: 180, alignItems: 'center', gap: 4 },
  watchRing: { width: 84, height: 84, alignItems: 'center', justifyContent: 'center' },
  watchRingScale: { transform: [{ scale: 0.7 }] },
  watchButton: { position: 'absolute', left: 14, top: 194, width: 180, height: 40, borderRadius: 20, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6 },
});
