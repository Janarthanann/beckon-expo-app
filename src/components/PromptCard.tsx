import { Pressable, StyleSheet } from 'react-native';
import { withHaptic } from '@/motion/haptics';
import { useTheme } from '@/theme/ThemeProvider';
import { Icon, type IconName } from './Icon';
import { Txt } from './Txt';

/**
 * Figma `Prompt Card` 27:178: a brand icon over a Label/L question, two to a row (176 wide). It hugs its text; pass `height`
 * to give a row of cards one height. A tap gives a light impact.
 */
export function PromptCard({ icon, iconTone = 'brand', prompt, height, onPress }: { icon: IconName; iconTone?: 'brand' | 'primary'; prompt: string; height?: number; onPress?: () => void }) {
  const { colors } = useTheme();
  return (
    <Pressable
      onPress={withHaptic(onPress)}
      accessibilityRole="button"
      style={({ pressed }) => [styles.card, height ? { height } : null, { backgroundColor: colors.bg.surface, borderColor: colors.border.default }, pressed && { opacity: 0.7 }]}
    >
      <Icon name={icon} size={22} color={iconTone === 'brand' ? colors.icon.brand : colors.icon.primary} />
      <Txt variant="labelL">{prompt}</Txt>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: { flex: 1, borderRadius: 20, borderWidth: 0.5, padding: 16, gap: 14 },
});
