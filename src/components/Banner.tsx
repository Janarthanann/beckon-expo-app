import { Pressable, StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native';
import { useTheme } from '@/theme/ThemeProvider';
import { Icon, type IconName } from './Icon';
import { Txt } from './Txt';

type Props = {
  icon: IconName;
  title: string;
  /** The calm second part ("menus from 11:20 AM"). */
  detail?: string;
  /** A blue text action after the detail ("Sign in"); the whole banner is the button. */
  action?: string;
  onPress?: () => void;
  /**
   * `card` (default): a 40pt icon tile, the title over the detail and action (Figma `Banner` 14135:264, Style=Card, r20).
   * `pill`: one calm line in a capsule, "You're offline · menus from 11:20 AM" (Figma `Banner`, Style=Pill).
   */
  variant?: 'card' | 'pill';
  style?: StyleProp<ViewStyle>;
};

/**
 * `Banner`: a calm notice at the top of a screen, in `bg/surface` with the 0.5pt
 * hairline, never red. Amounts and screens around it stay as they are.
 */
export function Banner({ icon, title, detail, action, onPress, variant = 'card', style }: Props) {
  const { colors, type } = useTheme();
  if (variant === 'pill') {
    return (
      <View
        accessible
        accessibilityRole="text"
        style={[styles.pill, { backgroundColor: colors.bg.surface, borderColor: colors.border.default }, style]}
      >
        <Icon name={icon} size={16} color={colors.icon.secondary} />
        <Text style={[type.labelM, { color: colors.text.primary }]}>
          {title}
          {detail ? <Text style={{ color: colors.text.secondary }}>{` · ${detail}`}</Text> : null}
        </Text>
      </View>
    );
  }
  return (
    <Pressable
      onPress={onPress}
      disabled={!onPress}
      accessibilityRole={onPress ? 'button' : 'text'}
      accessibilityLabel={[title, detail, action].filter(Boolean).join('. ')}
      style={({ pressed }) => [styles.card, { backgroundColor: colors.bg.surface, borderColor: colors.border.default }, pressed && styles.pressed, style]}
    >
      <View style={[styles.tile, { backgroundColor: colors.bg.tile, borderColor: colors.border.default }]}>
        <Icon name={icon} size={20} />
      </View>
      <View style={styles.text}>
        <Txt variant="labelM">{title}</Txt>
        {detail || action ? (
          <Txt variant="bodyS" tone="secondary">
            {detail ? `${detail}${action ? ' · ' : ''}` : ''}
            {action ? <Text style={{ fontFamily: type.labelM.fontFamily, color: colors.text.brand }}>{action}</Text> : null}
          </Txt>
        ) : null}
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  pill: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingTop: 9,
    paddingBottom: 9,
    paddingLeft: 12,
    paddingRight: 16,
    borderRadius: 999,
    borderWidth: 0.5,
  },
  card: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 14, borderRadius: 20, borderWidth: 0.5 },
  pressed: { opacity: 0.85 },
  tile: { width: 40, height: 40, borderRadius: 12, borderWidth: 0.5, alignItems: 'center', justifyContent: 'center' },
  text: { flex: 1, gap: 2 },
});
