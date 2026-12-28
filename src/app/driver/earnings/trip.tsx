import { StyleSheet, View } from 'react-native';
import { Avatar, NavBar, OsmMap, ReceiptRow, RowCard, Screen, Txt } from '@/components';
import { tripDetail } from '@/data/earnings';
import { images } from '@/data/images';
import { DriverRow } from '@/features/earnings';
import { useTheme } from '@/theme/ThemeProvider';

/**
 * Driver · Earnings & account 03 Trip detail (Figma Light 18093:36247, Dark 18097:4992, 5:00 PM), from Today's SEA trip: the mini map
 * (Capitol Hill → SEA, the overview route) beside the trip (4:28 PM 11th Ave & E Pine St → 4:54 PM SEA · Departures, Upper Drive, 14.6 mi ·
 * 26 min, Maya rated 5 stars), what Elena earned ($29.10 + $6.00 = $35.10, and how Maya's $44.20 splits) and the trip's three steps.
 */
export default function TripDetail() {
  const { colors } = useTheme();
  return (
    <Screen header={<NavBar title="Trip details" />} topGap={16} gap={16}>
      <RowCard style={styles.mapCard}>
        {/* The whole route (Progress = Full): Figma's mini route keeps its 4:41 car, but this trip ended at 4:54 (app-figma-issues.md). */}
        <OsmMap area="mini" route={{ id: 'mini', progress: 'full' }} />
        <View style={styles.details}>
          <Txt variant="kicker" tone="secondary">
            {tripDetail.kicker}
          </Txt>
          {tripDetail.stops.map((s) => (
            <View key={s.time} style={styles.stop}>
              <Txt variant="labelL">{s.time}</Txt>
              <Txt variant="bodyS" tone="secondary">
                {s.place}
              </Txt>
            </View>
          ))}
          <Txt variant="bodyS" tone="secondary">
            {tripDetail.distance}
          </Txt>
          <View style={styles.rider}>
            <Avatar size="s" photo={images.avatarMaya} />
            <View>
              <Txt variant="labelM">{tripDetail.rider.name}</Txt>
              <Txt variant="metaS" tone="secondary">
                {tripDetail.rider.note}
              </Txt>
            </View>
          </View>
        </View>
      </RowCard>
      <RowCard style={styles.pay}>
        {tripDetail.lines.map((l) => (
          <ReceiptRow key={l.label} label={l.label} value={l.value} />
        ))}
        <ReceiptRow type="total" label={tripDetail.total.label} value={tripDetail.total.value} />
        <Txt variant="bodyS" tone="secondary">
          {tripDetail.split}
        </Txt>
      </RowCard>
      <RowCard>
        {tripDetail.steps.map((s, i) => (
          <DriverRow key={s.title} icon="check-circle-fill" iconColor={colors.icon.brand} title={s.title} subtitle={s.detail} value={s.time} divider={i < tripDetail.steps.length - 1} />
        ))}
      </RowCard>
    </Screen>
  );
}

const styles = StyleSheet.create({
  mapCard: { flexDirection: 'row' },
  details: { flex: 1, padding: 16, gap: 12 },
  stop: { gap: 2 },
  rider: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  // Figma: 6 above the lines, 14 under the note (longhands: Card's paddingVertical would win over a paddingBottom on the web).
  pay: { paddingTop: 6, paddingBottom: 14, paddingHorizontal: 16 },
});
