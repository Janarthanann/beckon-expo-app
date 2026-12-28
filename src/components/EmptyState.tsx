import { StyleSheet, View } from 'react-native';
import { useTheme } from '@/theme/ThemeProvider';
import { Button, type ButtonVariant } from './Button';
import { type IconName } from './Icon';
import { IconTile } from './IconTile';
import { Txt } from './Txt';

type Props = {
  icon: IconName;
  /** "No trips yet" (Title/S) */
  title: string;
  /** "Your rides and receipts show up here." (Body/M, centred) */
  body?: string;
  /** "Find food": a lifted Secondary Medium button (Figma `Show button`). */
  action?: string;
  onAction?: () => void;
  /** The button's style: Secondary (default) or Primary (Activity 06 Empty's "Book a ride"). */
  actionVariant?: ButtonVariant;
};

/**
 * Figma `Empty State` 27:144: a 320pt centred column (12pt gaps): a flat 64pt icon tile (`bg/surface`, r20, hairline, a 28pt
 * `icon/primary` glyph), the title, the body in `text/secondary` and an optional Secondary button.
 */
export function EmptyState({ icon, title, body, action, onAction, actionVariant = 'secondary' }: Props) {
  const { colors } = useTheme();
  return (
    <View style={styles.column}>
      <IconTile icon={icon} size={64} iconSize={28} color={colors.icon.primary} />
      <Txt variant="titleS" align="center">
        {title}
      </Txt>
      {body ? (
        <Txt variant="bodyM" tone="secondary" align="center">
          {body}
        </Txt>
      ) : null}
      {action ? <Button label={action} variant={actionVariant} size="medium" onPress={onAction} style={styles.button} /> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  column: { width: 320, alignSelf: 'center', alignItems: 'center', gap: 12 },
  button: { alignSelf: 'center' },
});
