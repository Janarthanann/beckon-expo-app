import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useRouter, type Href } from 'expo-router';
import { NavBar, Screen, SegmentedControl, Toast, TripRow, Txt } from '@/components';
import { usd } from '@/data/story';
import { receiptsScreen, receiptsTotal, walletHref, type Receipt } from '@/data/wallet';
import { Footnote, Group, TRIP_PADDING } from '@/features/wallet';
import { useWallet } from '@/store/useWallet';

/** Where each receipt opens: today's (Your ride 08), Thursday's (Activity 03), the Pike Place ride's split (08); the others only answer. */
const OPENS: Partial<Record<string, Href>> = { today: walletHref.todayReceipt, thu: walletHref.thursdayReceipt, sat: walletHref.split };

/**
 * Payment · 07 Receipts (Figma Light 12018:15006, Dark 12018:20352, 5:15 PM): All / Personal / Business (it filters: 5 rides · $115.65,
 * 4 · $94.25, 1 · $21.40); November's rides with their profile; the email note. Sat, Nov 14 (Pike Place → Home, $14.30) opens 08 Split
 * fare; once the request is sent its chip reads "Split" and a toast confirms it.
 */
export default function Receipts() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [segment, setSegment] = useState(0);
  const splitSent = useWallet((s) => s.splitSent);
  const toast = useWallet((s) => s.splitToast);
  const all = receiptsScreen.rows;
  const rows: Receipt[] = segment === 0 ? all : all.filter((r) => r.profile === receiptsScreen.segments[segment]);
  return (
    <View style={styles.fill}>
      <Screen header={<NavBar title={receiptsScreen.title} />} topGap={12} gap={16}>
        <SegmentedControl options={receiptsScreen.segments} selected={segment} onChange={setSegment} />
        <View style={styles.month}>
          <View style={styles.monthHead}>
            <Txt variant="titleS" accessibilityRole="header">
              {receiptsScreen.month}
            </Txt>
            <Txt variant="metaS" tone="secondary">
              {receiptsTotal(rows)}
            </Txt>
          </View>
          <Group padding={TRIP_PADDING}>
            {rows.map((r, i) => {
              const opens = OPENS[r.id];
              return (
                <TripRow
                  key={r.id}
                  state="completed"
                  when={r.when}
                  route={r.route}
                  price={usd(r.price)}
                  status={r.id === 'sat' && splitSent ? receiptsScreen.split : r.profile}
                  sidePadding={0}
                  divider={i < rows.length - 1}
                  onPress={opens ? () => router.push(opens) : () => {}}
                />
              );
            })}
          </Group>
        </View>
        <Footnote>{receiptsScreen.note}</Footnote>
      </Screen>
      {toast ? (
        <View pointerEvents="none" style={[styles.toast, { bottom: insets.bottom + 24 }]}>
          <Toast message={receiptsScreen.sent} onHide={() => useWallet.getState().splitToastSeen()} />
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  month: { gap: 10 },
  monthHead: { height: 24, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  toast: { position: 'absolute', left: 20, right: 20, alignItems: 'center' },
});
