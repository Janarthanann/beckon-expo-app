import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Button, Card, PageHeader, ReceiptRow, RowCard, Screen, SectionHeader, SegmentedControl, TAB_BAR_CLEARANCE } from '@/components';
import { earningsLinks, ranges, todayRange, todayTrips, TRIPS_SHOWN, weekBreakdown, weekRange } from '@/data/earnings';
import { today, usd } from '@/data/story';
import { BarsCard, DriverRow, EarningsHero, RowAvatar } from '@/features/earnings';

/**
 * Driver · Earnings & account 01 Today (Figma Light 18093:33945, Dark 18097:4790, 4:58 PM) and 02 This week (18093:34060 / 18097:4895,
 * 4:59 PM): the Earnings tab. The segmented control switches in place (`?range=week` opens This week; Month isn't designed, so it answers
 * the tap and stays). Today: $219.10 · 10 trips · 5 h 51 m online, the By hour chart and the trips (three, then "See all 10"; the SEA trip
 * opens 03 Trip detail). This week: $866.05, By day, fares and tips, and the Monday payout with Cash out (04).
 */
export default function Earnings() {
  const router = useRouter();
  const { range } = useLocalSearchParams<{ range?: string }>();
  const week = range === 'week';
  const data = week ? weekRange : todayRange;
  const [all, setAll] = useState(false);
  const trips = all ? todayTrips : todayTrips.slice(0, TRIPS_SHOWN);
  return (
    <Screen topGap={0} gap={8} bottomGap={TAB_BAR_CLEARANCE} bottomInset={false}>
      <PageHeader kicker={today.date} title="Earnings" />
      <SegmentedControl
        options={[...ranges]}
        selected={week ? 1 : 0}
        onChange={(i) => {
          if (i < 2) router.setParams({ range: i === 1 ? 'week' : 'today' });
        }}
      />
      <View style={styles.content}>
        <EarningsHero amount={data.amount} detail={data.detail} />
        {/* Keyed by range: the bars rise again when the range changes. */}
        <BarsCard key={week ? 'week' : 'today'} chart={data.chart} />
        {week ? (
          <>
            <Card padding={[6, 16]} gap={0}>
              {weekBreakdown.lines.map((l) => (
                <ReceiptRow key={l.label} label={l.label} value={l.value} />
              ))}
              <ReceiptRow type="total" label={weekBreakdown.total.label} value={weekBreakdown.total.value} />
            </Card>
            <RowCard>
              <DriverRow
                icon="bank"
                title={weekBreakdown.payout.title}
                subtitle={weekBreakdown.payout.detail}
                trailing={<Button label={weekBreakdown.payout.action} size="small" onPress={() => router.push(earningsLinks.cashOut)} />}
              />
            </RowCard>
          </>
        ) : (
          <View style={styles.trips}>
            <SectionHeader title="Trips" action={all ? 'Show less' : `See all ${todayTrips.length}`} onAction={() => setAll((v) => !v)} />
            <RowCard>
              {trips.map((t, i) => (
                <DriverRow
                  key={t.id}
                  leading={<RowAvatar person={t.rider} />}
                  title={t.title}
                  subtitle={t.detail}
                  value={usd(t.pay)}
                  valueVariant="labelL"
                  valueTone="primary"
                  padY={12}
                  divider={i < trips.length - 1}
                  onPress={t.href ? () => router.push(t.href!) : () => {}}
                />
              ))}
            </RowCard>
          </View>
        )}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  // 20 below the segmented control, 20 between the hero, the chart and what follows (Figma's Content).
  content: { marginTop: 12, gap: 20 },
  trips: { gap: 8 },
});
