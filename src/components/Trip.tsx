import type { ReactNode } from 'react';
import { Pressable, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import Svg, { Circle, Path } from 'react-native-svg';
import { Image, type ImageProps } from 'expo-image';
import { withHaptic } from '@/motion/haptics';
import { useTheme } from '@/theme/ThemeProvider';
import { fonts } from '@/theme/tokens';
import { Button } from './Button';
import { Chip } from './Chip';
import { Icon, type IconName } from './Icon';
import { IconButton } from './IconButton';
import { IconTile } from './IconTile';
import { Txt } from './Txt';
import { cardRole } from './a11y';

/**
 * Figma section "Beckon · Trip" 18062:602: the Live Bar, the ETA Ring, Trip Progress (with its Progress Bar), the Driver Card, the PIN
 * Card, the Safety Button and Safety Rows, the Share Trip Row, Rating, the Tip Selector and the Receipt Rows.
 */

type Photo = ImageProps['source'];

/** A ring from 12 o'clock, clockwise: the arc's path for `share` (0–1) of a circle of radius `r` around (`c`, `c`). */
export function arcPath(c: number, r: number, share: number) {
  const s = Math.max(0, Math.min(0.9999, share));
  const a = -Math.PI / 2 + s * 2 * Math.PI;
  const x = c + r * Math.cos(a);
  const y = c + r * Math.sin(a);
  return `M${c} ${c - r}A${r} ${r} 0 ${s > 0.5 ? 1 : 0} 1 ${x.toFixed(2)} ${y.toFixed(2)}`;
}

type RingProps = {
  /** The figure in the middle ("3", "13"; Figma `Minutes`). */
  value: string;
  /** "min" (or "sec" on the Driver Request Card's countdown). */
  unit?: string;
  /** Share of the ring that's filled, from 12 o'clock clockwise (Figma's arc: 0.65). */
  progress?: number;
  /** Small 40 (Label/M over a Medium 9 unit), Large 120 (ETA/L over Meta/S), or Countdown 44 (ETA/Time S, the request card's). */
  size?: 'small' | 'large' | 'countdown';
};

/** Diameter, ring thickness (Figma's inner radius: 0.84 / 0.9 / 0.86) and type for each size. */
const RING = {
  small: { box: 40, thick: 3.2, value: 'labelM', unit: 'tiny' },
  large: { box: 120, thick: 6, value: 'etaL', unit: 'metaS' },
  countdown: { box: 44, thick: 3.08, value: 'etaTimeS', unit: 'tiny' },
} as const;

/**
 * Figma `ETA Ring` 18072:730 (Size = Small | Large; `Minutes`): a `border/default` track with an Apple Blue `bg/brand-solid` arc from 12
 * o'clock (flat ends) for the share of the wait, and the minutes over "min" (`text/secondary`) in the middle. The Driver Request Card's
 * 15-second countdown is the same drawing at 44 (`size="countdown"`, unit "sec").
 */
export function EtaRing({ value, unit = 'min', progress = 0.65, size = 'small' }: RingProps) {
  const { colors } = useTheme();
  const spec = RING[size];
  const c = spec.box / 2;
  const r = c - spec.thick / 2;
  return (
    <View style={{ width: spec.box, height: spec.box, alignItems: 'center', justifyContent: 'center' }} accessibilityRole="text" accessibilityLabel={`${value} ${unit}`}>
      <Svg width={spec.box} height={spec.box} style={StyleSheet.absoluteFill}>
        <Circle cx={c} cy={c} r={r} fill="none" stroke={colors.border.default} strokeWidth={spec.thick} />
        {progress > 0 ? <Path d={arcPath(c, r, progress)} fill="none" stroke={colors.bg.brandSolid} strokeWidth={spec.thick} strokeLinecap="butt" /> : null}
      </Svg>
      <Txt variant={spec.value} align="center" style={size === 'large' ? styles.ringLargeValue : size === 'countdown' ? styles.ringCountdownValue : undefined}>
        {value}
      </Txt>
      {spec.unit === 'tiny' ? (
        <Txt tone="secondary" align="center" style={styles.tinyUnit}>
          {unit}
        </Txt>
      ) : (
        <Txt variant="metaS" tone="secondary" align="center">
          {unit}
        </Txt>
      )}
    </View>
  );
}

export type LiveBarState = 'driverOnTheWay' | 'onTrip';

type LiveBarProps = {
  /** Figma `State`: Driver on the way (the `car` tile) or On trip (the `navigation-arrow` tile). */
  state: LiveBarState;
  /** "Elena arrives in 3 min" / "Arriving at SEA 4:54 PM" (Label/L) */
  title: string;
  /** "CDR 2471 · Silver hybrid sedan" / "13 min · 6.9 mi left · via I-5 S" (Meta/S) */
  subtitle: string;
  /** The ETA Ring's minutes (Figma `Minutes`: 3, 13). */
  minutes: number;
  progress?: number;
  onPress?: () => void;
};

/**
 * Figma `Live Bar` 18051:1191 (State = Driver on the way | On trip): the 362 × 64 bar that floats 12pt above the rider tab bar on every
 * rider tab while a ride is live (`bg/elevated`, r22, 0.5pt hairline, 0 8 24 black 12% + 0 1 3 black 6%; 12 / 14 / 12 / 12 padding, 12
 * gaps): a 40pt `bg/surface` tile with the 22pt Fill glyph in `icon/brand`, the title over the subtitle (each on one line) and a small
 * ETA Ring.
 */
export function LiveBar({ state, title, subtitle, minutes, progress = 0.65, onPress }: LiveBarProps) {
  const { colors, effects } = useTheme();
  return (
    <Pressable
      onPress={withHaptic(onPress)}
      disabled={!onPress}
      accessibilityRole={cardRole(!!onPress, false)}
      accessibilityLabel={`${title}. ${subtitle}`}
      style={({ pressed }) => [styles.live, { backgroundColor: colors.bg.elevated, borderColor: colors.border.default }, effects.shadowLive, pressed && styles.pressed]}
    >
      <IconTile icon={state === 'onTrip' ? 'navigation-arrow-fill' : 'car-fill'} iconSize={22} />
      <View style={styles.text1}>
        <Txt variant="labelL" numberOfLines={1}>
          {title}
        </Txt>
        <Txt variant="metaS" tone="secondary" numberOfLines={1}>
          {subtitle}
        </Txt>
      </View>
      <EtaRing value={String(minutes)} progress={progress} />
    </Pressable>
  );
}

/**
 * Figma `Progress Bar` 20112:10409 (Progress = 0–100% in 5% steps): a 6pt `chart/track` capsule with a `bg/brand` fill for `progress`
 * (0–1) of its width. Trip Progress nests it.
 */
export function ProgressBar({ progress, style }: { progress: number; style?: StyleProp<ViewStyle> }) {
  const { colors } = useTheme();
  const share = Math.max(0, Math.min(1, progress));
  return (
    <View style={[styles.bar, { backgroundColor: colors.chart.track }, style]} accessibilityRole="progressbar" accessibilityValue={{ min: 0, max: 100, now: Math.round(share * 100) }}>
      {share > 0 ? <View style={[styles.barFill, { width: `${share * 100}%`, backgroundColor: colors.bg.brand }]} /> : null}
    </View>
  );
}

export type TripState = 'arriving' | 'here' | 'onTrip' | 'arrived';

/** Figma's default Progress per `State` (Arriving 15%, Here 100%, On trip 50%, Arrived 100%). */
export const TRIP_PROGRESS: Record<TripState, number> = { arriving: 0.15, here: 1, onTrip: 0.5, arrived: 1 };

type TripProgressProps = {
  state?: TripState;
  /** "4:28 PM" (Number/S) */
  time: string;
  /** "Pickup at 11th Ave & E Pine St" (Meta/M, baseline-aligned with the time) */
  label: string;
  /** "4 min · 0.5 mi away" (Meta/S) */
  remaining: string;
  /** 0–1; defaults to the state's Figma value. */
  progress?: number;
};

/**
 * Figma `Trip Progress` 18072:798 (State = Arriving | Here | On trip | Arrived): the time (Number/S) and its label (Meta/M
 * `text/secondary`) on one baseline, 8 apart; the Progress Bar 10pt below; the remaining time and distance (Meta/S) 10pt below that.
 */
export function TripProgress({ state = 'arriving', time, label, remaining, progress }: TripProgressProps) {
  return (
    <View style={styles.trip}>
      <View style={styles.headline}>
        <Txt variant="numberS">{time}</Txt>
        <Txt variant="metaM" tone="secondary" numberOfLines={1} style={styles.flexShrink}>
          {label}
        </Txt>
      </View>
      <ProgressBar progress={progress ?? TRIP_PROGRESS[state]} />
      <Txt variant="metaS" tone="secondary">
        {remaining}
      </Txt>
    </View>
  );
}

type DriverCardProps = {
  /** Figma `Name`: "Elena Ruiz" */
  name: string;
  /** Figma `Details` (after the star): "4.97 · 2,140 rides" */
  details: string;
  /** Figma `Plate`: "CDR 2471" (Number/S) */
  plate: string;
  /** Figma `Vehicle`: "Silver hybrid sedan" */
  vehicle: string;
  /** Figma `Message`: "Message Elena" */
  message?: string;
  photo: Photo;
  onMessage?: () => void;
  onCall?: () => void;
  style?: StyleProp<ViewStyle>;
};

/**
 * Figma `Driver Card` 18072:799: Elena on `bg/surface` (r20, hairline, 16pt padding, 14 gaps): a 52pt photo; the name (Label/L) with a
 * 12pt `star-fill` and "4.97 · 2,140 rides" (Meta/S); the plate (Number/S) and the car (Meta/M). Below, the lifted Message pill (44pt,
 * `chat-circle-dots` and Meta/M `text/secondary`) beside the lifted round Call (44).
 */
export function DriverCard({ name, details, plate, vehicle, message = `Message ${name.split(' ')[0]}`, photo, onMessage, onCall, style }: DriverCardProps) {
  const { colors, effects } = useTheme();
  return (
    <View style={[styles.driver, { backgroundColor: colors.bg.surface, borderColor: colors.border.default }, style]}>
      <View style={styles.driverTop}>
        <Image source={photo} style={styles.driverPhoto} contentFit="cover" accessibilityIgnoresInvertColors />
        <View style={styles.driverText}>
          <View style={styles.nameRow}>
            <Txt variant="labelL" numberOfLines={1}>
              {name}
            </Txt>
            <View style={styles.meta}>
              <Icon name="star-fill" size={12} color={colors.icon.primary} />
              <Txt variant="metaS" tone="secondary">
                {details}
              </Txt>
            </View>
          </View>
          <Txt variant="numberS">{plate}</Txt>
          <Txt variant="metaM" tone="secondary">
            {vehicle}
          </Txt>
        </View>
      </View>
      <View style={styles.actions}>
        <Pressable
          onPress={withHaptic(onMessage)}
          accessibilityRole="button"
          style={({ pressed }) => [styles.message, { backgroundColor: colors.bg.elevated, borderColor: colors.border.default }, effects.lift, pressed && styles.pressed]}
        >
          <Icon name="chat-circle-dots" size={18} color={colors.icon.primary} />
          <Txt variant="metaM" tone="secondary" numberOfLines={1}>
            {message}
          </Txt>
        </Pressable>
        <IconButton icon="phone" variant="lifted" size={44} iconSize={18} accessibilityLabel={`Call ${name}`} onPress={onCall} />
      </View>
    </View>
  );
}

type PinCardProps = {
  /** Figma `Title`: "Your PIN" */
  title?: string;
  /** Figma `Body`: "Read it out so Elena can start the trip" */
  body: string;
  /** Figma `Digit 1–4`: "2814" */
  pin: string;
};

/**
 * Figma `PIN Card` 20067:545: `bg/surface` (r20, hairline, 16pt padding, 16 gap): the title (Label/L) over the body (Meta/S), and the
 * four digits in 36 × 44 `bg/elevated` cells (r12, hairline, 6 apart, Number/S).
 */
export function PinCard({ title = 'Your PIN', body, pin }: PinCardProps) {
  const { colors } = useTheme();
  return (
    <View style={[styles.pin, { backgroundColor: colors.bg.surface, borderColor: colors.border.default }]} accessible accessibilityLabel={`${title}: ${pin.split('').join(' ')}. ${body}`}>
      <View style={styles.pinText}>
        <Txt variant="labelL">{title}</Txt>
        <Txt variant="metaS" tone="secondary">
          {body}
        </Txt>
      </View>
      <View style={styles.digits}>
        {pin.split('').map((d, i) => (
          <View key={i} style={[styles.cell, { backgroundColor: colors.bg.elevated, borderColor: colors.border.default }]}>
            <Txt variant="numberS">{d}</Txt>
          </View>
        ))}
      </View>
    </View>
  );
}

/**
 * Figma `Safety Button` 20067:747 (Style = Icon | Label): the lifted shield (`bg/elevated`, hairline, `Shadow/Card`) with the
 * `shield-check` Fill glyph in `icon/brand`: a 44pt circle (22pt glyph), or a 40pt pill with "Safety" (Label/M).
 */
export function SafetyButton({ label, onPress }: { label?: string; onPress?: () => void }) {
  const { colors, effects } = useTheme();
  if (!label) {
    return <IconButton icon="shield-check-fill" variant="lifted" size={44} iconSize={22} color={colors.icon.brand} accessibilityLabel="Safety" onPress={onPress} />;
  }
  return (
    <Pressable
      onPress={withHaptic(onPress)}
      accessibilityRole="button"
      style={({ pressed }) => [styles.safety, { backgroundColor: colors.bg.elevated, borderColor: colors.border.default }, effects.lift, pressed && styles.pressed]}
    >
      <Icon name="shield-check-fill" size={18} color={colors.icon.brand} />
      <Txt variant="labelM">{label}</Txt>
    </Pressable>
  );
}

type DetailRowProps = {
  icon: IconName;
  iconColor?: string;
  title: string;
  subtitle?: string;
  /** Figma `Divider`: a 0.5pt `border/default` line from the text to the right edge (turn it off on the last row). */
  divider?: boolean;
  /** The chevron (pressable rows). */
  chevron?: boolean;
  trailing?: ReactNode;
  onPress?: () => void;
};

/**
 * The 64pt detail row the Trip rows share (Safety Row, Share Trip Row; Request's Payment and Schedule rows have the same shape): a
 * 40pt `bg/tile` icon tile (r12, hairline, 20pt glyph), the title (Label/L) over the subtitle (Meta/S), and a trailing chevron or
 * control, 12 apart, on `bg/surface`.
 */
export function DetailRow({ icon, iconColor, title, subtitle, divider, chevron, trailing, onPress }: DetailRowProps) {
  const { colors } = useTheme();
  const body = (
    <>
      <View style={[styles.tile, { backgroundColor: colors.bg.tile, borderColor: colors.border.default }]}>
        <Icon name={icon} size={20} color={iconColor ?? colors.icon.primary} />
      </View>
      <View style={styles.text1}>
        <Txt variant="labelL" numberOfLines={1}>
          {title}
        </Txt>
        {subtitle ? (
          <Txt variant="metaS" tone="secondary" numberOfLines={1}>
            {subtitle}
          </Txt>
        ) : null}
      </View>
      {trailing}
      {chevron ? <Icon name="caret-right" size={16} color={colors.icon.tertiary} /> : null}
      {divider ? <View style={[styles.rowDivider, { left: 52, backgroundColor: colors.border.default }]} /> : null}
    </>
  );
  if (!onPress) return <View style={[styles.detail, { backgroundColor: colors.bg.surface }]}>{body}</View>;
  return (
    <Pressable
      onPress={withHaptic(onPress)}
      accessibilityRole={cardRole(true, !!trailing)}
      accessibilityLabel={subtitle ? `${title}, ${subtitle}` : title}
      style={({ pressed }) => [styles.detail, { backgroundColor: colors.bg.surface }, pressed && styles.pressedRow]}
    >
      {body}
    </Pressable>
  );
}

export type SafetyRowType = 'emergency' | 'ridePin' | 'trustedContact';

const SAFETY: Record<SafetyRowType, { icon: IconName; title: string; subtitle: string }> = {
  emergency: { icon: 'siren-fill', title: 'Call 911', subtitle: 'Emergency help with your live location' },
  ridePin: { icon: 'seal-check', title: 'Ride PIN', subtitle: 'Ask for a PIN before every ride' },
  trustedContact: { icon: 'users', title: 'Trusted contacts', subtitle: 'Jordan Okafor' },
};

/**
 * Figma `Safety Row` 20067:778 (Type = Emergency | Ride PIN | Trusted contact; `Divider`): the Safety toolkit's rows. Emergency's
 * `siren` (Fill) is `icon/danger`; the others are `icon/primary`. Override the copy with `title` / `subtitle`.
 */
export function SafetyRow({ type, title, subtitle, divider = true, onPress }: { type: SafetyRowType; title?: string; subtitle?: string; divider?: boolean; onPress?: () => void }) {
  const { colors } = useTheme();
  const s = SAFETY[type];
  return (
    <DetailRow
      icon={s.icon}
      iconColor={type === 'emergency' ? colors.icon.danger : undefined}
      title={title ?? s.title}
      subtitle={subtitle ?? s.subtitle}
      divider={divider}
      chevron
      onPress={onPress ?? (() => {})}
    />
  );
}

type ShareTripRowProps = {
  /** Figma `State`: Off (a lifted "Share" button) or Sharing (the link and a lifted copy button; the glyph turns `icon/brand`). */
  state: 'off' | 'sharing';
  title?: string;
  subtitle?: string;
  onShare?: () => void;
  onCopy?: () => void;
};

/**
 * Figma `Share Trip Row` 20067:854 (State = Off | Sharing): "Share trip status · Send your live trip to a trusted contact" with the
 * Secondary Small "Share", or "Shared with Jordan · beckon.app/t/7Q2K" with the 36pt lifted copy button.
 */
export function ShareTripRow({ state, title, subtitle, onShare, onCopy }: ShareTripRowProps) {
  const { colors } = useTheme();
  const sharing = state === 'sharing';
  return (
    <DetailRow
      icon="share-network"
      iconColor={sharing ? colors.icon.brand : undefined}
      title={title ?? (sharing ? 'Shared with Jordan' : 'Share trip status')}
      subtitle={subtitle ?? (sharing ? 'beckon.app/t/7Q2K' : 'Send your live trip to a trusted contact')}
      trailing={
        sharing ? (
          <IconButton icon="copy" variant="lifted" size={36} iconSize={18} accessibilityLabel="Copy the link" onPress={onCopy} />
        ) : (
          <Button label="Share" variant="secondary" size="small" onPress={onShare} />
        )
      }
    />
  );
}

type RatingProps = {
  /** Stars filled (0 = Figma's Empty state). */
  stars: number;
  onRate?: (stars: number) => void;
  /** The compliment chips, in order. */
  compliments?: readonly string[];
  /** The selected ones (inverse). */
  selected?: readonly string[];
  onToggle?: (compliment: string) => void;
};

/** Figma's compliments ("Smooth driving" and "Helped with bags" are Maya's picks for Elena). */
export const COMPLIMENTS = ['Smooth driving', 'Helped with bags', 'Clean car', 'Great conversation'] as const;

/**
 * Figma `Rating` 20067:915 (State = Rated | Empty): five 36pt stars 10 apart (`star-fill` in `icon/primary`, or `star` in
 * `icon/tertiary`), then the compliment chips (Large; selected = inverse) wrapping and centred, 8 apart, 20 below.
 */
export function Rating({ stars, onRate, compliments = COMPLIMENTS, selected = [], onToggle }: RatingProps) {
  const { colors } = useTheme();
  return (
    <View style={styles.rating}>
      <View style={styles.stars} accessibilityRole="adjustable" accessibilityLabel={`${stars} of 5 stars`}>
        {[1, 2, 3, 4, 5].map((n) => (
          <Pressable key={n} onPress={onRate ? withHaptic(() => onRate(n), 'tick') : undefined} disabled={!onRate} accessibilityLabel={`${n} star${n > 1 ? 's' : ''}`} hitSlop={4}>
            <Icon name={n <= stars ? 'star-fill' : 'star'} size={36} color={n <= stars ? colors.icon.primary : colors.icon.tertiary} />
          </Pressable>
        ))}
      </View>
      <View style={styles.compliments}>
        {compliments.map((c) => (
          <Chip key={c} label={c} size="large" tone={selected.includes(c) ? 'selected' : 'neutral'} onPress={onToggle ? () => onToggle(c) : undefined} />
        ))}
      </View>
    </View>
  );
}

type TipSelectorProps = {
  /** The options' labels: "$3", "$5", "$6", "Custom" (Figma's order). */
  options?: readonly string[];
  selected: string;
  onSelect?: (option: string) => void;
};

/**
 * Figma `Tip Selector` 20067:952 (Selected = $3 | $5 | $6 | Custom; $6 by default): four 56pt options sharing the row, 8 apart, r16.
 * Lifted (`bg/elevated`, hairline, `Shadow/Card`) with Label/L; the selected one is inverse.
 */
export function TipSelector({ options = ['$3', '$5', '$6', 'Custom'], selected, onSelect }: TipSelectorProps) {
  const { colors, effects } = useTheme();
  return (
    <View style={styles.tips} accessibilityRole="radiogroup">
      {options.map((o) => {
        const on = o === selected;
        return (
          <Pressable
            key={o}
            onPress={onSelect ? withHaptic(() => onSelect(o), 'tick') : undefined}
            accessibilityRole="radio"
            aria-checked={on}
            style={({ pressed }) => [
              styles.tip,
              on ? { backgroundColor: colors.bg.inverse } : [{ backgroundColor: colors.bg.elevated, borderColor: colors.border.default, borderWidth: 0.5 }, effects.lift],
              pressed && styles.pressed,
            ]}
          >
            <Txt variant="labelL" tone={on ? 'onInverse' : 'primary'}>
              {o}
            </Txt>
          </Pressable>
        );
      })}
    </View>
  );
}

type ReceiptRowProps =
  | { type?: 'line'; label: string; value: string }
  | { type: 'total'; label?: string; value: string }
  | { type: 'payment'; label: string; value: string; icon?: IconName };

/**
 * Figma `Receipt Row` 20067:964 (Type = Line | Total | Payment): a 36pt line (Meta/M label in `text/secondary`, value in
 * `text/primary`, "Trip fare · Standard $38.20", "Tip for Elena $6.00"); the Total (Title/XS, a 0.5pt `border/default` line on top,
 * "$44.20"); the payment line (`credit-card`, "Card •• 4417 · Personal", "4:56 PM" in Meta/S).
 */
export function ReceiptRow(props: ReceiptRowProps) {
  const { colors } = useTheme();
  if (props.type === 'total') {
    return (
      <View style={[styles.receiptTotal, { borderTopColor: colors.border.default }]}>
        <Txt variant="titleXS" style={styles.flex}>
          {props.label ?? 'Total'}
        </Txt>
        <Txt variant="titleXS">{props.value}</Txt>
      </View>
    );
  }
  if (props.type === 'payment') {
    return (
      <View style={styles.receiptLine}>
        <Icon name={props.icon ?? 'credit-card'} size={20} color={colors.icon.primary} />
        <Txt variant="metaM" style={styles.flex} numberOfLines={1}>
          {props.label}
        </Txt>
        <Txt variant="metaS" tone="secondary">
          {props.value}
        </Txt>
      </View>
    );
  }
  return (
    <View style={styles.receiptLine}>
      <Txt variant="metaM" tone="secondary" style={styles.flex}>
        {props.label}
      </Txt>
      <Txt variant="metaM">{props.value}</Txt>
    </View>
  );
}

const styles = StyleSheet.create({
  pressed: { opacity: 0.85 },
  pressedRow: { opacity: 0.6 },
  flex: { flex: 1 },
  flexShrink: { flexShrink: 1 },
  text1: { flex: 1, gap: 1 },
  meta: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  ringLargeValue: { marginBottom: -4 },
  ringCountdownValue: { marginBottom: -2 },
  tinyUnit: { fontFamily: fonts.medium, fontSize: 9, lineHeight: 11 },
  live: { height: 64, borderRadius: 22, borderWidth: 0.5, paddingVertical: 12, paddingLeft: 12, paddingRight: 14, flexDirection: 'row', alignItems: 'center', gap: 12 },
  bar: { height: 6, borderRadius: 3, overflow: 'hidden' },
  barFill: { height: 6, borderRadius: 3 },
  trip: { gap: 10 },
  headline: { flexDirection: 'row', alignItems: 'baseline', gap: 8 },
  driver: { borderRadius: 20, borderWidth: 0.5, padding: 16, gap: 14 },
  driverTop: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  driverPhoto: { width: 52, height: 52, borderRadius: 26 },
  driverText: { flex: 1, gap: 2 },
  nameRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  actions: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  message: { flex: 1, height: 44, borderRadius: 22, borderWidth: 0.5, paddingHorizontal: 16, flexDirection: 'row', alignItems: 'center', gap: 8 },
  pin: { borderRadius: 20, borderWidth: 0.5, padding: 16, gap: 16, flexDirection: 'row', alignItems: 'center' },
  pinText: { flex: 1, gap: 2 },
  digits: { flexDirection: 'row', gap: 6 },
  cell: { width: 36, height: 44, borderRadius: 12, borderWidth: 0.5, alignItems: 'center', justifyContent: 'center' },
  safety: { height: 40, borderRadius: 20, borderWidth: 0.5, paddingLeft: 12, paddingRight: 16, flexDirection: 'row', alignItems: 'center', gap: 6, alignSelf: 'flex-start' },
  detail: { minHeight: 64, paddingVertical: 12, flexDirection: 'row', alignItems: 'center', gap: 12 },
  tile: { width: 40, height: 40, borderRadius: 12, borderWidth: 0.5, alignItems: 'center', justifyContent: 'center' },
  rowDivider: { position: 'absolute', right: 0, bottom: 0, height: 0.5 },
  rating: { gap: 20, alignItems: 'center' },
  stars: { flexDirection: 'row', gap: 10 },
  compliments: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 8 },
  tips: { flexDirection: 'row', gap: 8 },
  tip: { flex: 1, height: 56, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
  receiptLine: { minHeight: 36, paddingVertical: 8, flexDirection: 'row', alignItems: 'center', gap: 12 },
  receiptTotal: { paddingTop: 12, paddingBottom: 8, borderTopWidth: 0.5, flexDirection: 'row', alignItems: 'center', gap: 12 },
});
