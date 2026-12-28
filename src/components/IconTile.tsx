import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import { useTheme } from '@/theme/ThemeProvider';
import { Icon, type IconName } from './Icon';

type Props = {
  icon: IconName;
  /** 40 by default (Payment, Address and Split rows, the Live Bar); 32 in List Rows, 64 in Empty States. */
  size?: number;
  /** Defaults to `icon/brand`. */
  color?: string;
  /** Corner radius; Figma's: 9 at 32, 12 at 40, 20 at 64 (otherwise 0.3 × size). */
  radius?: number;
  /** Glyph size; defaults to half the tile (20 on a 40pt tile). */
  iconSize?: number;
  style?: StyleProp<ViewStyle>;
};

const RADIUS: Record<number, number> = { 32: 9, 40: 12, 64: 20 };

/**
 * The kit's icon tile: flat `bg/surface` with the 0.5pt `border/default` hairline and an `icon/brand` glyph, one level
 * below the lifted controls. No grey fill, no accent tint.
 */
export function IconTile({ icon, size = 40, color, radius, iconSize, style }: Props) {
  const { colors } = useTheme();
  return (
    <View
      style={[
        styles.tile,
        { width: size, height: size, borderRadius: radius ?? RADIUS[size] ?? Math.round(size * 0.3), backgroundColor: colors.bg.surface, borderColor: colors.border.default },
        style,
      ]}
    >
      <Icon name={icon} size={iconSize ?? size / 2} color={color ?? colors.icon.brand} />
    </View>
  );
}

const styles = StyleSheet.create({
  tile: { borderWidth: 0.5, alignItems: 'center', justifyContent: 'center' },
});
