import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import { Txt } from './Txt';

/**
 * Tab-root header ("Friday, November 20" / "Activity"): Body/M kicker over a Display/L title, round buttons on the right (gap 10).
 * 62pt tall; with `<Screen topGap={6}>` it sits at y 60. (Home has its own large title: `features/home`.)
 */
export function TabHeader({ kicker, title, children }: { kicker?: string; title: string; children?: ReactNode }) {
  return (
    <View style={styles.header}>
      <View style={styles.titles}>
        {kicker ? (
          <Txt variant="bodyM" tone="secondary">
            {kicker}
          </Txt>
        ) : null}
        <Txt variant="displayL">{title}</Txt>
      </View>
      {children ? <View style={styles.actions}>{children}</View> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  titles: { gap: 2 },
  actions: { flexDirection: 'row', alignItems: 'center', gap: 10 },
});
