import type { ReactNode } from 'react';
import { Pressable, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Circle, Path } from 'react-native-svg';
import { withHaptic } from '@/motion/haptics';
import { useTheme } from '@/theme/ThemeProvider';
import { Button } from './Button';
import { Icon, type IconName } from './Icon';
import { Txt } from './Txt';
import { cardRole } from './a11y';

/**
 * Figma section "Beckon · Request" 20063:484: the "Where to?" field, place rows and chips, ride types and options, the trip route card,
 * the fare breakdown, payment, stop and schedule rows, and the Confirm Bar.
 */

export type RideType = 'standard' | 'comfort' | 'xl';

/** The side-view glyphs on a 256 grid: 16-wide round strokes and two wheels (Figma `Vehicle Glyph` 20063:485; no makes, no badges). */
const VEHICLES: Record<RideType, { strokes: string[]; wheelY: number }> = {
  standard: {
    strokes: [
      'M54 172H32C26 172 22 168 22 162V146C22 136 30 130 40 128L78 122L106 94C111 89 117 86 124 86H164C171 86 177 89 181 95L203 124L216 127C227 130 234 138 234 148V162C234 168 230 172 224 172H206',
      'M98 172H162',
      'M80 122H203',
      'M146 86V122',
    ],
    wheelY: 172,
  },
  comfort: {
    strokes: [
      'M54 174H32C26 174 22 170 22 164V140C22 131 28 125 37 123L70 118L94 82C98 76 104 72 112 72H186C194 72 200 76 203 83L220 118C229 122 234 129 234 138V164C234 170 230 174 224 174H206',
      'M98 174H162',
      'M70 118H220',
      'M146 72V118',
    ],
    wheelY: 174,
  },
  xl: {
    strokes: ['M54 176H32C26 176 22 172 22 166V118L56 76C61 70 67 66 75 66H212C224 66 234 76 234 88V166C234 172 230 176 224 176H206', 'M98 176H162', 'M50 112H234', 'M104 66V112', 'M168 66V112'],
    wheelY: 176,
  },
};

/**
 * Figma `Vehicle Glyph` 20063:485 (Type = Standard | Comfort | XL): a simple side-view car, sedan or van in `icon/primary` (40pt; 52 in
 * the Ride Type Tile, 44 in the Ride Option Row). No real models, makes or badges.
 */
export function VehicleGlyph({ type = 'standard', size = 40, color }: { type?: RideType; size?: number; color?: string }) {
  const { colors } = useTheme();
  const v = VEHICLES[type];
  const ink = color ?? colors.icon.primary;
  return (
    <Svg width={size} height={size} viewBox="0 0 256 256" accessibilityLabel={`${RIDE_NAMES[type]} vehicle`}>
      {v.strokes.map((d) => (
        <Path key={d} d={d} fill="none" stroke={ink} strokeWidth={16} strokeLinecap="round" strokeLinejoin="round" />
      ))}
      <Circle cx={76} cy={v.wheelY} r={20} fill="none" stroke={ink} strokeWidth={16} />
      <Circle cx={184} cy={v.wheelY} r={20} fill="none" stroke={ink} strokeWidth={16} />
    </Svg>
  );
}

/** Each ride type's name as the kit writes it. */
export const RIDE_NAMES: Record<RideType, string> = { standard: 'Standard', comfort: 'Comfort', xl: 'XL' };

type WhereToProps = {
  /** Figma `State`: Default ("Where to?" with the Now chip) or Typing (the query, a caret, the clear button, a `border/brand` ring). */
  state?: 'default' | 'typing';
  /** The placeholder ("Where to?") or, typing, the query ("SEA"). */
  text?: string;
  /** The schedule chip's label ("Now"). */
  when?: string;
  onPress?: () => void;
  onWhen?: () => void;
  onClear?: () => void;
  style?: StyleProp<ViewStyle>;
};

/**
 * Figma `Where To Field` 20063:499 (State = Default | Typing): the lifted 362pt pill (`bg/elevated`, 0.5pt hairline, `Shadow/Card`,
 * r999; 8 / 8 / 8 / 18 padding, 12 gap): a 22pt magnifier, "Where to?" in Title/XS and the schedule chip (40pt `bg/canvas` pill with a
 * hairline: `clock`, "Now" in Label/M, `caret-down`). Typing: the query with a blue caret, a 20pt `x-circle` (`icon/tertiary`) and a
 * 1.5pt `border/brand` ring.
 */
export function WhereToField({ state = 'default', text, when = 'Now', onPress, onWhen, onClear, style }: WhereToProps) {
  const { colors, effects } = useTheme();
  const typing = state === 'typing';
  return (
    <Pressable
      onPress={withHaptic(onPress)}
      disabled={!onPress}
      accessibilityRole={cardRole(!!onPress, !typing && !!onWhen)}
      accessibilityLabel={typing ? `Search, ${text ?? ''}` : (text ?? 'Where to?')}
      style={({ pressed }) => [
        styles.where,
        { backgroundColor: colors.bg.elevated },
        typing ? { borderWidth: 1.5, borderColor: colors.border.brand } : { borderWidth: 0.5, borderColor: colors.border.default },
        effects.lift,
        pressed && styles.pressed,
        style,
      ]}
    >
      <Icon name="magnifying-glass" size={22} color={colors.icon.primary} />
      {typing ? (
        <View style={styles.query}>
          <Txt variant="titleXS" numberOfLines={1}>
            {text}
          </Txt>
          <View style={[styles.caret, { backgroundColor: colors.bg.brand }]} />
        </View>
      ) : (
        <Txt variant="titleXS" numberOfLines={1} style={styles.flex}>
          {text ?? 'Where to?'}
        </Txt>
      )}
      {typing ? (
        <Pressable onPress={onClear} hitSlop={12} accessibilityRole="button" accessibilityLabel="Clear">
          <Icon name="x-circle" size={20} color={colors.icon.tertiary} />
        </Pressable>
      ) : (
        <Pressable
          onPress={withHaptic(onWhen)}
          disabled={!onWhen}
          accessibilityRole="button"
          accessibilityLabel={`Pickup time, ${when}`}
          style={({ pressed }) => [styles.when, { backgroundColor: colors.bg.canvas, borderColor: colors.border.default }, pressed && styles.pressed]}
        >
          <Icon name="clock" size={16} color={colors.icon.primary} />
          <Txt variant="labelM">{when}</Txt>
          <Icon name="caret-down" size={14} color={colors.icon.secondary} />
        </Pressable>
      )}
    </Pressable>
  );
}

export type PlaceType = 'home' | 'work' | 'recent' | 'airport' | 'suggestion';

const PLACE_ICONS: Record<PlaceType, IconName> = { home: 'house', work: 'briefcase', recent: 'clock', airport: 'airplane-takeoff', suggestion: 'sparkle-fill' };

type PlaceRowProps = {
  /** Figma `Type`: the glyph (Home `house`, Work `briefcase`, Recent `clock`, Airport `airplane-takeoff`, Suggestion `sparkle` Fill in blue). */
  type: PlaceType;
  /** "Pike Place Market" (Label/L) */
  title: string;
  /** "85 Pike St" (Meta/S) */
  subtitle?: string;
  /** "1.1 mi", "26 min" (Meta/S, right) */
  trailing?: string;
  /** Figma `Side padding`: 16 (rows stacked straight in a card; the default) or 0 (in a card with its own 16pt padding). */
  sidePadding?: 0 | 16;
  /** Override the glyph. */
  icon?: IconName;
  onPress?: () => void;
};

/**
 * Figma `Place Row` 20063:536 (Type × Side padding): 56pt, a 40pt `bg/tile` icon circle (hairline, 20pt glyph), the title (Label/L) over
 * the address (Meta/S `text/secondary`), and an optional distance or time on the right, 14 apart. Text truncates on one line.
 */
export function PlaceRow({ type, title, subtitle, trailing, sidePadding = 16, icon, onPress }: PlaceRowProps) {
  const { colors } = useTheme();
  const body = (
    <>
      <View style={[styles.circle, { backgroundColor: colors.bg.tile, borderColor: colors.border.default }]}>
        <Icon name={icon ?? PLACE_ICONS[type]} size={20} color={type === 'suggestion' ? colors.icon.brand : colors.icon.primary} />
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
      {trailing ? (
        <Txt variant="metaS" tone="secondary">
          {trailing}
        </Txt>
      ) : null}
    </>
  );
  const row = [styles.place, { paddingHorizontal: sidePadding }];
  if (!onPress) return <View style={row}>{body}</View>;
  return (
    <Pressable onPress={withHaptic(onPress)} accessibilityRole="button" style={({ pressed }) => [row, pressed && styles.pressedRow]}>
      {body}
    </Pressable>
  );
}

export type QuickPlace = 'home' | 'work' | 'sea';

const QUICK: Record<QuickPlace, { icon: IconName; label: string }> = {
  home: { icon: 'house', label: 'Home' },
  work: { icon: 'briefcase', label: 'Work' },
  sea: { icon: 'airplane-takeoff', label: 'SEA Departures' },
};

/**
 * Figma `Quick Place Chip` 20063:547 (Place = Home | Work | SEA Departures): a 40pt `bg/surface` pill with the hairline (12 / 14 sides,
 * 6 gap), an 18pt glyph and Label/M. The chips under "Where to?" on Home.
 */
export function QuickPlaceChip({ place, label, onPress }: { place: QuickPlace; label?: string; onPress?: () => void }) {
  const { colors } = useTheme();
  const q = QUICK[place];
  return (
    <Pressable
      onPress={withHaptic(onPress)}
      disabled={!onPress}
      accessibilityRole="button"
      style={({ pressed }) => [styles.quick, { backgroundColor: colors.bg.surface, borderColor: colors.border.default }, pressed && styles.pressed]}
    >
      <Icon name={q.icon} size={18} color={colors.icon.primary} />
      <Txt variant="labelM">{label ?? q.label}</Txt>
    </Pressable>
  );
}

/**
 * Figma `Ride Type Tile` 20063:592 (Type = Standard | Comfort | XL): Home's "Rides nearby" tiles, 114 × 117 on `bg/tile` (r20, hairline,
 * 10 / 12 / 12 padding): the Vehicle Glyph (24, `icon/primary`) centred in a 40pt lifted circle (the
 * house's round control: `bg/elevated`, the hairline, `Shadow/Card`) at the top, and the name (Label/L) over "4 min away" (Meta/S), 2 apart,
 * at the bottom (space between), where they always sat.
 */
export function RideTypeTile({ type, detail, onPress, style }: { type: RideType; detail: string; onPress?: () => void; style?: StyleProp<ViewStyle> }) {
  const { colors } = useTheme();
  return (
    <Pressable
      onPress={withHaptic(onPress)}
      disabled={!onPress}
      accessibilityRole="button"
      accessibilityLabel={`${RIDE_NAMES[type]}, ${detail}`}
      style={({ pressed }) => [styles.tileCard, { backgroundColor: colors.bg.tile, borderColor: colors.border.default }, pressed && styles.pressed, style]}
    >
      <VehicleCircle type={type} />
      <View style={styles.tileText}>
        <Txt variant="labelL">{RIDE_NAMES[type]}</Txt>
        <Txt variant="metaS" tone="secondary" numberOfLines={1}>
          {detail}
        </Txt>
      </View>
    </Pressable>
  );
}

/**
 * The kit's car mark: the Vehicle Glyph (24, `icon/primary`) centred in a 40pt lifted circle, the house's
 * round control (`bg/elevated`, the 0.5pt `border/default` hairline, `Shadow/Card`). Every car above 24pt draws in it: the Ride Type
 * Tile, the Ride Option Row, the ride details' header, the search's ride summary, the Rides nearby widget and the driver's vehicle rows.
 */
export function VehicleCircle({ type = 'standard', style }: { type?: RideType; style?: StyleProp<ViewStyle> }) {
  const { colors, effects } = useTheme();
  return (
    <View style={[styles.vehicleCircle, { backgroundColor: colors.bg.elevated, borderColor: colors.border.default }, effects.lift, style]}>
      <VehicleGlyph type={type} size={24} />
    </View>
  );
}

type RideOptionProps = {
  type: RideType;
  /** Figma `State`: Default, Selected (on `bg/surface` with a 2pt `border/brand` ring) or Unavailable (greyed, no price). */
  state?: 'default' | 'selected' | 'unavailable';
  /** Seats (4, 6). */
  seats: number;
  /** "4 min away · 4:54 PM" (Meta/M); Unavailable: "No cars nearby right now". */
  eta: string;
  /** "$38.20" (Title/XS) */
  price?: string;
  onPress?: () => void;
};

/**
 * Figma `Ride Option Row` 20011:320 (State = Default | Selected | Unavailable): 362 wide, r20, 14 / 16 / 14 / 14 padding, 12 gaps: the car
 * in its 40pt lifted circle (`VehicleCircle`), the name (Title/XS) with `user` Fill and the seats (Meta/S), the ETA line (Meta/M) and the
 * price (Title/XS); 72 tall. Selected sits on `bg/surface` inside a 2pt `border/brand` ring (76 tall); Unavailable fades the circle and
 * seats to 45% and the text to `text/tertiary`.
 */
export function RideOptionRow({ type, state = 'default', seats, eta, price, onPress }: RideOptionProps) {
  const { colors } = useTheme();
  const off = state === 'unavailable';
  const selected = state === 'selected';
  return (
    <Pressable
      onPress={withHaptic(onPress, 'tick')}
      disabled={!onPress || off}
      accessibilityRole="radio"
      aria-checked={selected}
      accessibilityLabel={`${RIDE_NAMES[type]}, ${seats} seats, ${eta}${price ? `, ${price}` : ''}`}
      style={({ pressed }) => [styles.option, selected && { backgroundColor: colors.bg.surface, borderWidth: 2, borderColor: colors.border.brand }, pressed && styles.pressed]}
    >
      <VehicleCircle type={type} style={off && styles.faded} />
      <View style={styles.optionText}>
        <View style={styles.nameRow}>
          <Txt variant="titleXS" tone={off ? 'tertiary' : 'primary'}>
            {RIDE_NAMES[type]}
          </Txt>
          <View style={[styles.seats, off && styles.faded]}>
            <Icon name="user-fill" size={13} color={colors.icon.secondary} />
            <Txt variant="metaS" tone={off ? 'tertiary' : 'secondary'}>
              {String(seats)}
            </Txt>
          </View>
        </View>
        <Txt variant="metaM" tone={off ? 'tertiary' : 'secondary'} numberOfLines={1}>
          {eta}
        </Txt>
      </View>
      {price && !off ? <Txt variant="titleXS">{price}</Txt> : null}
    </Pressable>
  );
}

type Stop = { place: string; detail?: string; time?: string };

/**
 * Figma `Trip Route Card` 20064:543: `bg/surface` (r20, hairline, 16pt padding): the pickup (a 12pt ring, 3pt `icon/primary` stroke)
 * joined by a 2pt `border/strong` line to the destination (a 12pt `bg/inverse` square, r2.5), each with its place (Label/L), detail
 * (Meta/S) and time (Label/M, right). "11th Ave & E Pine St · Pickup · 4:28 PM" → "SEA · Departures · Upper Drive · 4:54 PM".
 */
export function TripRouteCard({ pickup, destination, style }: { pickup: Stop; destination: Stop; style?: StyleProp<ViewStyle> }) {
  const { colors } = useTheme();
  return (
    <View style={[styles.route, { backgroundColor: colors.bg.surface, borderColor: colors.border.default }, style]}>
      <View style={styles.routeRow}>
        <View style={styles.markerTop}>
          <View style={[styles.ring, { borderColor: colors.icon.primary, backgroundColor: colors.bg.surface }]} />
          <View style={[styles.lineDown, { backgroundColor: colors.border.strong }]} />
        </View>
        <View style={[styles.routeText, styles.routeTextTop]}>
          <Txt variant="labelL">{pickup.place}</Txt>
          {pickup.detail ? (
            <Txt variant="metaS" tone="secondary">
              {pickup.detail}
            </Txt>
          ) : null}
        </View>
        {pickup.time ? <Txt variant="labelM">{pickup.time}</Txt> : null}
      </View>
      <View style={styles.routeRow}>
        <View style={styles.markerBottom}>
          <View style={[styles.lineIn, { backgroundColor: colors.border.strong }]} />
          <View style={[styles.square, { backgroundColor: colors.bg.inverse }]} />
        </View>
        <View style={styles.routeText}>
          <Txt variant="labelL">{destination.place}</Txt>
          {destination.detail ? (
            <Txt variant="metaS" tone="secondary">
              {destination.detail}
            </Txt>
          ) : null}
        </View>
        {destination.time ? <Txt variant="labelM">{destination.time}</Txt> : null}
      </View>
    </View>
  );
}

/**
 * Figma `Fare Row` 20064:756 (Type = Default | Total): one fare line, Meta/M (label `text/secondary`, value `text/primary`, 6pt above and
 * below), or the Total in Title/XS (12 above, 4 below).
 */
export function FareRow({ label, value, total }: { label: string; value: string; total?: boolean }) {
  return (
    <View style={total ? styles.fareTotal : styles.fare}>
      <Txt variant={total ? 'titleXS' : 'metaM'} tone={total ? 'primary' : 'secondary'} style={styles.flex}>
        {label}
      </Txt>
      <Txt variant={total ? 'titleXS' : 'metaM'}>{value}</Txt>
    </View>
  );
}

/**
 * Figma `Fare Breakdown` 20064:757: the fare lines on `bg/surface` (r20, hairline, 10 / 16 / 12 padding), a 0.5pt `border/default`
 * divider and the Total. Canon: Base fare $2.50, Distance · 14.6 mi $20.44, Time · 26 min $9.10, Airport fee $4.16, Booking fee $2.00,
 * Total $38.20 (`story.fare`).
 */
export function FareBreakdown({ lines, total, style }: { lines: readonly { label: string; value: string }[]; total: string; style?: StyleProp<ViewStyle> }) {
  const { colors } = useTheme();
  return (
    <View style={[styles.breakdown, { backgroundColor: colors.bg.surface, borderColor: colors.border.default }, style]}>
      {lines.map((l) => (
        <FareRow key={l.label} label={l.label} value={l.value} />
      ))}
      <View style={[styles.hairline, { backgroundColor: colors.border.default }]} />
      <FareRow label="Total" value={total} total />
    </View>
  );
}

export type PaymentMethod = 'card' | 'applePay' | 'business';

const PAYMENT: Record<PaymentMethod, { icon: IconName; title: string; subtitle: string }> = {
  card: { icon: 'credit-card', title: 'Card •• 4417', subtitle: 'Personal' },
  applePay: { icon: 'device-mobile', title: 'Apple Pay', subtitle: 'Pay with Face ID' },
  business: { icon: 'briefcase', title: 'Lakeline Studio', subtitle: 'Business · monthly statement' },
};

type RowProps = {
  title?: string;
  subtitle?: string;
  /** Figma `Side padding`: 16 (stacked straight in a card; the default) or 0 (in a card with its own 16pt padding). */
  sidePadding?: 0 | 16;
  /** Figma `Divider`: a 0.5pt line from the text to the right edge (turn it off on the last row). */
  divider?: boolean;
  /** Figma `Chevron`. */
  chevron?: boolean;
  /** What sits before the chevron (a Radio in a picker). */
  trailing?: ReactNode;
  onPress?: () => void;
};

/** The 64pt row Payment Row and Schedule Row share: a 40pt `bg/tile` icon tile (r12, hairline), title (Label/L), subtitle (Meta/S). */
function TileRow({ icon, title, subtitle, sidePadding = 16, divider, chevron = true, trailing, onPress }: RowProps & { icon: IconName; title: string; subtitle: string }) {
  const { colors } = useTheme();
  const body = (
    <>
      <View style={[styles.iconTile, { backgroundColor: colors.bg.tile, borderColor: colors.border.default }]}>
        <Icon name={icon} size={20} color={colors.icon.primary} />
      </View>
      <View style={styles.text1}>
        <Txt variant="labelL" numberOfLines={1}>
          {title}
        </Txt>
        <Txt variant="metaS" tone="secondary" numberOfLines={1}>
          {subtitle}
        </Txt>
      </View>
      {trailing}
      {chevron ? <Icon name="caret-right" size={16} color={colors.icon.tertiary} /> : null}
      {divider ? <View style={[styles.rowDivider, { left: 52 + sidePadding, backgroundColor: colors.border.default }]} /> : null}
    </>
  );
  const row = [styles.tileRow, { paddingHorizontal: sidePadding, backgroundColor: colors.bg.surface }];
  if (!onPress) return <View style={row}>{body}</View>;
  return (
    <Pressable onPress={withHaptic(onPress)} accessibilityRole={cardRole(true, !!trailing)} accessibilityLabel={`${title}, ${subtitle}`} style={({ pressed }) => [row, pressed && styles.pressedRow]}>
      {body}
    </Pressable>
  );
}

/**
 * Figma `Payment Row` 20064:808 (Method = Card | Apple Pay | Business × Side padding; `Divider`, `Chevron`): "Card •• 4417 · Personal"
 * (`credit-card`), "Apple Pay · Pay with Face ID" (`device-mobile`; Apple Pay as plain text, no logo), "Lakeline Studio · Business ·
 * monthly statement" (`briefcase`).
 */
export function PaymentRow({ method, ...rest }: RowProps & { method: PaymentMethod }) {
  const p = PAYMENT[method];
  return <TileRow icon={p.icon} {...rest} title={rest.title ?? p.title} subtitle={rest.subtitle ?? p.subtitle} />;
}

/**
 * Figma `Schedule Row` 20064:939 (State = Now | Scheduled): "Pick up now · Standard arrives in about 4 min" (`clock`) or "Mon, Nov 30 ·
 * 8:40 AM · Home → Work · Standard" (`calendar-check`), with the chevron. Same row as Payment Row (no divider).
 */
export function ScheduleRow({ state = 'now', ...rest }: RowProps & { state?: 'now' | 'scheduled' }) {
  const now = state === 'now';
  return (
    <TileRow
      icon={now ? 'clock' : 'calendar-check'}
      sidePadding={0}
      {...rest}
      title={rest.title ?? (now ? 'Pick up now' : 'Mon, Nov 30 · 8:40 AM')}
      subtitle={rest.subtitle ?? (now ? 'Standard arrives in about 4 min' : 'Home → Work · Standard')}
    />
  );
}

/**
 * Figma `Stop Row` 20064:920 (Type = Pickup | Stop | Destination): Add a stop and the route editor. A 16pt marker column (the pickup
 * ring, a 10pt `bg/inverse` stop dot, the destination square), the lifted 48pt field (`bg/elevated`, r16, hairline, `Shadow/Card`;
 * the place in Label/L) and a 20pt `dots-six-vertical` drag handle in `icon/tertiary`, 12 apart.
 */
export function StopRow({ type, place, onPress }: { type: 'pickup' | 'stop' | 'destination'; place: string; onPress?: () => void }) {
  const { colors, effects } = useTheme();
  return (
    <View style={styles.stopRow}>
      <View style={styles.stopMarker}>
        {type === 'pickup' ? (
          <View style={[styles.ring, { borderColor: colors.icon.primary, backgroundColor: colors.bg.surface }]} />
        ) : type === 'stop' ? (
          <View style={[styles.dot, { backgroundColor: colors.bg.inverse }]} />
        ) : (
          <View style={[styles.square, { backgroundColor: colors.bg.inverse }]} />
        )}
      </View>
      <Pressable
        onPress={withHaptic(onPress)}
        disabled={!onPress}
        accessibilityRole="button"
        style={({ pressed }) => [styles.stopField, { backgroundColor: colors.bg.elevated, borderColor: colors.border.default }, effects.lift, pressed && styles.pressed]}
      >
        <Txt variant="labelL" numberOfLines={1}>
          {place}
        </Txt>
      </Pressable>
      <Icon name="dots-six-vertical" size={20} color={colors.icon.tertiary} />
    </View>
  );
}

type ConfirmBarProps = {
  /** Figma `Payment method`: "Card •• 4417" (Label/L) */
  method?: string;
  /** Figma `Payment profile`: "Personal" (Meta/M) */
  profile?: string;
  /** The Primary button: "Confirm Standard". */
  label: string;
  onConfirm?: () => void;
  onPayment?: () => void;
  disabled?: boolean;
};

/**
 * Figma `Confirm Bar` 20064:940: the sticky bottom bar (402 wide, `bg/surface`, a 0.5pt `border/default` line on top, `Shadow/Sheet`;
 * 12 / 20 padding and the home indicator's inset below, 8 gap): the payment line (`credit-card`, the method in Label/L, the profile in
 * Meta/M `text/secondary`, a chevron) over the Primary Large button ("Confirm Standard"). Place it at the bottom of the screen.
 */
export function ConfirmBar({ method = 'Card •• 4417', profile = 'Personal', label, onConfirm, onPayment, disabled }: ConfirmBarProps) {
  const { colors, effects } = useTheme();
  const insets = useSafeAreaInsets();
  return (
    <View style={[styles.confirm, { paddingBottom: Math.max(insets.bottom, 20), backgroundColor: colors.bg.surface, borderTopColor: colors.border.default }, effects.shadowSheet]}>
      <Pressable
        onPress={withHaptic(onPayment)}
        disabled={!onPayment}
        accessibilityRole="button"
        accessibilityLabel={`Pay with ${method}, ${profile}`}
        style={({ pressed }) => [styles.payLine, pressed && styles.pressedRow]}
      >
        <Icon name="credit-card" size={20} color={colors.icon.primary} />
        <View style={styles.payText}>
          <Txt variant="labelL" numberOfLines={1}>
            {method}
          </Txt>
          <Txt variant="metaM" tone="secondary" numberOfLines={1}>
            {profile}
          </Txt>
        </View>
        <Icon name="caret-right" size={16} color={colors.icon.tertiary} />
      </Pressable>
      <Button label={label} block disabled={disabled} onPress={onConfirm} />
    </View>
  );
}

/**
 * Figma `Saved place` 20015:871 (used on Where to): a 65pt `bg/tile` card (r20, hairline, 12 / 14 / 12 / 12 padding, 12 gap)
 * with a 40pt `bg/surface` icon circle, the name (Label/L) and the street (Meta/S).
 */
export function SavedPlace({ icon = 'house', title, subtitle, onPress, style }: { icon?: IconName; title: string; subtitle: string; onPress?: () => void; style?: StyleProp<ViewStyle> }) {
  const { colors } = useTheme();
  return (
    <Pressable
      onPress={withHaptic(onPress)}
      disabled={!onPress}
      accessibilityRole="button"
      style={({ pressed }) => [styles.saved, { backgroundColor: colors.bg.tile, borderColor: colors.border.default }, pressed && styles.pressed, style]}
    >
      <View style={[styles.circle, { backgroundColor: colors.bg.surface, borderColor: colors.border.default }]}>
        <Icon name={icon} size={20} color={colors.icon.primary} />
      </View>
      <View style={styles.text1}>
        <Txt variant="labelL" numberOfLines={1}>
          {title}
        </Txt>
        <Txt variant="metaS" tone="secondary" numberOfLines={1}>
          {subtitle}
        </Txt>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  pressed: { opacity: 0.85 },
  pressedRow: { opacity: 0.6 },
  flex: { flex: 1 },
  text1: { flex: 1, gap: 1 },
  faded: { opacity: 0.45 },
  where: { borderRadius: 999, paddingVertical: 8, paddingRight: 8, paddingLeft: 18, flexDirection: 'row', alignItems: 'center', gap: 12 },
  query: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 1 },
  caret: { width: 2, height: 22, borderRadius: 1 },
  when: { height: 40, borderRadius: 999, borderWidth: 0.5, paddingHorizontal: 12, flexDirection: 'row', alignItems: 'center', gap: 6 },
  place: { height: 56, paddingVertical: 8, flexDirection: 'row', alignItems: 'center', gap: 14 },
  circle: { width: 40, height: 40, borderRadius: 20, borderWidth: 0.5, alignItems: 'center', justifyContent: 'center' },
  quick: { height: 40, borderRadius: 999, borderWidth: 0.5, paddingLeft: 12, paddingRight: 14, flexDirection: 'row', alignItems: 'center', gap: 6, alignSelf: 'flex-start' },
  tileCard: { width: 114, height: 117, borderRadius: 20, borderWidth: 0.5, paddingTop: 10, paddingHorizontal: 12, paddingBottom: 12, justifyContent: 'space-between' },
  vehicleCircle: { width: 40, height: 40, borderRadius: 20, borderWidth: 0.5, alignItems: 'center', justifyContent: 'center' },
  tileText: { gap: 2 },
  option: { borderRadius: 20, paddingVertical: 14, paddingLeft: 14, paddingRight: 16, flexDirection: 'row', alignItems: 'center', gap: 12 },
  optionText: { flex: 1, gap: 2 },
  nameRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  seats: { flexDirection: 'row', alignItems: 'center', gap: 3 },
  route: { borderRadius: 20, borderWidth: 0.5, padding: 16 },
  routeRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 12 },
  markerTop: { width: 16, paddingTop: 4, gap: 3, alignItems: 'center', alignSelf: 'stretch' },
  markerBottom: { width: 16, alignItems: 'center' },
  ring: { width: 12, height: 12, borderRadius: 6, borderWidth: 3 },
  lineDown: { width: 2, flex: 1, minHeight: 34, borderRadius: 1 },
  lineIn: { width: 2, height: 4, borderRadius: 1 },
  square: { width: 12, height: 12, borderRadius: 2.5 },
  dot: { width: 10, height: 10, borderRadius: 5 },
  routeText: { flex: 1, gap: 1 },
  routeTextTop: { paddingBottom: 14 },
  fare: { paddingVertical: 6, flexDirection: 'row', alignItems: 'center', gap: 12 },
  fareTotal: { paddingTop: 12, paddingBottom: 4, flexDirection: 'row', alignItems: 'center', gap: 12 },
  breakdown: { borderRadius: 20, borderWidth: 0.5, paddingTop: 10, paddingHorizontal: 16, paddingBottom: 12 },
  hairline: { height: 0.5 },
  tileRow: { height: 64, paddingVertical: 12, flexDirection: 'row', alignItems: 'center', gap: 12 },
  iconTile: { width: 40, height: 40, borderRadius: 12, borderWidth: 0.5, alignItems: 'center', justifyContent: 'center' },
  rowDivider: { position: 'absolute', right: 0, bottom: 0, height: 0.5 },
  stopRow: { height: 60, paddingVertical: 6, flexDirection: 'row', alignItems: 'center', gap: 12 },
  stopMarker: { width: 16, height: 48, alignItems: 'center', justifyContent: 'center' },
  stopField: { flex: 1, height: 48, borderRadius: 16, borderWidth: 0.5, paddingHorizontal: 16, justifyContent: 'center' },
  confirm: { width: '100%', paddingTop: 12, paddingHorizontal: 20, gap: 8, borderTopWidth: 0.5 },
  payLine: { height: 40, paddingHorizontal: 2, flexDirection: 'row', alignItems: 'center', gap: 10 },
  payText: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 6 },
  saved: { height: 65, borderRadius: 20, borderWidth: 0.5, paddingTop: 12, paddingBottom: 12, paddingLeft: 12, paddingRight: 14, flexDirection: 'row', alignItems: 'center', gap: 12 },
});
