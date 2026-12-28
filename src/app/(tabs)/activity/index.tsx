import { Pressable, StyleSheet, View } from 'react-native';
import { useRouter } from 'expo-router';
import { IconButton, PageHeader, RowCard, Screen, SectionHeader, TripRow } from '@/components';
import { activityCopy, activityHref, pastRows } from '@/data/activity';
import { rideWhen, scheduledRides, scheduleHref, type ScheduledRideId } from '@/data/schedule';
import { useTabClearance } from '@/features/apps';
import { tapOnly } from '@/features/schedule';
import { useSchedule } from '@/store/useSchedule';

/** Upcoming at 5:41 PM: the return trip and the Mon, Nov 30 ride Ask Beckon booked at 12:50. */
const UPCOMING: ScheduledRideId[] = ['return', 'monday30'];

/**
 * Activity · 01 Activity (Figma Light 18091:12596, Dark 18091:17582; 5:41 PM, at the SEA gate): the Activity tab. The Page Header
 * ("Friday, November 20", search), Upcoming (Sun, Nov 29 · 3:15 PM and Mon, Nov 30 · 8:40 AM, from Schedule & share's store; they open
 * Scheduled rides) and Past (today's SEA trip → its receipt, Thursday → the trip (02); Business and Split chips; the rest have no
 * designed screen). Long-press the title for the tab with no trips (06). Presentation: tab root.
 */
export default function Activity() {
  const router = useRouter();
  const clearance = useTabClearance();
  const rides = useSchedule((s) => s.rides);
  const cancelled = useSchedule((s) => s.cancelled);
  const upcoming = UPCOMING.filter((id) => !cancelled[id]);
  return (
    <Screen topGap={0} gap={12} bottomGap={clearance} bottomInset={false}>
      {/* Not an accessibility element itself, so VoiceOver still reaches the title and the search button inside. */}
      <Pressable onLongPress={() => router.push(activityHref.empty)} delayLongPress={600} accessible={false}>
        <PageHeader kicker={activityCopy.kicker} title={activityCopy.title} right={<IconButton icon="magnifying-glass" accessibilityLabel={activityCopy.search} onPress={tapOnly} />} />
      </Pressable>
      <View style={styles.sections}>
        {upcoming.length ? (
          <View style={styles.section}>
            <SectionHeader title={activityCopy.upcoming} />
            <RowCard style={styles.card}>
              {upcoming.map((id, i) => {
                const ride = scheduledRides[id];
                const at = rides[id];
                return (
                  <TripRow
                    key={id}
                    state="upcoming"
                    when={rideWhen(at.day, at.time)}
                    route={`${ride.route} · ${ride.rideType}`}
                    price={ride.price}
                    sidePadding={0}
                    divider={i < upcoming.length - 1}
                    onPress={() => router.push(scheduleHref.listAfterAsk)}
                  />
                );
              })}
            </RowCard>
          </View>
        ) : null}
        <View style={styles.section}>
          <SectionHeader title={activityCopy.past} action={activityCopy.seeAll} onAction={tapOnly} />
          <RowCard style={styles.card}>
            {pastRows.map((t, i) => (
              <TripRow
                key={t.id}
                state="completed"
                when={t.when}
                route={t.route}
                price={t.price}
                status={t.status}
                showStatus={!!t.status}
                sidePadding={0}
                divider={i < pastRows.length - 1}
                onPress={t.href ? () => router.push(t.href!) : tapOnly}
              />
            ))}
          </RowCard>
        </View>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  sections: { gap: 24 },
  section: { gap: 12 },
  card: { paddingHorizontal: 16 },
});
