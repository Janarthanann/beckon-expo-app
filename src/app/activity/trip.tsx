import { StyleSheet, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Button, IconButton, ListGroup, ListRow, NavBar, Screen, TripRouteCard, Txt } from '@/components';
import { activityHref, tripCopy } from '@/data/activity';
import { DriverRow, TripMapCard } from '@/features/activity';
import { tapOnly } from '@/features/schedule';
import { withHaptic } from '@/motion/haptics';

/**
 * Activity · 02 Trip detail (Figma Light 18091:12720, Dark 18091:17601; 5:42 PM): Thursday's Work → Home. The map card (Lakeline Studio
 * to home), "Work → Home · $21.40" (Comfort · 1.4 mi · 13 min · Business), the route card (6:42 → 6:55 PM), Daniel Cho with Receipt (03)
 * and Lost an item (04), and "Get help" beside "Rate ride" (05). Over the Activity tab, no tab bar. Presentation: card.
 */
export default function TripDetail() {
  const router = useRouter();
  return (
    <Screen
      header={<NavBar title={tripCopy.title} right={<IconButton icon="export" accessibilityLabel={tripCopy.share} onPress={tapOnly} />} />}
      topGap={12}
      gap={12}
      footer={
        <View style={styles.actions}>
          <Button label={tripCopy.help} variant="secondary" onPress={tapOnly} style={styles.flex} />
          <Button label={tripCopy.rate} onPress={withHaptic(() => router.push(activityHref.rate))} style={styles.flex} />
        </View>
      }
    >
      <TripMapCard />
      <View style={styles.summary}>
        <View style={styles.flex}>
          <Txt variant="titleM">{tripCopy.heading}</Txt>
          <Txt variant="metaS" tone="secondary">
            {tripCopy.meta}
          </Txt>
        </View>
        <Txt variant="titleM">{tripCopy.price}</Txt>
      </View>
      <TripRouteCard pickup={tripCopy.pickup} destination={tripCopy.destination} />
      <ListGroup>
        <DriverRow />
        <ListRow icon="receipt" label={tripCopy.receipt} onPress={() => router.push(activityHref.receipt)} divider />
        <ListRow icon="umbrella" label={tripCopy.lost} onPress={() => router.push(activityHref.lost)} />
      </ListGroup>
    </Screen>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  actions: { flexDirection: 'row', gap: 10 },
  summary: { flexDirection: 'row', alignItems: 'flex-start', paddingTop: 4, paddingHorizontal: 4, gap: 12 },
});
