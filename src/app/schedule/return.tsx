import { StyleSheet, View } from 'react-native';
import { useRouter } from 'expo-router';
import { ConfirmBar, NavBar, RideOptionRow, Screen, Txt } from '@/components';
import { dayLabel, returnCopy, scheduledRides, scheduleHref } from '@/data/schedule';
import { ReturnMiniMap, tapOnly } from '@/features/schedule';
import { haptics } from '@/motion/haptics';
import { useSchedule } from '@/store/useSchedule';
import { useTheme } from '@/theme/ThemeProvider';

/** The Confirm Bar above the home indicator: 12 + the 40pt payment line + 8 + the 56pt button. */
const CONFIRM_BAR = 116;

/**
 * Schedule & share · 03 Return trip (Sun Nov 29) (Figma Light 12017:13208, Dark 12018:15398; 12:42 PM): the summary card (the mini map
 * from SEA to home beside "SUN, NOV 29 · 3:15 PM pickup", SEA · Arrivals, Lower Drive → Home, "Arrive about 3:43 PM · 14.6 mi"), Comfort
 * (selected, est. $48.60) and the Confirm Bar (Card •• 4417 · Personal, "Reserve Comfort" → Reserve confirmed). It shows Schedule a
 * ride's pick, or the booked trip when opened by link. Presentation: card.
 */
export default function ReturnTrip() {
  const router = useRouter();
  const { colors } = useTheme();
  const draft = useSchedule((s) => s.draft);
  const booked = useSchedule((s) => s.rides.return);
  const reserve = useSchedule((s) => s.reserve);
  const { day, time } = draft ?? booked;
  const confirm = () => {
    haptics.start();
    reserve();
    router.push(scheduleHref.confirmed);
  };
  return (
    <View style={styles.fill}>
      <Screen header={<NavBar title={returnCopy.title} />} topGap={8} gap={20} bottomGap={CONFIRM_BAR + 24}>
        <View style={[styles.summary, { backgroundColor: colors.bg.surface, borderColor: colors.border.default }]}>
          <ReturnMiniMap />
          <View style={styles.details}>
            <Txt variant="kicker" tone="secondary">
              {dayLabel(day)}
            </Txt>
            <Txt variant="titleM">{returnCopy.pickupLine(time)}</Txt>
            <Stop place={returnCopy.from.place} detail={returnCopy.from.detail} />
            <Stop place={returnCopy.to.place} detail={returnCopy.to.detail} />
            <Txt variant="metaS" tone="secondary">
              {`${returnCopy.arrive(time)} · ${returnCopy.distance}`}
            </Txt>
          </View>
        </View>
        <View style={styles.section}>
          <Txt variant="titleXS">{returnCopy.ride}</Txt>
          <RideOptionRow type="comfort" state="selected" seats={returnCopy.seats} eta={returnCopy.arrive(time)} price={scheduledRides.return.price} />
        </View>
        <Txt variant="metaS" tone="secondary">
          {returnCopy.note}
        </Txt>
      </Screen>
      <View style={styles.bar}>
        <ConfirmBar method={returnCopy.method} profile={returnCopy.profile} label={returnCopy.action} onConfirm={confirm} onPayment={tapOnly} />
      </View>
    </View>
  );
}

/** A place and its detail (Label/L over Meta/S, 2 apart). */
function Stop({ place, detail }: { place: string; detail: string }) {
  return (
    <View style={styles.stop}>
      <Txt variant="labelL">{place}</Txt>
      <Txt variant="metaS" tone="secondary">
        {detail}
      </Txt>
    </View>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  summary: { flexDirection: 'row', borderRadius: 24, borderWidth: 0.5, overflow: 'hidden' },
  details: { flex: 1, paddingVertical: 18, paddingHorizontal: 16, gap: 12 },
  stop: { gap: 2 },
  section: { gap: 10 },
  bar: { position: 'absolute', left: 0, right: 0, bottom: 0 },
});
