import { StyleSheet, View } from 'react-native';
import { useTheme } from '@/theme/ThemeProvider';
import { Button } from './Button';
import { Icon } from './Icon';
import { Txt } from './Txt';

type Action = { label: string; onPress?: () => void };

type Props = {
  message: string;
  /** The marker's label (Figma `Label`): "Ask Beckon". */
  label?: string;
  /** "Nudge Lee" (Primary) and "Not now" (Ghost), small buttons under the message (Figma boolean `Actions`). */
  primary?: Action;
  secondary?: Action;
};

/**
 * Figma `Assistant Cue` 27:115, a short note from Ask Beckon inside any screen: a `bg/surface` card (r20) with a 1pt `border/brand`
 * inside stroke, the Ask Beckon marker (`ask-beckon`, Figma's sparkle, 14pt `icon/brand`) and "Ask Beckon" in Label/S `text/brand` over a
 * Body/M message, and optional actions (Primary small "Nudge Lee", Ghost small "Not now").
 */
export function AssistantCue({ message, label = 'Ask Beckon', primary, secondary }: Props) {
  const { colors } = useTheme();
  return (
    <View style={[styles.card, { backgroundColor: colors.bg.surface, borderColor: colors.border.brand }]}>
      <View style={styles.labelRow}>
        <Icon name="ask-beckon" size={14} color={colors.icon.brand} />
        <Txt variant="labelS" tone="brand">
          {label}
        </Txt>
      </View>
      <Txt variant="bodyM">{message}</Txt>
      {primary || secondary ? (
        <View style={styles.actions}>
          {primary ? <Button label={primary.label} size="small" onPress={primary.onPress} /> : null}
          {secondary ? <Button label={secondary.label} size="small" variant="ghost" onPress={secondary.onPress} /> : null}
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  // Figma: 16pt padding inside the 1pt stroke.
  card: { borderRadius: 20, borderWidth: 1, padding: 16, gap: 4 },
  labelRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  actions: { flexDirection: 'row', gap: 8, paddingTop: 6 },
});
