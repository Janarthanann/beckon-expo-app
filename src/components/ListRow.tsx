import { Children, Fragment, type ReactNode } from 'react';
import { Pressable, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import { withHaptic } from '@/motion/haptics';
import { useTheme } from '@/theme/ThemeProvider';
import { Icon, type IconName } from './Icon';
import { Switch } from './Switch';
import { Txt } from './Txt';

type Props = {
  label: string;
  icon?: IconName;
  /**
   * The glyph's colour: `icon/primary` (default) or `icon/brand` (the Account pages, Ask Beckon 08 What Beckon knows: Figma tints those
   * rows' glyphs Apple Blue).
   */
  iconTone?: 'primary' | 'brand';
  /** Figma `Trailing=Value`: secondary text before the chevron ("On", "11:00 AM"). */
  value?: string;
  /** The value's color: `success` for "Connected", `brand` for a short link. */
  valueTone?: 'secondary' | 'success' | 'brand';
  /** Figma `Trailing=Switch`: pass `on` and `onToggle`. */
  on?: boolean;
  onToggle?: (on: boolean) => void;
  /**
   * A pressable row gets the chevron (Figma `Trailing=Chevron`) and a light haptic. A row whose screen isn't designed gets a no-op
   * handler: it keeps its chevron and only answers the tap.
   */
  onPress?: () => void;
  /** The press haptic: `tap` (a light impact, the default), `tick` for a row that steps a setting, or `false`. */
  haptic?: 'tap' | 'tick' | false;
  /** Override the chevron: Sign out is pressable but has none, and neither has a value row in Account (Figma `Trailing=None`). */
  chevron?: boolean;
  /** Figma `Style=Danger` (its own `Danger icon`, default `trash`): the icon and label turn danger red ("Delete account"). */
  danger?: boolean;
  /** A 0.5pt `border/default` hairline under the row, from the label to the right edge (turn it off on the last row). */
  divider?: boolean;
  /** Let a long label wrap to this many lines; the row grows past 56pt. */
  lines?: number;
};

/**
 * Figma `List Row` 26:131: a 56pt row with a 32pt icon tile (flat `bg/surface`, r9, 0.5pt hairline, 18pt `icon/primary` or
 * `icon/brand` glyph), a Body/L label and a value, chevron (16pt `icon/tertiary`) or switch. Stack rows in a `ListGroup` (the
 * `bg/surface` r24 card), or Account's `RowsCard`.
 */
export function ListRow({ label, icon, iconTone = 'primary', value, valueTone = 'secondary', on, onToggle, onPress, haptic = 'tap', chevron, danger, divider, lines = 1 }: Props) {
  const { colors } = useTheme();
  const showChevron = chevron ?? (!onToggle && (onPress || value !== undefined));
  return (
    <Pressable
      onPress={haptic ? withHaptic(onPress, haptic) : onPress}
      disabled={!onPress}
      // A switch row isn't a button itself: VoiceOver reaches its Switch (labelled with the row's label).
      accessible={onToggle && !onPress ? false : undefined}
      accessibilityRole={onPress ? 'button' : undefined}
      accessibilityLabel={value ? `${label}, ${value}` : label}
      style={({ pressed }) => [styles.row, lines > 1 ? styles.tall : styles.fixed, pressed && { opacity: 0.6 }]}
    >
      {icon ? (
        <View style={[styles.tile, { backgroundColor: colors.bg.surface, borderColor: colors.border.default }]}>
          <Icon name={icon} size={18} color={danger ? colors.icon.danger : colors.icon[iconTone]} />
        </View>
      ) : null}
      <Txt variant="bodyL" tone={danger ? 'danger' : 'primary'} style={styles.label} numberOfLines={lines}>
        {label}
      </Txt>
      {value !== undefined ? (
        <Txt variant="bodyL" tone={valueTone} numberOfLines={1}>
          {value}
        </Txt>
      ) : null}
      {onToggle ? <Switch value={on} onValueChange={onToggle} accessibilityLabel={label} /> : null}
      {showChevron ? <Icon name="caret-right" size={16} color={colors.icon.tertiary} /> : null}
      {divider ? <View style={[styles.divider, { left: icon ? 44 : 0, backgroundColor: colors.border.default }]} /> : null}
    </Pressable>
  );
}

/**
 * Rows on a surface card (`bg/surface`, r24, 0.5pt hairline, 16pt sides). Pass `dividers` for 0.5pt `border/default` lines between
 * rows, or give the rows their own `divider`.
 */
export function ListGroup({ children, style, dividers = false }: { children: ReactNode; style?: StyleProp<ViewStyle>; dividers?: boolean }) {
  const { colors } = useTheme();
  const rows = Children.toArray(children);
  return (
    <View style={[styles.group, { backgroundColor: colors.bg.surface, borderColor: colors.border.default }, style]}>
      {rows.map((row, i) => (
        <Fragment key={i}>
          {dividers && i > 0 ? <View style={[styles.between, { backgroundColor: colors.border.default }]} /> : null}
          {row}
        </Fragment>
      ))}
    </View>
  );
}

/**
 * The card the Beckon list rows stack in (Place, Payment, Schedule, Safety, Share Trip and Trip rows):
 * `bg/surface`, r24, 0.5pt `border/default` hairline, content clipped, no padding (the rows carry their own and their `divider`).
 * Turn `divider` off on the last row.
 */
export function RowCard({ children, style }: { children: ReactNode; style?: StyleProp<ViewStyle> }) {
  const { colors } = useTheme();
  return <View style={[styles.card, { backgroundColor: colors.bg.surface, borderColor: colors.border.default }, style]}>{children}</View>;
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  tile: { width: 32, height: 32, borderRadius: 9, borderWidth: 0.5, alignItems: 'center', justifyContent: 'center' },
  fixed: { height: 56 },
  tall: { minHeight: 56, paddingVertical: 12 },
  label: { flex: 1 },
  divider: { position: 'absolute', right: 0, bottom: 0, height: 0.5 },
  group: { borderRadius: 24, borderWidth: 0.5, paddingVertical: 0.5, paddingHorizontal: 16 },
  between: { height: 0.5 },
  card: { borderRadius: 24, borderWidth: 0.5, overflow: 'hidden' },
});
