import { StyleSheet, View, type ViewProps } from 'react-native';
import { useTheme } from '@/theme/ThemeProvider';

type Props = ViewProps & {
  /** Space between children (Figma auto-layout gap). */
  gap?: number;
  /** One value for every side, or `[vertical, horizontal]`. */
  padding?: number | [number, number];
  /** Lay children out in a row (centred vertically). */
  row?: boolean;
};

/** The kit's surface card: `bg/surface`, radius 24, 0.5pt `border/default` hairline, 24pt padding (the house style's roomier cards). */
export function Card({ gap = 16, padding = 24, row, style, ...rest }: Props) {
  const { colors } = useTheme();
  // Longhands only: a `padding` shorthand would win over a caller's `paddingVertical` on web.
  const [paddingVertical, paddingHorizontal] = typeof padding === 'number' ? [padding, padding] : padding;
  return (
    <View
      {...rest}
      style={[
        styles.card,
        row && styles.row,
        { gap, paddingVertical, paddingHorizontal, backgroundColor: colors.bg.surface, borderColor: colors.border.default },
        style,
      ]}
    />
  );
}

const styles = StyleSheet.create({
  card: { borderRadius: 24, borderWidth: 0.5 },
  row: { flexDirection: 'row', alignItems: 'center' },
});
