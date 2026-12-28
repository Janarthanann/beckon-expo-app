import { StyleSheet, View } from 'react-native';
import { useRouter } from 'expo-router';
import { EmptyState, PageHeader, Screen } from '@/components';
import { activityCopy, activityHref, emptyCopy } from '@/data/activity';
import { useTabClearance } from '@/features/apps';

/**
 * Activity · 06 Empty (Figma Light 18091:17409, Dark 18091:17719; 5:41 PM): the Activity tab with no trips yet: the Page Header (no
 * search) and the Empty State ("No trips yet", "Book a ride" → Where to), centred. It keeps the tab bar (it's in the Activity tab's
 * stack); the Activity tab goes back to the trips. Reached by long-pressing Activity's title. Presentation: card in the tab.
 */
export default function ActivityEmpty() {
  const router = useRouter();
  const clearance = useTabClearance();
  return (
    <Screen topGap={0} gap={0} scroll={false} bottomGap={clearance} bottomInset={false}>
      <PageHeader kicker={activityCopy.kicker} title={activityCopy.title} />
      <View style={styles.center}>
        <EmptyState icon="receipt" title={emptyCopy.title} body={emptyCopy.body} action={emptyCopy.action} actionVariant="primary" onAction={() => router.push(activityHref.whereTo)} />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, justifyContent: 'center' },
});
