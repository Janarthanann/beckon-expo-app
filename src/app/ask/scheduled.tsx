import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ScheduledRideCard, Toast } from '@/components';
import { askHref, askMonday, askScheduled } from '@/data/ask';
import { AskThread, BeckonSays, Stamp, YouSay } from '@/features/ask';

/** Figma: the toast sits 16pt over the 49pt composer, which sits 8pt over the home indicator. */
const TOAST_ABOVE = 8 + 49 + 16;

/**
 * Ask Beckon · 07 Scheduled from chat (Figma Light 12020:965, Dark 12020:14023; 12:50 PM): the thread goes on with "Book it" and Beckon's
 * confirmation, the Scheduled Ride Card for Mon, Nov 30 and the toast "Ride scheduled for Mon, Nov 30" (it fades after 4 s; `?hold=1`
 * keeps it). Change, Cancel ride and the toast open Scheduled rides as they stand after this booking (Sun, Nov 29 and Mon, Nov 30:
 * `/schedule/list?monday=nov30`).
 */
export default function AskScheduled() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { hold } = useLocalSearchParams<{ hold?: string }>();
  const [toast, setToast] = useState(true);
  const card = askScheduled.card;
  const list = () => router.push(askHref.scheduleList);
  return (
    <AskThread
      overlay={
        toast ? (
          <View pointerEvents="box-none" style={[styles.toast, { bottom: insets.bottom + TOAST_ABOVE }]}>
            <Toast message={askScheduled.toast} duration={4000} onHide={hold === '1' ? undefined : () => setToast(false)} onPress={list} actionHint="Opens your scheduled rides" />
          </View>
        ) : null
      }
    >
      <Stamp>{askMonday.stamp}</Stamp>
      <YouSay>{askMonday.ask}</YouSay>
      <BeckonSays>{askMonday.answer}</BeckonSays>
      <YouSay>{askScheduled.yes}</YouSay>
      <BeckonSays>{askScheduled.done}</BeckonSays>
      <ScheduledRideCard kicker={card.kicker} when={card.when} pickup={card.pickup} destination={card.destination} details={card.details} onChange={list} onCancel={list} />
    </AskThread>
  );
}

const styles = StyleSheet.create({
  toast: { position: 'absolute', left: 20, right: 20, alignItems: 'center' },
});
