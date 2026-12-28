import { Pressable, StyleSheet, View } from 'react-native';
import { Txt } from './Txt';

type Props = {
  title: string;
  /** Text action on the right ("See all", "Mark all read"). */
  action?: string;
  onAction?: () => void;
};

/** Figma `Section Header`: Title/M with an optional Label/M action. */
export function SectionHeader({ title, action, onAction }: Props) {
  return (
    <View style={styles.row}>
      <Txt variant="titleM">{title}</Txt>
      {action ? (
        <Pressable onPress={onAction} hitSlop={10} accessibilityRole="button">
          <Txt variant="labelM" tone="secondary">
            {action}
          </Txt>
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { minHeight: 28, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
});
